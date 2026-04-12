from __future__ import annotations

import base64
import json
import logging
import os
import threading
import time
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, Optional

import cv2
import numpy as np
import requests
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, inspect, text

from backend.auth import create_access_token, decode_access_token, get_password_hash, verify_password
from backend.crud import (
    create_history,
    create_user,
    delete_user,
    delete_history,
    get_user,
    get_user_by_username,
    get_history,
    list_history,
    list_users,
    update_user,
    update_history,
)
from backend.db import Base, SessionLocal, engine
from backend.models import (
    Announcement,
    AnnouncementRead,
    CommunityComment,
    CommunityLike,
    CommunityPost,
    LLMConversation,
    LLMMessage,
    User,
    WorkoutPlan,
    WorkoutPlanItem,
    WorkoutHistory,
)
from backend.schemas import (
    AnnouncementCreate,
    AnnouncementOut,
    AnnouncementUpdate,
    CommunityCommentCreate,
    CommunityCommentOut,
    CommunityPostCreate,
    CommunityPostOut,
    HistoryOut,
    HistorySummary,
    HistoryUpdate,
    LoginRequest,
    LeaderboardEntry,
    LeaderboardResponse,
    LLMChatStreamRequest,
    LLMConversationCreate,
    LLMConversationOut,
    LLMMessageOut,
    ManualHistoryCreate,
    ProfileOut,
    ProfileResponse,
    ProfileUpdate,
    TokenResponse,
    WorkoutPlanCreate,
    WorkoutPlanCurrentOut,
    WorkoutPlanItemOut,
    WorkoutPlanOut,
    WorkoutPlanProgressItem,
    WorkoutPlanProgressOut,
    WorkoutPlanUpdate,
    UserCreate,
    UserOut,
    UserUpdate,
)
from my_yolo_interface import yolo_workouts

try:
    import redis as redis_lib
except Exception:
    redis_lib = None

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
RUNS_DIR = BASE_DIR / "runs"
RUNS_DIR.mkdir(parents=True, exist_ok=True)

# Ensure relative paths in the original code resolve correctly.
os.chdir(BASE_DIR)

app = FastAPI(title="Motion Counting API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")
BEIJING_TZ = timezone(timedelta(hours=8))
logger = logging.getLogger("motion_counting")
REDIS_URL = os.getenv("REDIS_URL", "").strip()
LEADERBOARD_CACHE_TTL = int(os.getenv("LEADERBOARD_CACHE_TTL", "120"))
LEADERBOARD_ALL_COUNT_KEY = "lb:v1:all:count"
LEADERBOARD_ALL_LAST_TS_KEY = "lb:v1:all:last_ts"
LEADERBOARD_ALL_DIRTY_KEY = "lb:v1:all:dirty"
leaderboard_redis = None
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "").strip()
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "z-ai/glm-4.5-air:free").strip()
OPENROUTER_BASE_URL = os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1").strip().rstrip("/")
OPENROUTER_SITE_URL = os.getenv("OPENROUTER_SITE_URL", "").strip()
OPENROUTER_APP_NAME = os.getenv("OPENROUTER_APP_NAME", "MotionCountingAI").strip()
OPENROUTER_FALLBACK_MODELS = os.getenv("OPENROUTER_FALLBACK_MODELS", "").strip()
OPENROUTER_RETRY_DELAY_SECONDS = float(os.getenv("OPENROUTER_RETRY_DELAY_SECONDS", "1.2"))


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    ensure_history_columns()
    ensure_user_columns()
    init_leaderboard_redis()
    db = SessionLocal()
    try:
        admin = get_user_by_username(db, "admin")
        if admin is None:
            create_user(
                db,
                UserCreate(
                    username="admin",
                    full_name="Administrator",
                    role="admin",
                    is_active=True,
                    password=os.getenv("ADMIN_PASSWORD", "admin123"),
                ),
            )
    finally:
        db.close()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    try:
        payload = decode_access_token(token)
        username = payload.get("sub")
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Invalid token") from exc
    user = get_user_by_username(db, username)
    if user is None or not user.is_active:
        raise HTTPException(status_code=401, detail="Invalid user")
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user


@dataclass
class SessionState:
    session_id: str
    model_name: str
    motion_type: str
    yolo: yolo_workouts
    count_offset: int = 0
    last_count: int = 0
    last_angle: Optional[float] = None
    last_stage: Optional[str] = None
    created_at: float = field(default_factory=time.time)
    lock: threading.Lock = field(default_factory=threading.Lock)
    last_logged_count: Optional[int] = None


class SessionStore:
    def __init__(self) -> None:
        self._sessions: Dict[str, SessionState] = {}
        self._lock = threading.Lock()

    def create(self, model_name: str, motion_type: str) -> SessionState:
        session_id = uuid.uuid4().hex
        yolo = yolo_workouts()
        yolo.set_model_video(model_name=model_name, video_path="")
        yolo.set_motion_type(motion_type=motion_type, show=False, verbose=False)
        state = SessionState(
            session_id=session_id,
            model_name=model_name,
            motion_type=motion_type,
            yolo=yolo,
        )
        with self._lock:
            self._sessions[session_id] = state
        return state

    def get(self, session_id: str) -> SessionState:
        with self._lock:
            state = self._sessions.get(session_id)
        if state is None:
            raise HTTPException(status_code=404, detail="Session not found")
        return state

    def reset_count(self, session_id: str) -> SessionState:
        state = self.get(session_id)
        with state.lock:
            state.count_offset = state.last_count
        return state


store = SessionStore()


CALORIES_PER_REP = {
    "俯卧撑": 0.5,
    "深蹲": 0.4,
    "引体向上": 0.6,
    "仰卧起坐": 0.35,
}

ANNOUNCEMENT_STATUS_DRAFT = "draft"
ANNOUNCEMENT_STATUS_PUBLISHED = "published"
ANNOUNCEMENT_STATUS_RECALLED = "recalled"


def estimate_calories(motion_type: str, count: int) -> float:
    if count <= 0:
        return 0.0
    if not motion_type:
        return round(count * 0.3, 2)
    for key, value in CALORIES_PER_REP.items():
        if key in motion_type:
            return round(count * value, 2)
    return round(count * 0.3, 2)


def beijing_now_naive() -> datetime:
    return datetime.now(timezone.utc).astimezone(BEIJING_TZ).replace(
        tzinfo=None, microsecond=0
    )


def dt_to_beijing_epoch(value: datetime | None) -> int:
    if value is None:
        return 0
    return int(value.replace(tzinfo=BEIJING_TZ).timestamp())


def epoch_to_beijing_naive(epoch: int | float | None) -> datetime | None:
    if epoch is None:
        return None
    ts = int(float(epoch))
    if ts <= 0:
        return None
    return datetime.fromtimestamp(ts, tz=BEIJING_TZ).replace(tzinfo=None)


def init_leaderboard_redis():
    global leaderboard_redis
    if not REDIS_URL or redis_lib is None:
        leaderboard_redis = None
        if REDIS_URL and redis_lib is None:
            logger.warning("REDIS_URL is set but redis package is unavailable, fallback to DB.")
        return
    try:
        client = redis_lib.Redis.from_url(
            REDIS_URL,
            decode_responses=True,
            socket_timeout=1.5,
            socket_connect_timeout=1.5,
        )
        client.ping()
        leaderboard_redis = client
        # 确保服务重启后至少重建一次总榜，避免旧口径缓存残留。
        client.set(LEADERBOARD_ALL_DIRTY_KEY, "1")
        logger.info("Leaderboard Redis connected.")
    except Exception as exc:
        leaderboard_redis = None
        logger.warning("Leaderboard Redis disabled: %s", exc)


def invalidate_leaderboard_cache(mark_all_dirty: bool = True):
    client = leaderboard_redis
    if client is None:
        return
    try:
        for pattern in ("lb:v1:week:limit:*", "lb:v1:month:limit:*"):
            keys = list(client.scan_iter(pattern))
            if keys:
                client.delete(*keys)
        if mark_all_dirty:
            client.set(LEADERBOARD_ALL_DIRTY_KEY, "1")
    except Exception as exc:
        logger.warning("Leaderboard cache invalidation failed: %s", exc)


def update_all_leaderboard_incremental(
    user_id: int, count: int | None, created_at: datetime | None
):
    client = leaderboard_redis
    if client is None:
        return
    try:
        # If total-board cache has not been built yet, force a rebuild path.
        if not client.exists(LEADERBOARD_ALL_COUNT_KEY):
            client.set(LEADERBOARD_ALL_DIRTY_KEY, "1")
            return
        member = str(user_id)
        increment = int(count or 0)
        if increment:
            client.zincrby(LEADERBOARD_ALL_COUNT_KEY, increment, member)
        last_epoch = dt_to_beijing_epoch(created_at)
        current_epoch = client.zscore(LEADERBOARD_ALL_LAST_TS_KEY, member)
        if current_epoch is None or float(last_epoch) > float(current_epoch):
            client.zadd(LEADERBOARD_ALL_LAST_TS_KEY, {member: last_epoch})
        # Creation path only updates all-board incrementally; week/month rely on TTL cache.
        invalidate_leaderboard_cache(mark_all_dirty=False)
    except Exception as exc:
        logger.warning("Leaderboard incremental update failed: %s", exc)


def ensure_history_columns():
    inspector = inspect(engine)
    if "workout_history" not in inspector.get_table_names():
        return
    columns = {col["name"] for col in inspector.get_columns("workout_history")}
    with engine.begin() as conn:
        if "duration_seconds" not in columns:
            conn.execute(text("ALTER TABLE workout_history ADD COLUMN duration_seconds FLOAT"))
        if "calories" not in columns:
            conn.execute(text("ALTER TABLE workout_history ADD COLUMN calories FLOAT"))


def ensure_user_columns():
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return
    columns = {col["name"] for col in inspector.get_columns("users")}
    with engine.begin() as conn:
        if "avatar" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN avatar TEXT"))
        if "gender" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN gender VARCHAR(8)"))
        if "height_cm" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN height_cm FLOAT"))
        if "weight_kg" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN weight_kg FLOAT"))
        if "age" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN age INTEGER"))
        if "level" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN level VARCHAR(16)"))
        if "goal_weight" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN goal_weight FLOAT"))
        if "goal_weekly" not in columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN goal_weekly INTEGER"))


def compute_bmi(height_cm: float | None, weight_kg: float | None):
    if not height_cm or not weight_kg:
        return None, None, None
    if height_cm <= 0 or weight_kg <= 0:
        return None, None, None
    height_m = height_cm / 100.0
    bmi = weight_kg / (height_m * height_m)
    if bmi < 18.5:
        level = "偏瘦"
        tip = "建议循序渐进增加力量训练与营养摄入。"
    elif bmi < 24:
        level = "正常"
        tip = "保持当前训练频率，注意规律作息与饮食。"
    elif bmi < 28:
        level = "超重"
        tip = "建议结合有氧与力量训练，控制高热量摄入。"
    else:
        level = "肥胖"
        tip = "建议从低强度有氧开始，逐步提升训练量。"
    return round(bmi, 1), level, tip


def build_profile(user: User) -> ProfileOut:
    bmi, bmi_level, bmi_tip = compute_bmi(user.height_cm, user.weight_kg)
    return ProfileOut(
        id=user.id,
        username=user.username,
        full_name=user.full_name,
        role=user.role,
        is_active=user.is_active,
        avatar=user.avatar,
        gender=user.gender,
        height_cm=user.height_cm,
        weight_kg=user.weight_kg,
        age=user.age,
        level=user.level,
        goal_weight=user.goal_weight,
        goal_weekly=user.goal_weekly,
        bmi=bmi,
        bmi_level=bmi_level,
        bmi_tip=bmi_tip,
        created_at=user.created_at,
    )


def parse_created_at(value: str | None) -> datetime | None:
    if not value:
        return None
    text = value.strip()
    if not text:
        return None
    if text.endswith("Z"):
        text = text[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid created_at") from exc
    if dt.tzinfo is not None:
        dt = dt.astimezone(BEIJING_TZ).replace(tzinfo=None)
    return dt


def serialize_llm_conversation(
    conversation: LLMConversation,
    message_count: int = 0,
) -> LLMConversationOut:
    return LLMConversationOut(
        id=conversation.id,
        title=conversation.title,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        last_message_at=conversation.last_message_at,
        message_count=int(message_count or 0),
    )


def serialize_llm_message(message: LLMMessage) -> LLMMessageOut:
    return LLMMessageOut(
        id=message.id,
        conversation_id=message.conversation_id,
        role=message.role,
        content=message.content,
        model=message.model,
        prompt_tokens=message.prompt_tokens,
        completion_tokens=message.completion_tokens,
        finish_reason=message.finish_reason,
        created_at=message.created_at,
    )


def get_user_conversation_or_404(db: Session, user_id: int, conversation_id: int) -> LLMConversation:
    conversation = (
        db.query(LLMConversation)
        .filter(
            LLMConversation.id == conversation_id,
            LLMConversation.user_id == user_id,
        )
        .first()
    )
    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation


def summarize_workout_context(db: Session, user: User) -> dict:
    rows = (
        db.query(WorkoutHistory)
        .filter(
            WorkoutHistory.user_id == user.id,
            WorkoutHistory.duration_seconds.isnot(None),
        )
        .order_by(WorkoutHistory.created_at.desc())
        .all()
    )

    total_sessions = len(rows)
    total_count = 0
    total_duration_seconds = 0.0
    total_calories = 0.0
    motion_summary: dict[str, dict] = {}
    training_dates = set()
    recent_details = []

    for idx, row in enumerate(rows):
        count = int(row.count or 0)
        duration = float(row.duration_seconds or 0.0)
        calories = (
            float(row.calories)
            if row.calories is not None
            else float(estimate_calories(row.motion_type, count))
        )
        total_count += count
        total_duration_seconds += duration
        total_calories += calories
        training_dates.add(row.created_at.date())

        motion_key = row.motion_type or "未知动作"
        if motion_key not in motion_summary:
            motion_summary[motion_key] = {
                "sessions": 0,
                "total_count": 0,
                "total_duration_minutes": 0.0,
                "total_calories": 0.0,
            }
        motion_summary[motion_key]["sessions"] += 1
        motion_summary[motion_key]["total_count"] += count
        motion_summary[motion_key]["total_duration_minutes"] += round(duration / 60.0, 2)
        motion_summary[motion_key]["total_calories"] += calories

        if idx < 30:
            recent_details.append(
                {
                    "created_at": row.created_at.strftime("%Y-%m-%d %H:%M:%S"),
                    "motion_type": motion_key,
                    "count": count,
                    "duration_seconds": round(duration, 2),
                    "calories": round(calories, 2),
                }
            )

    sorted_dates = sorted(training_dates, reverse=True)
    recent_streak_days = 0
    if sorted_dates:
        recent_streak_days = 1
        cursor = sorted_dates[0]
        for day in sorted_dates[1:]:
            if day == cursor - timedelta(days=1):
                recent_streak_days += 1
                cursor = day
            else:
                break

    bmi, bmi_level, _ = compute_bmi(user.height_cm, user.weight_kg)
    return {
        "profile": {
            "username": user.username,
            "gender": user.gender,
            "age": user.age,
            "height_cm": user.height_cm,
            "weight_kg": user.weight_kg,
            "level": user.level,
            "bmi": bmi,
            "bmi_level": bmi_level,
            "goal_weight": user.goal_weight,
            "goal_weekly": user.goal_weekly,
        },
        "summary": {
            "total_sessions": total_sessions,
            "total_count": total_count,
            "total_duration_minutes": round(total_duration_seconds / 60.0, 2),
            "total_calories": round(total_calories, 2),
            "recent_streak_days": recent_streak_days,
        },
        "by_motion": [
            {
                "motion_type": motion_type,
                "sessions": item["sessions"],
                "total_count": item["total_count"],
                "total_duration_minutes": round(item["total_duration_minutes"], 2),
                "total_calories": round(item["total_calories"], 2),
            }
            for motion_type, item in sorted(
                motion_summary.items(),
                key=lambda kv: kv[1]["total_count"],
                reverse=True,
            )
        ],
        "recent_records": recent_details,
    }


def build_llm_system_prompt(context: dict) -> str:
    context_text = json.dumps(context, ensure_ascii=False)
    if len(context_text) > 12000:
        context_text = f"{context_text[:12000]}\n...(上下文已截断)"
    return (
        "你是专业的中文健身训练教练。请根据用户资料与训练记录，给出务实、可执行、量化的建议。\n"
        "必须使用以下结构输出：\n"
        "1) 本周总结\n2) 问题诊断\n3) 下周建议\n4) 注意事项（包含非医疗建议声明）\n"
        "规则：\n"
        "- 建议要结合动作类型、次数、训练频率与恢复节奏。\n"
        "- 避免夸大，不做诊断结论，不替代医生意见。\n"
        "- 尽量给出每周目标次数、频率、强度建议。\n\n"
        f"用户上下文数据（JSON）:\n{context_text}"
    )


def trim_conversation_title(text: str, max_length: int = 24) -> str:
    title = (text or "").strip()
    if not title:
        return "新会话"
    if len(title) <= max_length:
        return title
    return f"{title[:max_length]}..."


def parse_openrouter_delta(choice: dict) -> str:
    def _extract_content(value) -> str:
        if isinstance(value, str):
            return value
        if isinstance(value, list):
            chunks = []
            for item in value:
                if isinstance(item, str):
                    chunks.append(item)
                elif isinstance(item, dict):
                    text_part = (
                        item.get("text")
                        or item.get("content")
                        or item.get("output_text")
                        or ""
                    )
                    if isinstance(text_part, str):
                        chunks.append(text_part)
            return "".join(chunks)
        if isinstance(value, dict):
            text_part = value.get("text") or value.get("content") or value.get("output_text") or ""
            return text_part if isinstance(text_part, str) else ""
        return ""

    choice_obj = choice or {}
    delta = choice_obj.get("delta") if isinstance(choice_obj, dict) else None
    delta_text = _extract_content((delta or {}).get("content") if isinstance(delta, dict) else None)
    if delta_text:
        return delta_text

    # Some providers stream once with `message.content` instead of incremental `delta.content`.
    message_obj = choice_obj.get("message") if isinstance(choice_obj, dict) else None
    return _extract_content((message_obj or {}).get("content") if isinstance(message_obj, dict) else None)


def build_model_candidates() -> list[str]:
    candidates: list[str] = []
    if OPENROUTER_MODEL:
        candidates.append(OPENROUTER_MODEL)
    if OPENROUTER_FALLBACK_MODELS:
        for raw in OPENROUTER_FALLBACK_MODELS.split(","):
            model_name = raw.strip()
            if model_name:
                candidates.append(model_name)
    deduped: list[str] = []
    seen: set[str] = set()
    for item in candidates:
        if item in seen:
            continue
        seen.add(item)
        deduped.append(item)
    return deduped or ["z-ai/glm-4.5-air:free"]


def normalize_week_start(value: int | None) -> int:
    try:
        week_start = int(value if value is not None else 0)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="week_start must be 0-6") from exc
    if week_start < 0 or week_start > 6:
        raise HTTPException(status_code=400, detail="week_start must be 0-6")
    return week_start


def normalize_plan_name(name: str | None) -> str:
    plan_name = (name or "").strip()
    if not plan_name:
        raise HTTPException(status_code=400, detail="name required")
    return plan_name


def normalize_plan_items(items) -> list[dict]:
    raw_items = list(items or [])
    if len(raw_items) > 5:
        raise HTTPException(status_code=400, detail="A plan can contain at most 5 motions")

    normalized: list[dict] = []
    motion_seen: set[str] = set()
    for item in raw_items:
        motion_type = (item.motion_type or "").strip()
        if not motion_type:
            raise HTTPException(status_code=400, detail="motion_type required")
        if motion_type in motion_seen:
            raise HTTPException(status_code=400, detail="Duplicate motion_type in one plan")
        target = int(item.target_count)
        if target <= 0:
            raise HTTPException(status_code=400, detail="target_count must be > 0")
        motion_seen.add(motion_type)
        normalized.append({"motion_type": motion_type, "target_count": target})
    return normalized


def get_plan_week_window(week_start: int, now: datetime | None = None) -> tuple[datetime, datetime]:
    now_dt = now or beijing_now_naive()
    days_since_start = (now_dt.weekday() - week_start) % 7
    week_start_date = (now_dt - timedelta(days=days_since_start)).date()
    week_start_at = datetime.combine(week_start_date, datetime.min.time())
    week_end_at_exclusive = week_start_at + timedelta(days=7)
    return week_start_at, week_end_at_exclusive


def serialize_workout_plan(plan: WorkoutPlan) -> WorkoutPlanOut:
    sorted_items = sorted(plan.items or [], key=lambda item: item.id or 0)
    return WorkoutPlanOut(
        id=plan.id,
        user_id=plan.user_id,
        name=plan.name,
        week_start=plan.week_start,
        is_active=plan.is_active,
        created_at=plan.created_at,
        updated_at=plan.updated_at,
        items=[
            WorkoutPlanItemOut(
                id=item.id,
                motion_type=item.motion_type,
                target_count=item.target_count,
            )
            for item in sorted_items
        ],
    )


def build_plan_progress(db: Session, plan: WorkoutPlan) -> WorkoutPlanProgressOut:
    week_start_at, week_end_at_exclusive = get_plan_week_window(plan.week_start)
    aggregated_rows = (
        db.query(
            WorkoutHistory.motion_type,
            func.sum(func.coalesce(WorkoutHistory.count, 0)).label("total_count"),
        )
        .filter(
            WorkoutHistory.user_id == plan.user_id,
            WorkoutHistory.duration_seconds.isnot(None),
            WorkoutHistory.created_at >= week_start_at,
            WorkoutHistory.created_at < week_end_at_exclusive,
        )
        .group_by(WorkoutHistory.motion_type)
        .all()
    )
    completed_map = {motion_type: int(total_count or 0) for motion_type, total_count in aggregated_rows}

    progress_items: list[WorkoutPlanProgressItem] = []
    total_completed_count = 0
    total_target_count = 0
    total_rate = 0.0
    sorted_items = sorted(plan.items or [], key=lambda item: item.id or 0)

    for item in sorted_items:
        completed = int(completed_map.get(item.motion_type, 0))
        target = int(item.target_count or 0)
        rate = min(completed / target, 1.0) if target > 0 else 0.0
        total_completed_count += completed
        total_target_count += target
        total_rate += rate
        progress_items.append(
            WorkoutPlanProgressItem(
                motion_type=item.motion_type,
                target_count=target,
                completed_count=completed,
                completion_rate=round(rate, 4),
                achieved=completed >= target if target > 0 else False,
            )
        )

    overall_rate = (total_rate / len(progress_items)) if progress_items else 0.0
    week_end_at = week_end_at_exclusive - timedelta(seconds=1)
    return WorkoutPlanProgressOut(
        plan_id=plan.id,
        week_start_at=week_start_at,
        week_end_at=week_end_at,
        total_completion_rate=round(overall_rate, 4),
        total_completed_count=total_completed_count,
        total_target_count=total_target_count,
        items=progress_items,
    )


def get_user_plan_or_404(db: Session, user_id: int, plan_id: int) -> WorkoutPlan:
    plan = (
        db.query(WorkoutPlan)
        .options(joinedload(WorkoutPlan.items))
        .filter(WorkoutPlan.id == plan_id, WorkoutPlan.user_id == user_id)
        .first()
    )
    if plan is None:
        raise HTTPException(status_code=404, detail="Plan not found")
    return plan


def can_delete_comment(user: User, comment: CommunityComment) -> bool:
    return (
        user.role == "admin"
        or comment.user_id == user.id
        or (comment.post is not None and comment.post.user_id == user.id)
    )


def serialize_comment(user: User, comment: CommunityComment) -> CommunityCommentOut:
    return CommunityCommentOut(
        id=comment.id,
        post_id=comment.post_id,
        user_id=comment.user_id,
        username=comment.user.username if comment.user else f"User-{comment.user_id}",
        user_avatar=comment.user.avatar if comment.user else None,
        content=comment.content,
        created_at=comment.created_at,
        can_delete=can_delete_comment(user, comment),
    )


def serialize_post(user: User, post: CommunityPost) -> CommunityPostOut:
    comments_sorted = sorted(post.comments or [], key=lambda item: item.created_at)
    liked_by_me = any(like.user_id == user.id for like in (post.likes or []))
    return CommunityPostOut(
        id=post.id,
        user_id=post.user_id,
        username=post.user.username if post.user else f"User-{post.user_id}",
        user_avatar=post.user.avatar if post.user else None,
        content=post.content,
        shared_history_id=post.shared_history_id,
        shared_motion_type=post.shared_motion_type,
        shared_count=post.shared_count,
        shared_duration_seconds=post.shared_duration_seconds,
        shared_created_at=post.shared_created_at,
        like_count=len(post.likes or []),
        comment_count=len(comments_sorted),
        liked_by_me=liked_by_me,
        can_delete=(user.role == "admin" or post.user_id == user.id),
        created_at=post.created_at,
        comments=[serialize_comment(user, comment) for comment in comments_sorted],
    )


def serialize_announcement(
    announcement: Announcement, read_ids: set[int] | None = None
) -> AnnouncementOut:
    read_by_me = False
    if read_ids is not None:
        read_by_me = announcement.id in read_ids
    return AnnouncementOut(
        id=announcement.id,
        title=announcement.title,
        content=announcement.content,
        status=announcement.status,
        is_deleted=announcement.is_deleted,
        created_by=announcement.created_by,
        created_at=announcement.created_at,
        updated_at=announcement.updated_at,
        published_at=announcement.published_at,
        read_by_me=read_by_me,
    )


def leaderboard_period_start(period: str) -> datetime | None:
    now = beijing_now_naive()
    if period == "week":
        return now - timedelta(days=7)
    if period == "month":
        return now - timedelta(days=30)
    if period == "all":
        return None
    raise HTTPException(status_code=400, detail="Invalid period")


def fetch_leaderboard_rows_from_db(db: Session, period: str):
    start = leaderboard_period_start(period)
    query = (
        db.query(
            WorkoutHistory.user_id.label("user_id"),
            func.sum(func.coalesce(WorkoutHistory.count, 0)).label("total_count"),
            func.max(WorkoutHistory.created_at).label("last_training_at"),
        )
        .join(User, User.id == WorkoutHistory.user_id)
        .filter(User.is_active.is_(True))
        # 仅统计“已完成训练记录”（与历史页口径一致）
        .filter(WorkoutHistory.duration_seconds.isnot(None))
    )
    if start is not None:
        query = query.filter(WorkoutHistory.created_at >= start)
    rows = query.group_by(WorkoutHistory.user_id).all()
    result = []
    for row in rows:
        total_count = int(row.total_count or 0)
        if total_count <= 0:
            continue
        result.append(
            {
                "user_id": int(row.user_id),
                "total_count": total_count,
                "last_training_epoch": dt_to_beijing_epoch(row.last_training_at),
            }
        )
    return result


def sort_leaderboard_rows(rows: list[dict]):
    rows.sort(
        key=lambda item: (
            -int(item["total_count"]),
            -int(item.get("last_training_epoch") or 0),
            int(item["user_id"]),
        )
    )
    return rows


def build_leaderboard_payload(
    db: Session,
    user: User,
    period: str,
    limit: int,
    rows: list[dict],
) -> LeaderboardResponse:
    sorted_rows = sort_leaderboard_rows(rows)
    top_data: list[dict] = []
    me_data: dict | None = None
    for index, item in enumerate(sorted_rows, start=1):
        entry = {
            "rank": index,
            "user_id": int(item["user_id"]),
            "total_count": int(item["total_count"]),
            "last_training_at": epoch_to_beijing_naive(item.get("last_training_epoch")),
        }
        if index <= limit:
            top_data.append(entry)
        if int(item["user_id"]) == user.id:
            me_data = entry
    if me_data is None:
        me_data = {
            "rank": None,
            "user_id": user.id,
            "total_count": 0,
            "last_training_at": None,
        }

    need_ids = {item["user_id"] for item in top_data}
    if me_data["rank"] is not None:
        need_ids.add(me_data["user_id"])
    users_map = {}
    if need_ids:
        user_rows = db.query(User.id, User.username, User.avatar).filter(User.id.in_(need_ids)).all()
        users_map = {int(item.id): {"username": item.username, "avatar": item.avatar} for item in user_rows}

    top_entries: list[LeaderboardEntry] = []
    for item in top_data:
        profile = users_map.get(item["user_id"], None)
        top_entries.append(
            LeaderboardEntry(
                rank=item["rank"],
                user_id=item["user_id"],
                username=(profile["username"] if profile else f"User-{item['user_id']}"),
                avatar=(profile["avatar"] if profile else None),
                total_count=item["total_count"],
                last_training_at=item["last_training_at"],
            )
        )

    me_profile = users_map.get(
        me_data["user_id"],
        {"username": user.username, "avatar": getattr(user, "avatar", None)},
    )
    me_entry = LeaderboardEntry(
        rank=me_data["rank"],
        user_id=me_data["user_id"],
        username=me_profile["username"],
        avatar=me_profile["avatar"],
        total_count=me_data["total_count"],
        last_training_at=me_data["last_training_at"],
    )
    return LeaderboardResponse(
        period=period,
        limit=limit,
        top=top_entries,
        me=me_entry,
        updated_at=beijing_now_naive(),
    )


def rebuild_all_leaderboard_from_db(db: Session):
    client = leaderboard_redis
    if client is None:
        return
    rows = fetch_leaderboard_rows_from_db(db, "all")
    count_map = {str(item["user_id"]): float(item["total_count"]) for item in rows}
    ts_map = {
        str(item["user_id"]): float(item.get("last_training_epoch") or 0)
        for item in rows
        if item.get("last_training_epoch")
    }
    try:
        pipe = client.pipeline()
        pipe.delete(LEADERBOARD_ALL_COUNT_KEY, LEADERBOARD_ALL_LAST_TS_KEY)
        if count_map:
            pipe.zadd(LEADERBOARD_ALL_COUNT_KEY, count_map)
        if ts_map:
            pipe.zadd(LEADERBOARD_ALL_LAST_TS_KEY, ts_map)
        pipe.delete(LEADERBOARD_ALL_DIRTY_KEY)
        pipe.execute()
    except Exception as exc:
        logger.warning("Leaderboard all-board rebuild failed: %s", exc)


def fetch_all_rows_from_redis(db: Session):
    client = leaderboard_redis
    if client is None:
        return None
    try:
        needs_rebuild = bool(client.get(LEADERBOARD_ALL_DIRTY_KEY)) or not client.exists(
            LEADERBOARD_ALL_COUNT_KEY
        )
        if needs_rebuild:
            rebuild_all_leaderboard_from_db(db)

        count_rows = client.zrevrange(
            LEADERBOARD_ALL_COUNT_KEY, 0, -1, withscores=True
        )
        if not count_rows:
            return []
        ts_rows = client.zrange(LEADERBOARD_ALL_LAST_TS_KEY, 0, -1, withscores=True)
        ts_map = {str(user_id): int(float(score)) for user_id, score in ts_rows}
        rows = []
        for user_id, score in count_rows:
            total_count = int(round(float(score)))
            if total_count <= 0:
                continue
            rows.append(
                {
                    "user_id": int(user_id),
                    "total_count": total_count,
                    "last_training_epoch": ts_map.get(str(user_id), 0),
                }
            )
        return rows
    except Exception as exc:
        logger.warning("Leaderboard redis read failed, fallback to DB: %s", exc)
        return None


def fetch_period_rows_with_cache(db: Session, period: str, limit: int):
    if period == "all":
        redis_rows = fetch_all_rows_from_redis(db)
        if redis_rows is not None:
            return redis_rows
        return fetch_leaderboard_rows_from_db(db, "all")

    cache_key = f"lb:v1:{period}:limit:{limit}"
    client = leaderboard_redis
    if client is not None:
        try:
            cached = client.get(cache_key)
            if cached:
                rows = json.loads(cached)
                if isinstance(rows, list):
                    return rows
        except Exception as exc:
            logger.warning("Leaderboard period cache read failed: %s", exc)

    rows = fetch_leaderboard_rows_from_db(db, period)
    if client is not None:
        try:
            client.setex(cache_key, LEADERBOARD_CACHE_TTL, json.dumps(rows))
        except Exception as exc:
            logger.warning("Leaderboard period cache write failed: %s", exc)
    return rows


def _encode_image_rgb_to_base64(img_rgb: np.ndarray) -> str:
    if img_rgb is None:
        return ""
    img_bgr = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2BGR)
    ok, buffer = cv2.imencode(".jpg", img_bgr, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
    if not ok:
        return ""
    return base64.b64encode(buffer).decode("ascii")


@app.post("/api/auth/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = get_user_by_username(db, payload.username)
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="User disabled")
    token = create_access_token(subject=user.username, role=user.role)
    return {"access_token": token, "token_type": "bearer", "user": UserOut.model_validate(user)}


@app.post("/api/auth/register", response_model=UserOut)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if get_user_by_username(db, payload.username):
        raise HTTPException(status_code=400, detail="Username already exists")
    if payload.role != "user":
        payload.role = "user"
    payload.is_active = True
    return create_user(db, payload)


@app.get("/api/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@app.get("/api/profile", response_model=ProfileOut)
def profile_get(user: User = Depends(get_current_user)):
    return build_profile(user)


@app.put("/api/profile", response_model=ProfileResponse)
def profile_update(
    payload: ProfileUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    old_username = user.username
    fields = payload.model_fields_set
    if payload.username:
        new_username = payload.username.strip()
        if not new_username:
            raise HTTPException(status_code=400, detail="Username cannot be empty")
        if new_username != user.username:
            if get_user_by_username(db, new_username):
                raise HTTPException(status_code=400, detail="Username already exists")
            user.username = new_username
    if "full_name" in fields:
        user.full_name = payload.full_name or None
    if payload.password:
        user.hashed_password = get_password_hash(payload.password)
    if "avatar" in fields:
        user.avatar = payload.avatar or None
    if "gender" in fields:
        user.gender = payload.gender or None
    if "height_cm" in fields:
        user.height_cm = payload.height_cm
    if "weight_kg" in fields:
        user.weight_kg = payload.weight_kg
    if "age" in fields:
        user.age = payload.age
    if "level" in fields:
        user.level = payload.level or None
    if "goal_weight" in fields:
        user.goal_weight = payload.goal_weight
    if "goal_weekly" in fields:
        user.goal_weekly = payload.goal_weekly

    db.commit()
    db.refresh(user)

    token = None
    if user.username != old_username:
        token = create_access_token(subject=user.username, role=user.role)

    return {"user": build_profile(user), "access_token": token}


@app.get("/api/users", response_model=list[UserOut])
def users_list(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return list_users(db)


@app.post("/api/users", response_model=UserOut)
def users_create(payload: UserCreate, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    if get_user_by_username(db, payload.username):
        raise HTTPException(status_code=400, detail="Username already exists")
    return create_user(db, payload)


@app.get("/api/users/{user_id}", response_model=UserOut)
def users_get(user_id: int, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    user = get_user(db, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@app.put("/api/users/{user_id}", response_model=UserOut)
def users_update(
    user_id: int,
    payload: UserUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = get_user(db, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return update_user(db, user, payload)


@app.delete("/api/users/{user_id}")
def users_delete(
    user_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if admin.id == user_id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    user = get_user(db, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    delete_user(db, user)
    invalidate_leaderboard_cache(mark_all_dirty=True)
    return {"status": "deleted"}


@app.get("/api/models")
def list_models(_: User = Depends(get_current_user)):
    model_names = [name for name in yolo_workouts().model_dic.keys() if name.startswith(".pt")]
    return {"models": model_names}


@app.get("/api/motions")
def list_motions(_: User = Depends(get_current_user)):
    motion_names = list(yolo_workouts().motion_dic.keys())
    return {"motions": motion_names}


class CreateSessionRequest(BaseModel):
    model_name: str
    motion_type: str


class HistoryCommitRequest(BaseModel):
    session_id: str
    duration_seconds: Optional[float] = None
    count_display: Optional[int] = None
    angle: Optional[float] = None
    stage: Optional[str] = None
    source: str = "stream"


@app.post("/api/sessions")
def create_session(payload: CreateSessionRequest, _: User = Depends(get_current_user)):
    models = yolo_workouts().model_dic
    motions = yolo_workouts().motion_dic
    if payload.model_name not in models:
        raise HTTPException(status_code=400, detail="Invalid model_name")
    if payload.motion_type not in motions:
        raise HTTPException(status_code=400, detail="Invalid motion_type")
    state = store.create(model_name=payload.model_name, motion_type=payload.motion_type)
    return {"session_id": state.session_id}


@app.post("/api/sessions/{session_id}/reset")
def reset_session_count(session_id: str, _: User = Depends(get_current_user)):
    state = store.reset_count(session_id)
    return {
        "session_id": state.session_id,
        "count_offset": state.count_offset,
    }


@app.post("/api/infer")
async def infer_frame(
    session_id: str = Form(...),
    image: UploadFile = File(...),
    source: str = Form("stream"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    state = store.get(session_id)
    raw = await image.read()
    data = np.frombuffer(raw, np.uint8)
    img_bgr = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if img_bgr is None:
        raise HTTPException(status_code=400, detail="Invalid image")
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)

    with state.lock:
        img_out, angle_data, count_data, stage_data = state.yolo.detect_image(img_rgb)
        angle = angle_data[0] if angle_data else None
        count = count_data[0] if count_data else None
        stage = stage_data[0] if stage_data else None
        state.last_angle = angle
        state.last_stage = stage
        if count is not None:
            state.last_count = int(count)
            display_count = state.last_count - state.count_offset
        else:
            display_count = None

    payload = {
        "angle": angle,
        "count": count,
        "count_display": display_count,
        "stage": stage,
        "image": _encode_image_rgb_to_base64(img_out),
    }
    return JSONResponse(payload)


@app.post("/api/process_video")
async def process_video(
    session_id: str = Form(...),
    video: UploadFile = File(...),
    source: str = Form("offline"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    state = store.get(session_id)
    suffix = Path(video.filename or "upload.mp4").suffix or ".mp4"
    input_path = RUNS_DIR / f"input_{uuid.uuid4().hex}{suffix}"
    output_path = RUNS_DIR / f"output_{uuid.uuid4().hex}.mp4"

    with open(input_path, "wb") as f:
        f.write(await video.read())

    cap = cv2.VideoCapture(str(input_path))
    if not cap.isOpened():
        raise HTTPException(status_code=400, detail="Failed to open video")

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 25
    writer = cv2.VideoWriter(
        str(output_path),
        cv2.VideoWriter_fourcc(*"mp4v"),
        fps,
        (width, height),
    )

    last_angle: Optional[float] = None
    last_stage: Optional[str] = None
    last_count: Optional[int] = None

    while cap.isOpened():
        ok, frame_bgr = cap.read()
        if not ok:
            break
        frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        with state.lock:
            out_rgb, angle_data, count_data, stage_data = state.yolo.detect_image(frame_rgb)
            if angle_data:
                last_angle = angle_data[0]
            if stage_data:
                last_stage = stage_data[0]
            if count_data:
                last_count = int(count_data[0])
                state.last_count = last_count
        out_bgr = cv2.cvtColor(out_rgb, cv2.COLOR_RGB2BGR)
        writer.write(out_bgr)

    cap.release()
    writer.release()

    if last_count is not None:
        create_history(
            db,
            user_id=user.id,
            motion_type=state.motion_type,
            model_name=state.model_name,
            angle=last_angle,
            count=last_count,
            stage=last_stage,
            source=source,
        )

    return {
        "output_video": f"/runs/{output_path.name}",
        "last_angle": last_angle,
        "last_stage": last_stage,
        "last_count": last_count,
        "count_display": (last_count - state.count_offset) if last_count is not None else None,
    }


@app.post("/api/history/commit", response_model=HistoryOut)
def commit_history(
    payload: HistoryCommitRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    state = store.get(payload.session_id)
    count_display = payload.count_display
    if count_display is None and state.last_count is not None:
        count_display = state.last_count - state.count_offset
    if count_display is not None:
        count_display = int(count_display)
    angle = payload.angle if payload.angle is not None else state.last_angle
    stage = payload.stage if payload.stage is not None else state.last_stage
    calories = estimate_calories(state.motion_type, count_display or 0)
    duration = payload.duration_seconds
    if duration is None:
        duration = max(0.0, time.time() - state.created_at)
    record = create_history(
        db,
        user_id=user.id,
        motion_type=state.motion_type,
        model_name=state.model_name,
        angle=angle,
        count=count_display,
        stage=stage,
        source=payload.source,
        duration_seconds=duration,
        calories=calories,
    )
    update_all_leaderboard_incremental(record.user_id, record.count or 0, record.created_at)
    return record


@app.post("/api/history/manual", response_model=HistoryOut)
def manual_history_create(
    payload: ManualHistoryCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    motion_type = payload.motion_type.strip() if payload.motion_type else ""
    if not motion_type:
        raise HTTPException(status_code=400, detail="motion_type required")
    count = int(payload.count) if payload.count is not None else 0
    if count < 0:
        raise HTTPException(status_code=400, detail="count must be >= 0")
    duration = payload.duration_seconds
    if duration is None:
        duration = 0.0
    created_at = parse_created_at(payload.created_at)
    model_name = payload.model_name.strip() if payload.model_name else "manual"
    calories = estimate_calories(motion_type, count)
    record = create_history(
        db,
        user_id=user.id,
        motion_type=motion_type,
        model_name=model_name or "manual",
        angle=None,
        count=count,
        stage=payload.stage,
        source="manual",
        duration_seconds=duration,
        calories=calories,
        created_at=created_at,
    )
    update_all_leaderboard_incremental(record.user_id, record.count or 0, record.created_at)
    return record


@app.put("/api/history/{history_id}", response_model=HistoryOut)
def history_update(
    history_id: int,
    payload: HistoryUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = get_history(db, history_id)
    if record is None:
        raise HTTPException(status_code=404, detail="History not found")
    if user.role != "admin" and record.user_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    fields = payload.model_fields_set
    if "motion_type" in fields and payload.motion_type is not None:
        motion_type = payload.motion_type.strip()
        if not motion_type:
            raise HTTPException(status_code=400, detail="motion_type required")
        record.motion_type = motion_type
    if "count" in fields and payload.count is not None:
        if payload.count < 0:
            raise HTTPException(status_code=400, detail="count must be >= 0")
        record.count = int(payload.count)
    if "duration_seconds" in fields:
        if payload.duration_seconds is None:
            record.duration_seconds = None
        else:
            record.duration_seconds = max(0.0, float(payload.duration_seconds))
    if "stage" in fields:
        record.stage = payload.stage or None
    if "created_at" in fields:
        record.created_at = parse_created_at(payload.created_at) or record.created_at

    if "motion_type" in fields or "count" in fields:
        record.calories = estimate_calories(record.motion_type, record.count or 0)
    updated = update_history(db, record)
    invalidate_leaderboard_cache(mark_all_dirty=True)
    return updated


@app.delete("/api/history/{history_id}")
def history_delete(
    history_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = get_history(db, history_id)
    if record is None:
        raise HTTPException(status_code=404, detail="History not found")
    if user.role != "admin" and record.user_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    delete_history(db, record)
    invalidate_leaderboard_cache(mark_all_dirty=True)
    return {"status": "deleted"}


@app.get("/api/history", response_model=list[HistoryOut])
def history_list(
    limit: int = 100,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    limit = min(max(limit, 1), 500)
    return list_history(db, user, limit=limit)


@app.get("/api/history/summary", response_model=HistorySummary)
def history_summary(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    records = list_history(db, user, limit=500)
    today = datetime.now(BEIJING_TZ).date()
    daily_totals: dict[str, int] = {}
    motion_totals: dict[str, int] = {}
    motion_calories: dict[str, float] = {}
    total_calories = 0.0

    for item in records:
        day = item.created_at.date().strftime("%Y-%m-%d")
        count = item.count or 0
        daily_totals[day] = daily_totals.get(day, 0) + count
        motion_totals[item.motion_type] = motion_totals.get(item.motion_type, 0) + count
        calories = item.calories if item.calories is not None else estimate_calories(
            item.motion_type, count
        )
        motion_calories[item.motion_type] = motion_calories.get(item.motion_type, 0.0) + calories
        total_calories += calories

    daily_list = []
    for offset in range(29, -1, -1):
        day = today - timedelta(days=offset)
        key = day.strftime("%Y-%m-%d")
        daily_list.append({"date": key, "total": daily_totals.get(key, 0)})

    heatmap_list = []
    for offset in range(364, -1, -1):
        day = today - timedelta(days=offset)
        key = day.strftime("%Y-%m-%d")
        heatmap_list.append({"date": key, "total": daily_totals.get(key, 0)})

    motion_list = [{"motion_type": k, "total": v} for k, v in sorted(motion_totals.items())]
    motion_calorie_list = [
        {"motion_type": k, "total": round(v, 2)}
        for k, v in sorted(motion_calories.items())
    ]

    return {
        "daily": daily_list,
        "by_motion": motion_list,
        "heatmap": heatmap_list,
        "calories_total": round(total_calories, 2),
        "calories_by_motion": motion_calorie_list,
    }


@app.get("/api/plans", response_model=list[WorkoutPlanOut])
def plan_list(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plans = (
        db.query(WorkoutPlan)
        .options(joinedload(WorkoutPlan.items))
        .filter(WorkoutPlan.user_id == user.id)
        .order_by(WorkoutPlan.is_active.desc(), WorkoutPlan.updated_at.desc(), WorkoutPlan.id.desc())
        .all()
    )
    return [serialize_workout_plan(plan) for plan in plans]


@app.get("/api/plans/current", response_model=WorkoutPlanCurrentOut)
def plan_current(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = (
        db.query(WorkoutPlan)
        .options(joinedload(WorkoutPlan.items))
        .filter(WorkoutPlan.user_id == user.id, WorkoutPlan.is_active.is_(True))
        .order_by(WorkoutPlan.updated_at.desc(), WorkoutPlan.id.desc())
        .first()
    )
    if plan is None:
        return WorkoutPlanCurrentOut(plan=None, progress=None)
    return WorkoutPlanCurrentOut(
        plan=serialize_workout_plan(plan),
        progress=build_plan_progress(db, plan),
    )


@app.post("/api/plans", response_model=WorkoutPlanOut)
def plan_create(
    payload: WorkoutPlanCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    name = normalize_plan_name(payload.name)
    week_start = normalize_week_start(payload.week_start)
    items = normalize_plan_items(payload.items)
    now = beijing_now_naive()

    db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == user.id,
        WorkoutPlan.is_active.is_(True),
    ).update(
        {
            WorkoutPlan.is_active: False,
            WorkoutPlan.updated_at: now,
        },
        synchronize_session=False,
    )

    plan = WorkoutPlan(
        user_id=user.id,
        name=name,
        week_start=week_start,
        is_active=True,
        created_at=now,
        updated_at=now,
    )
    db.add(plan)
    db.flush()

    for item in items:
        db.add(
            WorkoutPlanItem(
                plan_id=plan.id,
                motion_type=item["motion_type"],
                target_count=item["target_count"],
            )
        )

    db.commit()
    return serialize_workout_plan(get_user_plan_or_404(db, user.id, plan.id))


@app.put("/api/plans/{plan_id}", response_model=WorkoutPlanOut)
def plan_update(
    plan_id: int,
    payload: WorkoutPlanUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = get_user_plan_or_404(db, user.id, plan_id)
    fields = payload.model_fields_set
    now = beijing_now_naive()

    if "name" in fields:
        plan.name = normalize_plan_name(payload.name)
    if "week_start" in fields:
        plan.week_start = normalize_week_start(payload.week_start)
    if "items" in fields:
        items = normalize_plan_items(payload.items)
        db.query(WorkoutPlanItem).filter(WorkoutPlanItem.plan_id == plan.id).delete(
            synchronize_session=False
        )
        for item in items:
            db.add(
                WorkoutPlanItem(
                    plan_id=plan.id,
                    motion_type=item["motion_type"],
                    target_count=item["target_count"],
                )
            )
    plan.updated_at = now
    db.commit()
    return serialize_workout_plan(get_user_plan_or_404(db, user.id, plan.id))


@app.post("/api/plans/{plan_id}/activate", response_model=WorkoutPlanOut)
def plan_activate(
    plan_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = get_user_plan_or_404(db, user.id, plan_id)
    now = beijing_now_naive()
    db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == user.id,
        WorkoutPlan.id != plan.id,
        WorkoutPlan.is_active.is_(True),
    ).update(
        {
            WorkoutPlan.is_active: False,
            WorkoutPlan.updated_at: now,
        },
        synchronize_session=False,
    )
    plan.is_active = True
    plan.updated_at = now
    db.commit()
    return serialize_workout_plan(get_user_plan_or_404(db, user.id, plan.id))


@app.delete("/api/plans/{plan_id}")
def plan_delete(
    plan_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = get_user_plan_or_404(db, user.id, plan_id)
    db.query(WorkoutPlanItem).filter(WorkoutPlanItem.plan_id == plan.id).delete(
        synchronize_session=False
    )
    db.delete(plan)
    db.commit()
    return {"status": "deleted"}


@app.get("/api/plans/{plan_id}/progress", response_model=WorkoutPlanProgressOut)
def plan_progress(
    plan_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = get_user_plan_or_404(db, user.id, plan_id)
    return build_plan_progress(db, plan)


@app.get("/api/llm/conversations", response_model=list[LLMConversationOut])
def llm_conversation_list(
    limit: int = 50,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    limit = min(max(int(limit), 1), 200)
    rows = (
        db.query(
            LLMConversation,
            func.count(LLMMessage.id).label("message_count"),
        )
        .outerjoin(LLMMessage, LLMMessage.conversation_id == LLMConversation.id)
        .filter(LLMConversation.user_id == user.id)
        .group_by(LLMConversation.id)
        .order_by(
            LLMConversation.updated_at.desc(),
            LLMConversation.id.desc(),
        )
        .limit(limit)
        .all()
    )
    return [
        serialize_llm_conversation(conversation=item[0], message_count=item[1])
        for item in rows
    ]


@app.post("/api/llm/conversations", response_model=LLMConversationOut)
def llm_conversation_create(
    payload: LLMConversationCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    now = beijing_now_naive()
    title = trim_conversation_title(payload.title or "新会话")
    conversation = LLMConversation(
        user_id=user.id,
        title=title,
        created_at=now,
        updated_at=now,
        last_message_at=None,
    )
    db.add(conversation)
    db.commit()
    db.refresh(conversation)
    return serialize_llm_conversation(conversation, message_count=0)


@app.get("/api/llm/conversations/{conversation_id}/messages", response_model=list[LLMMessageOut])
def llm_message_list(
    conversation_id: int,
    limit: int = 200,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    limit = min(max(int(limit), 1), 1000)
    get_user_conversation_or_404(db, user.id, conversation_id)
    stale_before = beijing_now_naive() - timedelta(minutes=2)
    db.query(LLMMessage).filter(
        LLMMessage.conversation_id == conversation_id,
        LLMMessage.role == "assistant",
        LLMMessage.finish_reason == "streaming",
        LLMMessage.created_at < stale_before,
    ).update(
        {
            LLMMessage.finish_reason: "interrupted",
            LLMMessage.content: "[生成中断，请重试]",
        },
        synchronize_session=False,
    )
    db.commit()
    rows_desc = (
        db.query(LLMMessage)
        .filter(LLMMessage.conversation_id == conversation_id)
        .order_by(LLMMessage.created_at.desc(), LLMMessage.id.desc())
        .limit(limit)
        .all()
    )
    rows = list(reversed(rows_desc))
    return [serialize_llm_message(item) for item in rows]


@app.delete("/api/llm/conversations/{conversation_id}")
def llm_conversation_delete(
    conversation_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conversation = get_user_conversation_or_404(db, user.id, conversation_id)
    db.query(LLMMessage).filter(LLMMessage.conversation_id == conversation.id).delete(
        synchronize_session=False
    )
    db.delete(conversation)
    db.commit()
    return {"status": "deleted"}


@app.post("/api/llm/chat/stream")
def llm_chat_stream(
    payload: LLMChatStreamRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not OPENROUTER_API_KEY:
        raise HTTPException(status_code=503, detail="OPENROUTER_API_KEY not configured")

    text = (payload.message or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="message required")

    conversation = get_user_conversation_or_404(db, user.id, payload.conversation_id)
    now = beijing_now_naive()
    user_message = LLMMessage(
        conversation_id=conversation.id,
        role="user",
        content=text,
        model=None,
        created_at=now,
    )
    assistant_message = LLMMessage(
        conversation_id=conversation.id,
        role="assistant",
        content="",
        model=OPENROUTER_MODEL,
        created_at=now,
        finish_reason="streaming",
    )
    conversation.updated_at = now
    conversation.last_message_at = now
    db.add(user_message)
    db.add(assistant_message)
    db.flush()

    existing_user_count = (
        db.query(func.count(LLMMessage.id))
        .filter(
            LLMMessage.conversation_id == conversation.id,
            LLMMessage.role == "user",
        )
        .scalar()
    )
    if int(existing_user_count or 0) <= 1 and (conversation.title or "新会话") == "新会话":
        conversation.title = trim_conversation_title(text)

    db.commit()
    db.refresh(assistant_message)
    db.refresh(conversation)
    assistant_message_id = int(assistant_message.id)
    conversation_id = int(conversation.id)

    try:
        context_data = summarize_workout_context(db, user)
        system_prompt = build_llm_system_prompt(context_data)
        history_rows = (
            db.query(LLMMessage)
            .filter(
                LLMMessage.conversation_id == conversation.id,
                LLMMessage.id != assistant_message.id,
            )
            .order_by(LLMMessage.created_at.desc(), LLMMessage.id.desc())
            .limit(24)
            .all()
        )
        history_rows = list(reversed(history_rows))
        messages = [{"role": "system", "content": system_prompt}]
        for item in history_rows:
            if item.role not in {"user", "assistant", "system"}:
                continue
            content_text = (item.content or "").strip()
            if len(content_text) > 1800:
                content_text = f"{content_text[:1800]}\n...(消息已截断)"
            messages.append({"role": item.role, "content": content_text})
    except Exception as exc:
        assistant_message.content = f"[上下文构建失败] {str(exc)}"
        assistant_message.finish_reason = "error"
        assistant_message.model = OPENROUTER_MODEL
        now_fail = beijing_now_naive()
        conversation.updated_at = now_fail
        conversation.last_message_at = now_fail
        db.commit()
        raise HTTPException(status_code=500, detail="LLM context build failed") from exc

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    }
    if OPENROUTER_SITE_URL:
        headers["HTTP-Referer"] = OPENROUTER_SITE_URL
    if OPENROUTER_APP_NAME:
        headers["X-OpenRouter-Title"] = OPENROUTER_APP_NAME

    model_candidates = build_model_candidates()
    request_payload = {
        "model": model_candidates[0],
        "stream": True,
        "messages": messages,
        "temperature": 0.6,
    }
    endpoint = f"{OPENROUTER_BASE_URL}/chat/completions"

    def _format_sse(event: str, data: dict) -> str:
        return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"

    def _stream():
        accumulated = ""
        finish_reason = "interrupted"
        prompt_tokens = None
        completion_tokens = None
        error_text = None
        errored = False
        selected_model = model_candidates[0]
        retriable_status = {429, 500, 502, 503, 504}

        def _to_int(value):
            try:
                if value is None:
                    return None
                return int(value)
            except Exception:
                return None

        def _extract_error_text(resp: requests.Response) -> str:
            try:
                body = resp.json()
            except Exception:
                body = {"message": resp.text}
            if isinstance(body, dict):
                err_obj = body.get("error")
                if isinstance(err_obj, dict):
                    return err_obj.get("message") or err_obj.get("code") or str(err_obj)
                if err_obj:
                    return str(err_obj)
                return body.get("message") or str(body)
            return str(body)

        reduced_user_msgs = [
            (m.get("content", "") or "").strip()
            for m in messages
            if m.get("role") == "user"
        ][-4:]
        fallback_messages = [
            {
                "role": "system",
                "content": (
                    "You are a Chinese fitness coach. Provide concise and actionable guidance. "
                    "Use this structure: Weekly Summary / Diagnosis / Next Week Plan / Safety Notes (non-medical)."
                ),
            }
        ]
        for msg in reduced_user_msgs:
            fallback_messages.append({"role": "user", "content": msg[:900]})

        def _try_non_stream_with_retry():
            nonlocal accumulated, finish_reason, prompt_tokens, completion_tokens
            nonlocal error_text, errored, selected_model
            round_count = 2
            for round_idx in range(round_count):
                for model_name in model_candidates:
                    selected_model = model_name
                    fallback_payload = {
                        "model": model_name,
                        "stream": False,
                        "messages": fallback_messages,
                        "temperature": 0.6,
                    }
                    try:
                        fallback_resp = requests.post(
                            endpoint,
                            headers=headers,
                            json=fallback_payload,
                            timeout=(10, 60),
                        )
                    except requests.RequestException as exc:
                        error_text = str(exc)
                        logger.warning("OpenRouter non-stream request failed: %s", error_text)
                        continue

                    if fallback_resp.status_code >= 400:
                        error_text = _extract_error_text(fallback_resp)
                        logger.warning(
                            "OpenRouter non-stream failed model=%s status=%s body=%s",
                            model_name,
                            fallback_resp.status_code,
                            error_text,
                        )
                        continue

                    try:
                        fallback_json = fallback_resp.json()
                    except Exception:
                        error_text = "Upstream returned non-JSON response"
                        continue
                    if not isinstance(fallback_json, dict):
                        error_text = f"Unexpected upstream payload: {type(fallback_json).__name__}"
                        continue

                    choice = (fallback_json.get("choices") or [{}])[0]
                    if not isinstance(choice, dict):
                        error_text = f"Unexpected choice payload: {type(choice).__name__}"
                        continue
                    msg = choice.get("message") or {}
                    content_text = ""
                    if isinstance(msg, dict):
                        content_text = parse_openrouter_delta({"message": msg})
                    if isinstance(content_text, str) and content_text:
                        accumulated += content_text
                        yield _format_sse("token", {"delta": content_text})

                    finish_reason = str(choice.get("finish_reason") or "stop")
                    usage = fallback_json.get("usage") or {}
                    if isinstance(usage, dict):
                        maybe_prompt = _to_int(usage.get("prompt_tokens"))
                        maybe_completion = _to_int(usage.get("completion_tokens"))
                        if maybe_prompt is not None:
                            prompt_tokens = maybe_prompt
                        if maybe_completion is not None:
                            completion_tokens = maybe_completion
                    errored = False
                    yield True
                    return

                if round_idx < round_count - 1:
                    time.sleep(max(0.2, OPENROUTER_RETRY_DELAY_SECONDS * (round_idx + 1)))
            yield False

        try:
            need_non_stream_fallback = True
            for model_index, model_name in enumerate(model_candidates):
                selected_model = model_name
                stream_payload = dict(request_payload)
                stream_payload["model"] = model_name
                current_status = None
                try:
                    with requests.post(
                        endpoint,
                        headers=headers,
                        json=stream_payload,
                        stream=True,
                        timeout=(10, 60),
                    ) as resp:
                        current_status = resp.status_code
                        if resp.status_code >= 400:
                            error_text = _extract_error_text(resp)
                            logger.warning(
                                "OpenRouter stream failed model=%s status=%s body=%s",
                                model_name,
                                resp.status_code,
                                error_text,
                            )
                        else:
                            need_non_stream_fallback = False
                            errored = False
                            for raw_line in resp.iter_lines(decode_unicode=False):
                                if not raw_line:
                                    continue
                                if isinstance(raw_line, bytes):
                                    line = raw_line.decode("utf-8", errors="replace")
                                else:
                                    line = str(raw_line)
                                if not line or not line.startswith("data:"):
                                    continue
                                content = line[5:].strip()
                                if not content:
                                    continue
                                if content == "[DONE]":
                                    if finish_reason == "interrupted":
                                        finish_reason = "stop"
                                    break
                                try:
                                    chunk = json.loads(content)
                                except json.JSONDecodeError:
                                    continue
                                if not isinstance(chunk, dict):
                                    continue

                                if isinstance(chunk, dict) and chunk.get("error"):
                                    err_obj = chunk.get("error") or {}
                                    err_message = (
                                        err_obj.get("message")
                                        if isinstance(err_obj, dict)
                                        else str(err_obj)
                                    )
                                    error_text = err_message
                                    errored = True
                                    finish_reason = "error"
                                    need_non_stream_fallback = not accumulated
                                    break

                                choice = (chunk.get("choices") or [{}])[0]
                                delta_text = parse_openrouter_delta(choice)
                                if delta_text:
                                    accumulated += delta_text
                                    yield _format_sse("token", {"delta": delta_text})
                                chunk_finish_reason = choice.get("finish_reason")
                                if chunk_finish_reason:
                                    finish_reason = str(chunk_finish_reason)
                                usage = chunk.get("usage") or {}
                                if isinstance(usage, dict):
                                    maybe_prompt = _to_int(usage.get("prompt_tokens"))
                                    maybe_completion = _to_int(usage.get("completion_tokens"))
                                    if maybe_prompt is not None:
                                        prompt_tokens = maybe_prompt
                                    if maybe_completion is not None:
                                        completion_tokens = maybe_completion
                except requests.RequestException as exc:
                    error_text = str(exc)
                    current_status = None
                    logger.warning("OpenRouter stream request exception: %s", error_text)

                if not need_non_stream_fallback:
                    break
                can_try_next_model = model_index < len(model_candidates) - 1
                if can_try_next_model and (
                    current_status in retriable_status or current_status is None
                ):
                    time.sleep(max(0.2, OPENROUTER_RETRY_DELAY_SECONDS))
                    continue
                break

            if need_non_stream_fallback:
                fallback_ok = False
                for result in _try_non_stream_with_retry():
                    if isinstance(result, str):
                        yield result
                    elif result is True:
                        fallback_ok = True
                    elif result is False:
                        fallback_ok = False
                if not fallback_ok and not accumulated:
                    errored = True
                    finish_reason = "error"
                    low_error_text = (error_text or "").lower()
                    if "429" in (error_text or "") or "rate" in low_error_text:
                        error_text = f"{error_text} (rate limited, please retry in a few seconds)"
                    yield _format_sse("error", {"message": f"Upstream model error: {error_text or 'unknown error'}"})
        except requests.RequestException as exc:
            errored = True
            finish_reason = "error"
            error_text = str(exc)
            yield _format_sse("error", {"message": f"OpenRouter request failed: {error_text}"})
        except Exception as exc:
            logger.exception("Unexpected LLM stream error: %s", exc)
            errored = True
            finish_reason = "error"
            error_text = str(exc)
            yield _format_sse("error", {"message": f"Stream parse failed: {error_text}"})
        finally:
            final_text = accumulated.strip()
            if not final_text:
                if errored:
                    final_text = f"[Model request failed] {error_text or 'unknown error'}"
                elif finish_reason == "interrupted":
                    final_text = "[Generation interrupted]"
                else:
                    final_text = "[No content returned]"
            now_done = beijing_now_naive()
            try:
                persist_db = SessionLocal()
                try:
                    assistant_row = (
                        persist_db.query(LLMMessage)
                        .filter(
                            LLMMessage.id == assistant_message_id,
                            LLMMessage.conversation_id == conversation_id,
                        )
                        .first()
                    )
                    if assistant_row is not None:
                        assistant_row.content = final_text
                        assistant_row.model = selected_model
                        assistant_row.prompt_tokens = prompt_tokens
                        assistant_row.completion_tokens = completion_tokens
                        assistant_row.finish_reason = finish_reason
                    conversation_row = (
                        persist_db.query(LLMConversation)
                        .filter(LLMConversation.id == conversation_id)
                        .first()
                    )
                    if conversation_row is not None:
                        conversation_row.updated_at = now_done
                        conversation_row.last_message_at = now_done
                    persist_db.commit()
                finally:
                    persist_db.close()
            except Exception as exc:
                logger.exception("Failed to persist LLM message: %s", exc)
            yield _format_sse(
                "done",
                {
                    "conversation_id": conversation_id,
                    "assistant_message_id": assistant_message_id,
                    "final_text": final_text,
                    "finish_reason": finish_reason,
                    "model": selected_model,
                    "prompt_tokens": prompt_tokens,
                    "completion_tokens": completion_tokens,
                },
            )

    return StreamingResponse(
        _stream(),
        media_type="text/event-stream; charset=utf-8",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/api/leaderboard", response_model=LeaderboardResponse)
def leaderboard(
    period: str = "week",
    limit: int = 20,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    period = (period or "week").lower()
    if period not in {"week", "month", "all"}:
        raise HTTPException(status_code=400, detail="Invalid period")
    limit = min(max(int(limit), 1), 100)
    rows = fetch_period_rows_with_cache(db, period, limit)
    return build_leaderboard_payload(db, user, period, limit, rows)


@app.get("/api/announcements", response_model=list[AnnouncementOut])
def announcements_list(
    manage: bool = False,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Announcement).filter(Announcement.is_deleted.is_(False))
    if manage:
        if user.role != "admin":
            raise HTTPException(status_code=403, detail="Admin only")
        announcements = query.order_by(
            Announcement.updated_at.desc(), Announcement.created_at.desc()
        ).all()
    else:
        announcements = query.filter(
            Announcement.status == ANNOUNCEMENT_STATUS_PUBLISHED
        ).order_by(Announcement.published_at.desc(), Announcement.id.desc()).all()

    if not announcements:
        return []

    ids = [item.id for item in announcements]
    read_rows = (
        db.query(AnnouncementRead.announcement_id)
        .filter(
            AnnouncementRead.user_id == user.id,
            AnnouncementRead.announcement_id.in_(ids),
        )
        .all()
    )
    read_ids = {announcement_id for (announcement_id,) in read_rows}
    return [serialize_announcement(item, read_ids) for item in announcements]


@app.get("/api/announcements/unread-count")
def announcements_unread_count(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    read_subquery = (
        db.query(AnnouncementRead.announcement_id)
        .filter(AnnouncementRead.user_id == user.id)
        .subquery()
    )
    unread_count = (
        db.query(func.count(Announcement.id))
        .outerjoin(
            read_subquery,
            Announcement.id == read_subquery.c.announcement_id,
        )
        .filter(
            Announcement.is_deleted.is_(False),
            Announcement.status == ANNOUNCEMENT_STATUS_PUBLISHED,
            read_subquery.c.announcement_id.is_(None),
        )
        .scalar()
    )
    return {"unread_count": int(unread_count or 0)}


@app.post("/api/announcements", response_model=AnnouncementOut)
def announcements_create(
    payload: AnnouncementCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    title = payload.title.strip()
    content = payload.content.strip()
    if not title:
        raise HTTPException(status_code=400, detail="title required")
    if not content:
        raise HTTPException(status_code=400, detail="content required")
    now = beijing_now_naive()
    announcement = Announcement(
        title=title,
        content=content,
        status=ANNOUNCEMENT_STATUS_DRAFT,
        created_by=admin.id,
        created_at=now,
        updated_at=now,
    )
    db.add(announcement)
    db.commit()
    db.refresh(announcement)
    return serialize_announcement(announcement, read_ids=set())


@app.put("/api/announcements/{announcement_id}", response_model=AnnouncementOut)
def announcements_update(
    announcement_id: int,
    payload: AnnouncementUpdate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    announcement = (
        db.query(Announcement)
        .filter(
            Announcement.id == announcement_id,
            Announcement.is_deleted.is_(False),
        )
        .first()
    )
    if announcement is None:
        raise HTTPException(status_code=404, detail="Announcement not found")

    fields = payload.model_fields_set
    if "title" in fields:
        title = (payload.title or "").strip()
        if not title:
            raise HTTPException(status_code=400, detail="title required")
        announcement.title = title
    if "content" in fields:
        content = (payload.content or "").strip()
        if not content:
            raise HTTPException(status_code=400, detail="content required")
        announcement.content = content
    announcement.updated_at = beijing_now_naive()
    db.commit()
    db.refresh(announcement)
    return serialize_announcement(announcement, read_ids=set())


@app.post("/api/announcements/{announcement_id}/publish", response_model=AnnouncementOut)
def announcements_publish(
    announcement_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    announcement = (
        db.query(Announcement)
        .filter(
            Announcement.id == announcement_id,
            Announcement.is_deleted.is_(False),
        )
        .first()
    )
    if announcement is None:
        raise HTTPException(status_code=404, detail="Announcement not found")

    now = beijing_now_naive()
    announcement.status = ANNOUNCEMENT_STATUS_PUBLISHED
    announcement.published_at = now
    announcement.updated_at = now
    db.commit()
    db.refresh(announcement)
    return serialize_announcement(announcement, read_ids=set())


@app.post("/api/announcements/{announcement_id}/recall", response_model=AnnouncementOut)
def announcements_recall(
    announcement_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    announcement = (
        db.query(Announcement)
        .filter(
            Announcement.id == announcement_id,
            Announcement.is_deleted.is_(False),
        )
        .first()
    )
    if announcement is None:
        raise HTTPException(status_code=404, detail="Announcement not found")

    announcement.status = ANNOUNCEMENT_STATUS_RECALLED
    announcement.updated_at = beijing_now_naive()
    db.commit()
    db.refresh(announcement)
    return serialize_announcement(announcement, read_ids=set())


@app.delete("/api/announcements/{announcement_id}")
def announcements_delete(
    announcement_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    announcement = (
        db.query(Announcement)
        .filter(
            Announcement.id == announcement_id,
            Announcement.is_deleted.is_(False),
        )
        .first()
    )
    if announcement is None:
        raise HTTPException(status_code=404, detail="Announcement not found")

    announcement.is_deleted = True
    announcement.updated_at = beijing_now_naive()
    db.commit()
    return {"status": "deleted"}


@app.post("/api/announcements/{announcement_id}/read")
def announcements_read(
    announcement_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    announcement = (
        db.query(Announcement)
        .filter(
            Announcement.id == announcement_id,
            Announcement.is_deleted.is_(False),
            Announcement.status == ANNOUNCEMENT_STATUS_PUBLISHED,
        )
        .first()
    )
    if announcement is None:
        raise HTTPException(status_code=404, detail="Announcement not found")

    existing = (
        db.query(AnnouncementRead)
        .filter(
            AnnouncementRead.announcement_id == announcement_id,
            AnnouncementRead.user_id == user.id,
        )
        .first()
    )
    if existing is None:
        db.add(
            AnnouncementRead(
                announcement_id=announcement_id,
                user_id=user.id,
                read_at=beijing_now_naive(),
            )
        )
        db.commit()
    return {"status": "read"}


@app.get("/api/community/posts", response_model=list[CommunityPostOut])
def community_posts(
    limit: int = 20,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    limit = min(max(limit, 1), 100)
    posts = (
        db.query(CommunityPost)
        .options(
            joinedload(CommunityPost.user),
            joinedload(CommunityPost.likes),
            joinedload(CommunityPost.comments).joinedload(CommunityComment.user),
        )
        .order_by(CommunityPost.created_at.desc())
        .limit(limit)
        .all()
    )
    return [serialize_post(user, post) for post in posts]


@app.post("/api/community/posts", response_model=CommunityPostOut)
def community_post_create(
    payload: CommunityPostCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    content = (payload.content or "").strip()
    history_record = None
    if payload.history_id is not None:
        history_record = get_history(db, payload.history_id)
        if history_record is None:
            raise HTTPException(status_code=404, detail="History not found")
        if user.role != "admin" and history_record.user_id != user.id:
            raise HTTPException(status_code=403, detail="Forbidden")

    if not content and history_record is None:
        raise HTTPException(status_code=400, detail="content or history_id required")

    post = CommunityPost(
        user_id=user.id,
        content=content or None,
    )
    if history_record is not None:
        post.shared_history_id = history_record.id
        post.shared_motion_type = history_record.motion_type
        post.shared_count = history_record.count
        post.shared_duration_seconds = history_record.duration_seconds
        post.shared_created_at = history_record.created_at

    db.add(post)
    db.commit()
    db.refresh(post)

    post = (
        db.query(CommunityPost)
        .options(
            joinedload(CommunityPost.user),
            joinedload(CommunityPost.likes),
            joinedload(CommunityPost.comments).joinedload(CommunityComment.user),
        )
        .filter(CommunityPost.id == post.id)
        .first()
    )
    return serialize_post(user, post)


@app.delete("/api/community/posts/{post_id}")
def community_post_delete(
    post_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id).first()
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found")
    if user.role != "admin" and post.user_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    db.query(CommunityLike).filter(CommunityLike.post_id == post.id).delete(
        synchronize_session=False
    )
    db.query(CommunityComment).filter(CommunityComment.post_id == post.id).delete(
        synchronize_session=False
    )
    db.delete(post)
    db.commit()
    return {"status": "deleted"}


@app.post("/api/community/posts/{post_id}/like")
def community_post_like_toggle(
    post_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id).first()
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found")

    like = (
        db.query(CommunityLike)
        .filter(CommunityLike.post_id == post_id, CommunityLike.user_id == user.id)
        .first()
    )
    liked = False
    if like is None:
        db.add(CommunityLike(post_id=post_id, user_id=user.id))
        liked = True
    else:
        db.delete(like)
        liked = False
    db.commit()
    like_count = db.query(CommunityLike).filter(CommunityLike.post_id == post_id).count()
    return {"liked": liked, "like_count": like_count}


@app.post("/api/community/posts/{post_id}/comments", response_model=CommunityCommentOut)
def community_comment_create(
    post_id: int,
    payload: CommunityCommentCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    post = db.query(CommunityPost).filter(CommunityPost.id == post_id).first()
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found")
    content = payload.content.strip() if payload.content else ""
    if not content:
        raise HTTPException(status_code=400, detail="content required")
    comment = CommunityComment(post_id=post_id, user_id=user.id, content=content)
    db.add(comment)
    db.commit()
    comment = (
        db.query(CommunityComment)
        .options(joinedload(CommunityComment.user), joinedload(CommunityComment.post))
        .filter(CommunityComment.id == comment.id)
        .first()
    )
    return serialize_comment(user, comment)


@app.delete("/api/community/comments/{comment_id}")
def community_comment_delete(
    comment_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    comment = (
        db.query(CommunityComment)
        .options(joinedload(CommunityComment.post))
        .filter(CommunityComment.id == comment_id)
        .first()
    )
    if comment is None:
        raise HTTPException(status_code=404, detail="Comment not found")
    if not can_delete_comment(user, comment):
        raise HTTPException(status_code=403, detail="Forbidden")
    db.delete(comment)
    db.commit()
    return {"status": "deleted"}


@app.get("/")
def index():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/app")
def app_page():
    return FileResponse(FRONTEND_DIR / "app.html")


app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")
app.mount("/runs", StaticFiles(directory=RUNS_DIR), name="runs")
