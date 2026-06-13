from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.core.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False},
    pool_pre_ping=True,
    echo=settings.DEBUG,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Import all models then create tables."""
    # These imports register the models with Base.metadata
    import app.models.user      # noqa: F401
    import app.models.mood      # noqa: F401
    import app.models.journal   # noqa: F401
    import app.models.goal      # noqa: F401
    import app.models.chat      # noqa: F401
    import app.models.wellness  # noqa: F401
    Base.metadata.create_all(bind=engine)
