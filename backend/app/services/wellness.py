from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from app.models.mood import MoodEntry
from app.models.journal import JournalEntry
from app.models.goal import Goal
from app.models.wellness import WellnessScore


def _streak(moods: list) -> int:
    if not moods:
        return 0
    streak = 1
    prev = moods[0].created_at.date()
    for m in moods[1:]:
        cur = m.created_at.date()
        diff = (prev - cur).days
        if diff == 1:
            streak += 1
            prev = cur
        elif diff == 0:
            continue
        else:
            break
    return streak


def compute_wellness_score(user_id: int, db: Session) -> WellnessScore:
    now = datetime.now(timezone.utc)
    week_ago = now - timedelta(days=7)

    # Mood component (35%)
    moods = db.query(MoodEntry).filter(
        MoodEntry.user_id == user_id, MoodEntry.created_at >= week_ago
    ).all()
    mood_component = ((sum(m.mood_level for m in moods) / len(moods)) / 5.0 * 100) if moods else 50.0

    # Journal component (25%)
    j_count = db.query(JournalEntry).filter(
        JournalEntry.user_id == user_id, JournalEntry.created_at >= week_ago
    ).count()
    journal_component = min(j_count / 7.0 * 100, 100)

    # Goal component (25%)
    goals = db.query(Goal).filter(Goal.user_id == user_id, Goal.is_active == True).all()
    goal_component = (sum(g.completion_rate for g in goals) / len(goals)) if goals else 50.0

    # Streak component (15%)
    all_moods = db.query(MoodEntry).filter(MoodEntry.user_id == user_id).order_by(MoodEntry.created_at.desc()).all()
    streak_component = min(_streak(all_moods) / 30.0 * 100, 100)

    score = round(min(max(
        mood_component * 0.35 + journal_component * 0.25 +
        goal_component * 0.25 + streak_component * 0.15
    , 0), 100), 1)

    ws = WellnessScore(
        user_id=user_id,
        score=score,
        mood_component=round(mood_component, 1),
        journal_component=round(journal_component, 1),
        goal_component=round(goal_component, 1),
        streak_component=round(streak_component, 1),
    )
    db.add(ws)
    db.commit()
    db.refresh(ws)
    return ws


def get_wellness_delta(user_id: int, db: Session) -> float:
    scores = db.query(WellnessScore).filter(WellnessScore.user_id == user_id).order_by(
        WellnessScore.computed_at.desc()
    ).limit(2).all()
    if len(scores) < 2:
        return 0.0
    return round(scores[0].score - scores[1].score, 1)
