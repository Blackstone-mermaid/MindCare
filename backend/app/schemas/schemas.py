from __future__ import annotations
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


# ─── Auth ──────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: "UserOut"


# ─── User ──────────────────────────────────────────────────────────────────────

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None


class PreferencesUpdate(BaseModel):
    age_range: Optional[str] = None
    primary_goal: Optional[str] = None
    stress_level: Optional[int] = Field(None, ge=1, le=5)
    coping_methods: Optional[List[str]] = None
    wellness_goals: Optional[List[str]] = None
    ai_tone: Optional[str] = None
    checkin_frequency: Optional[str] = None
    notif_checkin: Optional[bool] = None
    notif_goals: Optional[bool] = None
    notif_insights: Optional[bool] = None
    notif_motivation: Optional[bool] = None


class PreferencesOut(BaseModel):
    age_range: Optional[str] = None
    primary_goal: Optional[str] = None
    stress_level: Optional[int] = None
    coping_methods: List[str] = []
    wellness_goals: List[str] = []
    ai_tone: str = "warm"
    checkin_frequency: str = "daily"
    notif_checkin: bool = True
    notif_goals: bool = True
    notif_insights: bool = True
    notif_motivation: bool = False

    model_config = {"from_attributes": True}


# ─── Mood ──────────────────────────────────────────────────────────────────────

class MoodCreate(BaseModel):
    mood_level: int = Field(..., ge=1, le=5)
    mood_label: str
    note: Optional[str] = None


class MoodOut(BaseModel):
    id: int
    mood_level: int
    mood_label: str
    note: Optional[str] = None
    emotions: List[str] = []
    created_at: datetime

    model_config = {"from_attributes": True}


class MoodWeekData(BaseModel):
    day: str
    mood: float
    date: str


class MoodStatsOut(BaseModel):
    avg_this_week: float
    best_day: str
    most_common_emotion: str
    weekly_data: List[MoodWeekData]
    monthly_data: List[dict]
    emotion_distribution: List[dict]
    calendar_data: List[dict]


# ─── Journal ───────────────────────────────────────────────────────────────────

class JournalCreate(BaseModel):
    title: Optional[str] = "Untitled"
    content: str = Field(..., min_length=1)
    mood_level: Optional[int] = Field(None, ge=1, le=5)
    mood_label: Optional[str] = None
    tags: List[str] = []


class JournalOut(BaseModel):
    id: int
    title: str
    content: str
    mood_level: Optional[int] = None
    mood_label: Optional[str] = None
    tags: List[str] = []
    detected_emotions: List[str] = []
    ai_insight: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Goals ─────────────────────────────────────────────────────────────────────

class GoalCreate(BaseModel):
    label: str = Field(..., min_length=1, max_length=200)
    icon_name: str = "Target"
    color: str = "#638ECB"
    frequency: str = "daily"


class GoalOut(BaseModel):
    id: int
    label: str
    icon_name: str
    color: str
    frequency: str
    streak: int
    best_streak: int
    completion_rate: float
    completed_today: bool
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class GoalSummaryOut(BaseModel):
    completed_today: int
    total_goals: int
    total_streak: int
    best_streak: int
    goals: List[GoalOut]


# ─── Chat ──────────────────────────────────────────────────────────────────────

class ChatMessageIn(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)
    session_id: Optional[int] = None


class ChatMessageOut(BaseModel):
    id: int
    role: str
    content: str
    detected_emotion: Optional[str] = None
    crisis_detected: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatResponseOut(BaseModel):
    session_id: int
    user_message: ChatMessageOut
    assistant_message: ChatMessageOut
    crisis_detected: bool
    crisis_resources: Optional[dict] = None


class ChatSessionOut(BaseModel):
    id: int
    title: str
    created_at: datetime
    message_count: int = 0

    model_config = {"from_attributes": True}


# ─── Dashboard ─────────────────────────────────────────────────────────────────

class DashboardOut(BaseModel):
    user_name: str
    wellness_score: float
    wellness_delta: float
    checkin_streak: int
    total_checkins: int
    today_mood: Optional[MoodOut] = None
    weekly_mood_data: List[MoodWeekData]
    insights: List[str]


# ─── Wellness ──────────────────────────────────────────────────────────────────

class WellnessScoreOut(BaseModel):
    score: float
    mood_component: float
    journal_component: float
    goal_component: float
    streak_component: float
    computed_at: datetime

    model_config = {"from_attributes": True}


# ─── Notifications ─────────────────────────────────────────────────────────────

class NotificationOut(BaseModel):
    id: int
    type: str
    title: str
    message: str
    read: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Insights ──────────────────────────────────────────────────────────────────

class InsightsOut(BaseModel):
    insights: List[str]
    generated_at: datetime
