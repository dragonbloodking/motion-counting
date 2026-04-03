from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from backend.db import Base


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
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    histories = relationship("WorkoutHistory", back_populates="user")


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
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="histories")
