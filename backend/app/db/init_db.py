from __future__ import annotations

from app.db.base import Base
from app.db.models import Contact, History, User  # noqa: F401
from app.db.session import engine


def init_db() -> None:
    Base.metadata.create_all(bind=engine)