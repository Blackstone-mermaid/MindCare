from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.journal import JournalEntry
from app.models.user import User
from app.schemas.schemas import JournalCreate, JournalOut
from app.core.deps import get_current_user
from app.ai.engine import detect_emotion

router = APIRouter(prefix="/journal", tags=["Journal"])

_INSIGHTS = {
    "sadness":  "Your entry reflects difficult feelings. Writing about sadness is a brave first step toward processing it.",
    "anxiety":  "There is a thread of anxiety in this entry. Noticing your triggers in writing helps you respond rather than react.",
    "anger":    "Your entry shows frustration. Journaling is a healthy outlet — consider what need is not being met.",
    "joy":      "This entry radiates positivity. Capturing good moments helps your brain build resilience over time.",
    "fear":     "Fear often points to something we care about deeply. What does this fear tell you about your values?",
    "neutral":  "A thoughtful entry. Regular reflection, even on ordinary days, builds self-awareness over time.",
}


@router.post("", response_model=JournalOut, status_code=201)
def create_entry(payload: JournalCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    emotion = detect_emotion(payload.content)
    entry = JournalEntry(
        user_id=current_user.id,
        title=payload.title or "Untitled",
        content=payload.content,
        mood_level=payload.mood_level,
        mood_label=payload.mood_label,
        tags=payload.tags,
        detected_emotions=[emotion],
        ai_insight=_INSIGHTS.get(emotion, _INSIGHTS["neutral"]),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get("", response_model=list[JournalOut])
def list_entries(limit: int = Query(20, le=50), offset: int = 0, search: str = Query(None),
                 db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    q = db.query(JournalEntry).filter(JournalEntry.user_id == current_user.id)
    if search:
        q = q.filter((JournalEntry.title.ilike(f"%{search}%")) | (JournalEntry.content.ilike(f"%{search}%")))
    return q.order_by(JournalEntry.created_at.desc()).offset(offset).limit(limit).all()


@router.get("/{entry_id}", response_model=JournalOut)
def get_entry(entry_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    entry = db.query(JournalEntry).filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    return entry


@router.delete("/{entry_id}", status_code=204)
def delete_entry(entry_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    entry = db.query(JournalEntry).filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    db.delete(entry)
    db.commit()
