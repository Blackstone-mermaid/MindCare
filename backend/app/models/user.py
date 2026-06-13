from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import String, Integer, Boolean, DateTime, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base


def _utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)

    preferences: Mapped[Optional["UserPreferences"]] = relationship(
        back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    mood_entries: Mapped[list] = relationship("MoodEntry", back_populates="user", cascade="all, delete-orphan")
    journal_entries: Mapped[list] = relationship("JournalEntry", back_populates="user", cascade="all, delete-orphan")
    goals: Mapped[list] = relationship("Goal", back_populates="user", cascade="all, delete-orphan")
    chat_sessions: Mapped[list] = relationship("ChatSession", back_populates="user", cascade="all, delete-orphan")
    wellness_scores: Mapped[list] = relationship("WellnessScore", back_populates="user", cascade="all, delete-orphan")
    notifications: Mapped[list] = relationship("Notification", back_populates="user", cascade="all, delete-orphan")


class UserPreferences(Base):
    __tablename__ = "user_preferences"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    age_range: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    primary_goal: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    stress_level: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    coping_methods: Mapped[Optional[list]] = mapped_column(JSON, default=list)
    wellness_goals: Mapped[Optional[list]] = mapped_column(JSON, default=list)
    ai_tone: Mapped[str] = mapped_column(String(50), default="warm")
    checkin_frequency: Mapped[str] = mapped_column(String(20), default="daily")
    notif_checkin: Mapped[bool] = mapped_column(Boolean, default=True)
    notif_goals: Mapped[bool] = mapped_column(Boolean, default=True)
    notif_insights: Mapped[bool] = mapped_column(Boolean, default=True)
    notif_motivation: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)

    user: Mapped["User"] = relationship(back_populates="preferences")
