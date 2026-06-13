from datetime import datetime, timezone, timedelta
from collections import defaultdict
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.mood import MoodEntry
from app.models.user import User
from app.schemas.schemas import MoodCreate, MoodOut, MoodStatsOut, MoodWeekData
from app.core.deps import get_current_user
from app.ai.engine import detect_emotion

router = APIRouter(prefix="/mood", tags=["Mood"])

_LABELS = {1: "struggling", 2: "low", 3: "okay", 4: "good", 5: "great"}


@router.post("", response_model=MoodOut, status_code=201)
def log_mood(payload: MoodCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    emotions = [detect_emotion(payload.note)] if payload.note else []
    entry = MoodEntry(
        user_id=current_user.id,
        mood_level=payload.mood_level,
        mood_label=payload.mood_label or _LABELS.get(payload.mood_level, "okay"),
        note=payload.note,
        emotions=emotions,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get("", response_model=list[MoodOut])
def list_moods(limit: int = Query(30, le=100), offset: int = 0,
               db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(MoodEntry).filter(MoodEntry.user_id == current_user.id).order_by(
        MoodEntry.created_at.desc()).offset(offset).limit(limit).all()


@router.get("/today", response_model=MoodOut | None)
def today_mood(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    return db.query(MoodEntry).filter(
        MoodEntry.user_id == current_user.id, MoodEntry.created_at >= today
    ).order_by(MoodEntry.created_at.desc()).first()


@router.get("/stats", response_model=MoodStatsOut)
def mood_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    now = datetime.now(timezone.utc)

    weekly = db.query(MoodEntry).filter(
        MoodEntry.user_id == current_user.id, MoodEntry.created_at >= now - timedelta(days=7)
    ).order_by(MoodEntry.created_at).all()

    monthly = db.query(MoodEntry).filter(
        MoodEntry.user_id == current_user.id, MoodEntry.created_at >= now - timedelta(days=30)
    ).order_by(MoodEntry.created_at).all()

    # Weekly by day
    day_buckets: dict = defaultdict(list)
    for m in weekly:
        day_buckets[m.created_at.strftime("%a")].append(m.mood_level)
    day_order = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    weekly_data = [
        MoodWeekData(day=d, mood=round(sum(day_buckets[d]) / len(day_buckets[d]), 2) if day_buckets[d] else 0, date=d)
        for d in day_order
    ]

    # Monthly by week
    week_buckets: dict = defaultdict(list)
    for m in monthly:
        days_ago = (now.date() - m.created_at.date()).days
        wn = min(days_ago // 7, 3)
        week_buckets[f"W{4 - wn}"].append(m.mood_level)
    monthly_data = [
        {"week": w, "mood": round(sum(week_buckets[w]) / len(week_buckets[w]), 2)}
        for w in ["W1", "W2", "W3", "W4"] if week_buckets[w]
    ]

    # Emotion distribution
    emotion_counts: dict = defaultdict(int)
    for m in monthly:
        for e in (m.emotions or []):
            emotion_counts[e] += 1
    total = sum(emotion_counts.values()) or 1
    emotion_distribution = [
        {"name": e.capitalize(), "value": round(c / total * 100)}
        for e, c in sorted(emotion_counts.items(), key=lambda x: -x[1])[:5]
    ] or [{"name": "Calm", "value": 100}]

    # Calendar
    calendar_data = [{"day": m.created_at.day, "mood": m.mood_level, "date": m.created_at.date().isoformat()} for m in monthly]

    avg_week = round(sum(m.mood_level for m in weekly) / len(weekly), 1) if weekly else 0.0
    best_day = max(day_buckets, key=lambda d: sum(day_buckets[d]) / len(day_buckets[d])) if day_buckets else "N/A"
    all_em = [e for m in monthly for e in (m.emotions or [])]
    most_common = max(set(all_em), key=all_em.count) if all_em else "calm"

    return MoodStatsOut(
        avg_this_week=avg_week, best_day=best_day, most_common_emotion=most_common,
        weekly_data=weekly_data, monthly_data=monthly_data,
        emotion_distribution=emotion_distribution, calendar_data=calendar_data,
    )
