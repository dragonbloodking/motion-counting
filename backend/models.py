from datetime import datetime, timedelta, timezone

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from backend.db import Base

BEIJING_TZ = timezone(timedelta(hours=8))


def _beijing_now() -> datetime:
    # Store all business timestamps in Beijing local time (naive datetime).
    return datetime.now(timezone.utc).astimezone(BEIJING_TZ).replace(tzinfo=None, microsecond=0)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, index=True, nullable=False)
    full_name = Column(String(128), nullable=True)
    role = Column(String(32), default="user", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    hashed_password = Column(String(256), nullable=False)
    avatar = Column(Text, nullable=True)
    gender = Column(String(8), nullable=True)
    height_cm = Column(Float, nullable=True)
    weight_kg = Column(Float, nullable=True)
    age = Column(Integer, nullable=True)
    level = Column(String(16), nullable=True)
    goal_weight = Column(Float, nullable=True)
    goal_weekly = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=_beijing_now, nullable=False)

    histories = relationship("WorkoutHistory", back_populates="user")
    community_posts = relationship("CommunityPost", back_populates="user")
    community_comments = relationship("CommunityComment", back_populates="user")
    community_likes = relationship("CommunityLike", back_populates="user")
    created_announcements = relationship("Announcement", back_populates="creator")
    announcement_reads = relationship("AnnouncementRead", back_populates="user")
    workout_plans = relationship("WorkoutPlan", back_populates="user")
    llm_conversations = relationship("LLMConversation", back_populates="user")


class WorkoutHistory(Base):
    __tablename__ = "workout_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    motion_type = Column(String(64), nullable=False)
    model_name = Column(String(32), nullable=False)
    angle = Column(Float, nullable=True)
    count = Column(Integer, nullable=True)
    stage = Column(String(32), nullable=True)
    source = Column(String(32), nullable=False, default="stream")
    duration_seconds = Column(Float, nullable=True)
    calories = Column(Float, nullable=True)
    created_at = Column(DateTime, default=_beijing_now, nullable=False)

    user = relationship("User", back_populates="histories")


class CommunityPost(Base):
    __tablename__ = "community_posts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    content = Column(Text, nullable=True)
    shared_history_id = Column(Integer, nullable=True)
    shared_motion_type = Column(String(64), nullable=True)
    shared_count = Column(Integer, nullable=True)
    shared_duration_seconds = Column(Float, nullable=True)
    shared_created_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=_beijing_now, nullable=False, index=True)

    user = relationship("User", back_populates="community_posts")
    comments = relationship("CommunityComment", back_populates="post")
    likes = relationship("CommunityLike", back_populates="post")


class CommunityComment(Base):
    __tablename__ = "community_comments"

    id = Column(Integer, primary_key=True, index=True)
    post_id = Column(Integer, ForeignKey("community_posts.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=_beijing_now, nullable=False, index=True)

    post = relationship("CommunityPost", back_populates="comments")
    user = relationship("User", back_populates="community_comments")


class CommunityLike(Base):
    __tablename__ = "community_likes"
    __table_args__ = (UniqueConstraint("post_id", "user_id", name="uq_post_user_like"),)

    id = Column(Integer, primary_key=True, index=True)
    post_id = Column(Integer, ForeignKey("community_posts.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=_beijing_now, nullable=False, index=True)

    post = relationship("CommunityPost", back_populates="likes")
    user = relationship("User", back_populates="community_likes")


class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    status = Column(String(16), nullable=False, default="draft", index=True)
    is_deleted = Column(Boolean, nullable=False, default=False, index=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=_beijing_now, nullable=False, index=True)
    updated_at = Column(DateTime, default=_beijing_now, onupdate=_beijing_now, nullable=False)
    published_at = Column(DateTime, nullable=True, index=True)

    creator = relationship("User", back_populates="created_announcements")
    reads = relationship("AnnouncementRead", back_populates="announcement")


class AnnouncementRead(Base):
    __tablename__ = "announcement_reads"
    __table_args__ = (
        UniqueConstraint("announcement_id", "user_id", name="uq_announcement_read_user"),
    )

    id = Column(Integer, primary_key=True, index=True)
    announcement_id = Column(
        Integer, ForeignKey("announcements.id"), nullable=False, index=True
    )
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    read_at = Column(DateTime, default=_beijing_now, nullable=False, index=True)

    announcement = relationship("Announcement", back_populates="reads")
    user = relationship("User", back_populates="announcement_reads")


class WorkoutPlan(Base):
    __tablename__ = "workout_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(128), nullable=False)
    week_start = Column(Integer, nullable=False, default=0)  # 0=Monday, 6=Sunday
    is_active = Column(Boolean, nullable=False, default=True, index=True)
    created_at = Column(DateTime, default=_beijing_now, nullable=False, index=True)
    updated_at = Column(DateTime, default=_beijing_now, onupdate=_beijing_now, nullable=False)

    user = relationship("User", back_populates="workout_plans")
    items = relationship("WorkoutPlanItem", back_populates="plan")


class WorkoutPlanItem(Base):
    __tablename__ = "workout_plan_items"
    __table_args__ = (
        UniqueConstraint("plan_id", "motion_type", name="uq_plan_motion_type"),
    )

    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("workout_plans.id"), nullable=False, index=True)
    motion_type = Column(String(64), nullable=False)
    target_count = Column(Integer, nullable=False)

    plan = relationship("WorkoutPlan", back_populates="items")


class LLMConversation(Base):
    __tablename__ = "llm_conversations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(200), nullable=False, default="新会话")
    created_at = Column(DateTime, default=_beijing_now, nullable=False, index=True)
    updated_at = Column(DateTime, default=_beijing_now, onupdate=_beijing_now, nullable=False, index=True)
    last_message_at = Column(DateTime, nullable=True, index=True)

    user = relationship("User", back_populates="llm_conversations")
    messages = relationship("LLMMessage", back_populates="conversation")


class LLMMessage(Base):
    __tablename__ = "llm_messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("llm_conversations.id"), nullable=False, index=True)
    role = Column(String(16), nullable=False)
    content = Column(Text, nullable=False, default="")
    model = Column(String(128), nullable=True)
    prompt_tokens = Column(Integer, nullable=True)
    completion_tokens = Column(Integer, nullable=True)
    finish_reason = Column(String(32), nullable=True)
    created_at = Column(DateTime, default=_beijing_now, nullable=False, index=True)

    conversation = relationship("LLMConversation", back_populates="messages")
