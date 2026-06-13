from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, mood, journal, goals, chat, dashboard

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(mood.router)
api_router.include_router(journal.router)
api_router.include_router(goals.router)
api_router.include_router(chat.router)
api_router.include_router(dashboard.router)
