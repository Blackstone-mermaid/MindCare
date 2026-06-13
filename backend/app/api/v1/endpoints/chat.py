from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.chat import ChatSession, ChatMessage
from app.models.user import User
from app.schemas.schemas import ChatMessageIn, ChatResponseOut, ChatMessageOut, ChatSessionOut
from app.core.deps import get_current_user
from app.ai.engine import detect_emotion, detect_crisis, retrieve_cbt, generate_response, CRISIS_RESOURCES
from app.core.config import settings

router = APIRouter(prefix="/chat", tags=["Chat"])


@router.post("/message", response_model=ChatResponseOut, status_code=201)
def send_message(payload: ChatMessageIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Get or create session
    if payload.session_id:
        session = db.query(ChatSession).filter(
            ChatSession.id == payload.session_id, ChatSession.user_id == current_user.id
        ).first()
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
    else:
        session = ChatSession(user_id=current_user.id)
        db.add(session)
        db.flush()

    is_crisis = detect_crisis(payload.content)
    emotion = detect_emotion(payload.content)
    cbt_chunks = retrieve_cbt(payload.content, k=2)

    # Recent history for context
    history = db.query(ChatMessage).filter(ChatMessage.session_id == session.id).order_by(
        ChatMessage.created_at.desc()
    ).limit(settings.CHAT_CONTEXT_MESSAGES).all()
    history_dicts = [{"role": m.role, "content": m.content} for m in reversed(history)]

    ai_content = generate_response(
        user_message=payload.content, emotion=emotion,
        cbt_chunks=cbt_chunks, conversation_history=history_dicts, is_crisis=is_crisis,
    )

    user_msg = ChatMessage(session_id=session.id, role="user", content=payload.content,
                           detected_emotion=emotion, crisis_detected=is_crisis)
    db.add(user_msg)

    ai_msg = ChatMessage(session_id=session.id, role="assistant", content=ai_content,
                         crisis_detected=False,
                         retrieved_cbt=cbt_chunks[0]["title"] if cbt_chunks else None)
    db.add(ai_msg)

    if session.title == "New Session":
        session.title = payload.content[:60] + ("..." if len(payload.content) > 60 else "")

    db.commit()
    db.refresh(user_msg)
    db.refresh(ai_msg)

    return ChatResponseOut(
        session_id=session.id,
        user_message=ChatMessageOut.model_validate(user_msg),
        assistant_message=ChatMessageOut.model_validate(ai_msg),
        crisis_detected=is_crisis,
        crisis_resources=CRISIS_RESOURCES if is_crisis else None,
    )


@router.get("/sessions", response_model=list[ChatSessionOut])
def list_sessions(limit: int = Query(20, le=50), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    sessions = db.query(ChatSession).filter(ChatSession.user_id == current_user.id).order_by(
        ChatSession.updated_at.desc()).limit(limit).all()
    result = []
    for s in sessions:
        out = ChatSessionOut.model_validate(s)
        out.message_count = db.query(ChatMessage).filter(ChatMessage.session_id == s.id).count()
        result.append(out)
    return result


@router.get("/sessions/{session_id}/messages", response_model=list[ChatMessageOut])
def get_messages(session_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    session = db.query(ChatSession).filter(ChatSession.id == session_id, ChatSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session.messages


@router.delete("/sessions/{session_id}", status_code=204)
def delete_session(session_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    session = db.query(ChatSession).filter(ChatSession.id == session_id, ChatSession.user_id == current_user.id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(session)
    db.commit()
