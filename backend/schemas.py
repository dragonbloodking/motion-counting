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


class ProfileOut(BaseModel):
    id: int
    username: str
    full_name: Optional[str] = None
    role: str
    is_active: bool
    avatar: Optional[str] = None
    gender: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    age: Optional[int] = None
    level: Optional[str] = None
    goal_weight: Optional[float] = None
    goal_weekly: Optional[int] = None
    bmi: Optional[float] = None
    bmi_level: Optional[str] = None
    bmi_tip: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ProfileUpdate(BaseModel):
    username: Optional[str] = None
    full_name: Optional[str] = None
    password: Optional[str] = None
    avatar: Optional[str] = None
    gender: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    age: Optional[int] = None
    level: Optional[str] = None
    goal_weight: Optional[float] = None
    goal_weekly: Optional[int] = None


class ProfileResponse(BaseModel):
    user: ProfileOut
    access_token: Optional[str] = None


class HistoryOut(BaseModel):
    id: int
    user_id: int
    motion_type: str
    model_name: str
    angle: Optional[float] = None
    count: Optional[int] = None
    stage: Optional[str] = None
    source: str
    duration_seconds: Optional[float] = None
    calories: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class DailyCount(BaseModel):
    date: str
    total: int


class MotionCount(BaseModel):
    motion_type: str
    total: int


class MotionCalories(BaseModel):
    motion_type: str
    total: float


class HistorySummary(BaseModel):
    daily: list[DailyCount]
    by_motion: list[MotionCount]
    heatmap: list[DailyCount]
    calories_total: float
    calories_by_motion: list[MotionCalories]


class ManualHistoryCreate(BaseModel):
    motion_type: str
    count: int
    duration_seconds: Optional[float] = None
    created_at: Optional[str] = None
    model_name: Optional[str] = None
    stage: Optional[str] = None


class HistoryUpdate(BaseModel):
    motion_type: Optional[str] = None
    count: Optional[int] = None
    duration_seconds: Optional[float] = None
    created_at: Optional[str] = None
    stage: Optional[str] = None


class WorkoutPlanItemInput(BaseModel):
    motion_type: str
    target_count: int


class WorkoutPlanCreate(BaseModel):
    name: str
    week_start: int = 0
    items: list[WorkoutPlanItemInput] = Field(default_factory=list)


class WorkoutPlanUpdate(BaseModel):
    name: Optional[str] = None
    week_start: Optional[int] = None
    items: Optional[list[WorkoutPlanItemInput]] = None


class WorkoutPlanItemOut(BaseModel):
    id: int
    motion_type: str
    target_count: int

    class Config:
        from_attributes = True


class WorkoutPlanOut(BaseModel):
    id: int
    user_id: int
    name: str
    week_start: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    items: list[WorkoutPlanItemOut] = Field(default_factory=list)

    class Config:
        from_attributes = True


class WorkoutPlanProgressItem(BaseModel):
    motion_type: str
    target_count: int
    completed_count: int
    completion_rate: float
    achieved: bool


class WorkoutPlanProgressOut(BaseModel):
    plan_id: int
    week_start_at: datetime
    week_end_at: datetime
    total_completion_rate: float
    total_completed_count: int
    total_target_count: int
    items: list[WorkoutPlanProgressItem] = Field(default_factory=list)


class WorkoutPlanCurrentOut(BaseModel):
    plan: Optional[WorkoutPlanOut] = None
    progress: Optional[WorkoutPlanProgressOut] = None


class LLMConversationCreate(BaseModel):
    title: Optional[str] = None


class LLMConversationOut(BaseModel):
    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    last_message_at: Optional[datetime] = None
    message_count: int = 0

    class Config:
        from_attributes = True


class LLMMessageOut(BaseModel):
    id: int
    conversation_id: int
    role: str
    content: str
    model: Optional[str] = None
    prompt_tokens: Optional[int] = None
    completion_tokens: Optional[int] = None
    finish_reason: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class LLMChatStreamRequest(BaseModel):
    conversation_id: int
    message: str


class CommunityCommentCreate(BaseModel):
    content: str


class CommunityPostCreate(BaseModel):
    content: Optional[str] = None
    history_id: Optional[int] = None


class CommunityCommentOut(BaseModel):
    id: int
    post_id: int
    user_id: int
    username: str
    user_avatar: Optional[str] = None
    content: str
    created_at: datetime
    can_delete: bool


class CommunityPostOut(BaseModel):
    id: int
    user_id: int
    username: str
    user_avatar: Optional[str] = None
    content: Optional[str] = None
    shared_history_id: Optional[int] = None
    shared_motion_type: Optional[str] = None
    shared_count: Optional[int] = None
    shared_duration_seconds: Optional[float] = None
    shared_created_at: Optional[datetime] = None
    like_count: int
    comment_count: int
    liked_by_me: bool
    can_delete: bool
    created_at: datetime
    comments: list[CommunityCommentOut]


class AnnouncementCreate(BaseModel):
    title: str
    content: str


class AnnouncementUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None


class AnnouncementOut(BaseModel):
    id: int
    title: str
    content: str
    status: str
    is_deleted: bool
    created_by: int
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime] = None
    read_by_me: bool = False

    class Config:
        from_attributes = True


class LeaderboardEntry(BaseModel):
    rank: Optional[int] = None
    user_id: int
    username: str
    avatar: Optional[str] = None
    total_count: int
    last_training_at: Optional[datetime] = None


class LeaderboardResponse(BaseModel):
    period: str
    limit: int
    top: list[LeaderboardEntry]
    me: LeaderboardEntry
    updated_at: datetime


TokenResponse.model_rebuild()
