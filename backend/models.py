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
