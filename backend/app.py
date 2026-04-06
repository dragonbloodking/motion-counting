from __future__ import annotations

import base64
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
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import inspect, text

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
from backend.models import CommunityComment, CommunityLike, CommunityPost, User
from backend.schemas import (
    CommunityCommentCreate,
    CommunityCommentOut,
    CommunityPostCreate,
    CommunityPostOut,
    HistoryOut,
    HistorySummary,
    HistoryUpdate,
    LoginRequest,
    ManualHistoryCreate,
    ProfileOut,
    ProfileResponse,
    ProfileUpdate,
    TokenResponse,
    UserCreate,
    UserOut,
    UserUpdate,
)
from my_yolo_interface import yolo_workouts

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


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    ensure_history_columns()
    ensure_user_columns()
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


def estimate_calories(motion_type: str, count: int) -> float:
    if count <= 0:
        return 0.0
    if not motion_type:
        return round(count * 0.3, 2)
    for key, value in CALORIES_PER_REP.items():
        if key in motion_type:
            return round(count * value, 2)
    return round(count * 0.3, 2)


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

    return update_history(db, record)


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
