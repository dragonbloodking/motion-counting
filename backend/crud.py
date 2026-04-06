from typing import List, Optional

from sqlalchemy.orm import Session

from backend.auth import get_password_hash
from backend.models import CommunityComment, CommunityLike, CommunityPost, User, WorkoutHistory
from backend.schemas import UserCreate, UserUpdate


def get_user_by_username(db: Session, username: str) -> Optional[User]:
    return db.query(User).filter(User.username == username).first()


def get_user(db: Session, user_id: int) -> Optional[User]:
    return db.query(User).filter(User.id == user_id).first()


def list_users(db: Session) -> List[User]:
    return db.query(User).order_by(User.id.asc()).all()


def create_user(db: Session, payload: UserCreate) -> User:
    user = User(
        username=payload.username,
        full_name=payload.full_name,
        role=payload.role,
        is_active=payload.is_active,
        hashed_password=get_password_hash(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def update_user(db: Session, user: User, payload: UserUpdate) -> User:
    if payload.full_name is not None:
        user.full_name = payload.full_name
    if payload.role is not None:
        user.role = payload.role
    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.password:
        user.hashed_password = get_password_hash(payload.password)
    db.commit()
    db.refresh(user)
    return user


def delete_user(db: Session, user: User) -> None:
    post_ids = [
        post_id for (post_id,) in db.query(CommunityPost.id).filter(CommunityPost.user_id == user.id).all()
    ]
    if post_ids:
        db.query(CommunityLike).filter(CommunityLike.post_id.in_(post_ids)).delete(
            synchronize_session=False
        )
        db.query(CommunityComment).filter(CommunityComment.post_id.in_(post_ids)).delete(
            synchronize_session=False
        )
        db.query(CommunityPost).filter(CommunityPost.id.in_(post_ids)).delete(
            synchronize_session=False
        )
    db.query(CommunityLike).filter(CommunityLike.user_id == user.id).delete(
        synchronize_session=False
    )
    db.query(CommunityComment).filter(CommunityComment.user_id == user.id).delete(
        synchronize_session=False
    )
    db.query(WorkoutHistory).filter(WorkoutHistory.user_id == user.id).delete()
    db.delete(user)
    db.commit()


def create_history(
    db: Session,
    user_id: int,
    motion_type: str,
    model_name: str,
    angle: float | None,
    count: int | None,
    stage: str | None,
    source: str,
    duration_seconds: float | None = None,
    calories: float | None = None,
    created_at: "datetime | None" = None,
) -> WorkoutHistory:
    record_kwargs = {
        "user_id": user_id,
        "motion_type": motion_type,
        "model_name": model_name,
        "angle": angle,
        "count": count,
        "stage": stage,
        "source": source,
        "duration_seconds": duration_seconds,
        "calories": calories,
    }
    if created_at is not None:
        record_kwargs["created_at"] = created_at
    record = WorkoutHistory(**record_kwargs)
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def list_history(db: Session, user: User, limit: int = 100):
    query = db.query(WorkoutHistory).order_by(WorkoutHistory.created_at.desc())
    if user.role != "admin":
        query = query.filter(WorkoutHistory.user_id == user.id)
    query = query.filter(WorkoutHistory.duration_seconds.isnot(None))
    return query.limit(limit).all()


def get_history(db: Session, history_id: int) -> Optional[WorkoutHistory]:
    return db.query(WorkoutHistory).filter(WorkoutHistory.id == history_id).first()


def update_history(db: Session, record: WorkoutHistory) -> WorkoutHistory:
    db.commit()
    db.refresh(record)
    return record


def delete_history(db: Session, record: WorkoutHistory) -> None:
    db.delete(record)
    db.commit()
