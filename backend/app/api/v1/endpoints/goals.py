from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.goal import Goal
from app.models.user import User
from app.schemas.schemas import GoalCreate, GoalOut, GoalSummaryOut
from app.core.deps import get_current_user

router = APIRouter(prefix="/goals", tags=["Goals"])


@router.get("", response_model=GoalSummaryOut)
def list_goals(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    goals = db.query(Goal).filter(Goal.user_id == current_user.id, Goal.is_active == True).order_by(Goal.created_at.asc()).all()
    return GoalSummaryOut(
        completed_today=sum(1 for g in goals if g.completed_today),
        total_goals=len(goals),
        total_streak=sum(g.streak for g in goals),
        best_streak=max((g.best_streak for g in goals), default=0),
        goals=[GoalOut.model_validate(g) for g in goals],
    )


@router.post("", response_model=GoalOut, status_code=201)
def create_goal(payload: GoalCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    goal = Goal(user_id=current_user.id, label=payload.label, icon_name=payload.icon_name,
                color=payload.color, frequency=payload.frequency)
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal


@router.post("/{goal_id}/complete", response_model=GoalOut)
def toggle_complete(goal_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.completed_today:
        goal.completed_today = False
        goal.streak = max(0, goal.streak - 1)
        goal.total_completions = max(0, goal.total_completions - 1)
    else:
        goal.completed_today = True
        goal.streak += 1
        goal.best_streak = max(goal.best_streak, goal.streak)
        goal.last_completed = datetime.now(timezone.utc)
        goal.total_completions += 1
        goal.total_days += 1
    if goal.total_days > 0:
        goal.completion_rate = round(goal.total_completions / goal.total_days * 100, 1)
    db.commit()
    db.refresh(goal)
    return goal


@router.delete("/{goal_id}", status_code=204)
def delete_goal(goal_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    goal.is_active = False
    db.commit()
