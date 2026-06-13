from datetime import datetime, timezone, timedelta
from collections import defaultdict
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.mood import MoodEntry
from app.models.wellness import WellnessScore, Notification
from app.models.user import User
from app.schemas.schemas import DashboardOut, WellnessScoreOut, InsightsOut, NotificationOut, MoodOut, MoodWeekData
from app.core.deps import get_current_user
from app.services.wellness import compute_wellness_score, get_wellness_delta
from app.services.insights import generate_insights

router = APIRouter(tags=["Dashboard"])


def _streak(moods: list) -> int:
    if not moods:
        return 0
    streak = 1
    prev = moods[0].created_at.date()
    for m in moods[1:]:
        cur = m.created_at.date()
        if (prev - cur).days == 1:
            streak += 1
            prev = cur
        elif cur == prev:
            continue
        else:
            break
    return streak


@router.get("/dashboard", response_model=DashboardOut)
def dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    today_mood = db.query(MoodEntry).filter(
        MoodEntry.user_id == current_user.id, MoodEntry.created_at >= today_start
    ).order_by(MoodEntry.created_at.desc()).first()

    weekly = db.query(MoodEntry).filter(
        MoodEntry.user_id == current_user.id, MoodEntry.created_at >= now - timedelta(days=7)
    ).order_by(MoodEntry.created_at).all()

    day_buckets: dict = defaultdict(list)
    for m in weekly:
        day_buckets[m.created_at.strftime("%a")].append(m.mood_level)
    day_order = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    weekly_mood_data = [
        MoodWeekData(day=d, mood=round(sum(day_buckets[d]) / len(day_buckets[d]), 2) if day_buckets[d] else 0, date=d)
        for d in day_order
    ]

    ws = compute_wellness_score(current_user.id, db)
    delta = get_wellness_delta(current_user.id, db)

    all_moods = db.query(MoodEntry).filter(MoodEntry.user_id == current_user.id).order_by(MoodEntry.created_at.desc()).all()

    return DashboardOut(
        user_name=current_user.name,
        wellness_score=ws.score,
        wellness_delta=delta,
        checkin_streak=_streak(all_moods),
        total_checkins=len(all_moods),
        today_mood=MoodOut.model_validate(today_mood) if today_mood else None,
        weekly_mood_data=weekly_mood_data,
        insights=generate_insights(current_user.id, db),
    )


@router.get("/wellness/score", response_model=WellnessScoreOut)
def wellness_score(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return compute_wellness_score(current_user.id, db)


@router.get("/insights", response_model=InsightsOut)
def insights(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return InsightsOut(insights=generate_insights(current_user.id, db), generated_at=datetime.now(timezone.utc))


@router.get("/notifications", response_model=list[NotificationOut])
def list_notifications(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Notification).filter(Notification.user_id == current_user.id).order_by(
        Notification.created_at.desc()).limit(30).all()


@router.patch("/notifications/{notif_id}/read", response_model=NotificationOut)
def mark_read(notif_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    n = db.query(Notification).filter(Notification.id == notif_id, Notification.user_id == current_user.id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    n.read = True
    db.commit()
    db.refresh(n)
    return n


@router.patch("/notifications/read-all")
def mark_all_read(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.query(Notification).filter(Notification.user_id == current_user.id, Notification.read == False).update({"read": True})
    db.commit()
    return {"message": "All notifications marked as read"}


@router.delete("/notifications/{notif_id}", status_code=204)
def delete_notification(notif_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    n = db.query(Notification).filter(Notification.id == notif_id, Notification.user_id == current_user.id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    db.delete(n)
    db.commit()
