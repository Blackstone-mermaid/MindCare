from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from app.models.mood import MoodEntry
from app.models.journal import JournalEntry
from app.models.goal import Goal


def generate_insights(user_id: int, db: Session) -> list:
    now = datetime.now(timezone.utc)
    week_ago = now - timedelta(days=7)
    two_weeks_ago = now - timedelta(days=14)

    insights = []

    # Mood trend
    this_week = db.query(MoodEntry).filter(MoodEntry.user_id == user_id, MoodEntry.created_at >= week_ago).all()
    last_week = db.query(MoodEntry).filter(
        MoodEntry.user_id == user_id, MoodEntry.created_at >= two_weeks_ago, MoodEntry.created_at < week_ago
    ).all()
    if this_week and last_week:
        this_avg = sum(m.mood_level for m in this_week) / len(this_week)
        last_avg = sum(m.mood_level for m in last_week) / len(last_week)
        delta = round((this_avg - last_avg) / last_avg * 100)
        if delta >= 5:
            insights.append(f"Mood improved {abs(delta)}% compared to last week")
        elif delta <= -5:
            insights.append(f"Mood dipped {abs(delta)}% this week — consider a self-care check-in")

    # Journal consistency
    j_count = db.query(JournalEntry).filter(
        JournalEntry.user_id == user_id, JournalEntry.created_at >= week_ago
    ).count()
    if j_count >= 5:
        insights.append(f"Strong journaling consistency — {j_count} entries this week")
    elif j_count == 0:
        insights.append("No journal entries this week — writing can help clarify emotions")

    # Goal completion
    goals = db.query(Goal).filter(Goal.user_id == user_id, Goal.is_active == True).all()
    if goals:
        done = [g for g in goals if g.completed_today]
        if len(done) == len(goals):
            insights.append("All goals completed today — excellent commitment")
        elif done:
            insights.append(f"{len(done)} of {len(goals)} goals completed today")
        streaky = [g for g in goals if g.streak >= 7]
        if streaky:
            insights.append(f"{streaky[0].label}: {streaky[0].streak}-day streak")

    # Mood variance
    if len(this_week) >= 5:
        levels = [m.mood_level for m in this_week]
        avg = sum(levels) / len(levels)
        variance = sum((l - avg) ** 2 for l in levels) / len(levels)
        if variance < 0.5:
            insights.append("Mood has been stable this week — no major fluctuations")

    if not insights:
        insights = [
            "Keep checking in daily — patterns emerge after a week",
            "Journaling even 3 sentences improves emotional clarity",
            "Small consistent daily actions compound over time",
        ]

    return insights[:4]
