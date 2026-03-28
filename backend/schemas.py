from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class LoginRequest(BaseModel):
    username: str
    password: str


class UserBase(BaseModel):
    username: str
    full_name: Optional[str] = None
    role: str = Field(default="user")
    is_active: bool = Field(default=True)


class UserCreate(UserBase):
    password: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None


class UserOut(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class HistoryOut(BaseModel):
    id: int
    user_id: int
    motion_type: str
    model_name: str
    angle: Optional[float] = None
    count: Optional[int] = None
    stage: Optional[str] = None
    source: str
    created_at: datetime

    class Config:
        from_attributes = True


class DailyCount(BaseModel):
    date: str
    total: int


class MotionCount(BaseModel):
    motion_type: str
    total: int


class HistorySummary(BaseModel):
    daily: list[DailyCount]
    by_motion: list[MotionCount]


TokenResponse.model_rebuild()
