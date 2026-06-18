from __future__ import annotations

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.db.models import History


class HistoryService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create_entry(
        self,
        *,
        user_id: str,
        request_type: str,
        input_text: str,
        output_text: str,
        contact_id: str | None = None,
        extra_payload: str | None = None,
    ) -> History:
        entry = History(
            user_id=user_id,
            request_type=request_type,
            input_text=input_text,
            output_text=output_text,
            contact_id=contact_id,
            extra_payload=extra_payload,
        )
        self.db.add(entry)
        self.db.commit()
        self.db.refresh(entry)
        return entry

    def list_history(self, user_id: str, query: str | None = None) -> list[History]:
        statement = select(History).where(History.user_id == user_id)
        if query:
            like_query = f"%{query.strip()}%"
            statement = statement.where(
                or_(
                    History.request_type.ilike(like_query),
                    History.input_text.ilike(like_query),
                    History.output_text.ilike(like_query),
                    History.extra_payload.ilike(like_query),
                )
            )
        statement = statement.order_by(History.created_at.desc())
        return list(self.db.scalars(statement).all())