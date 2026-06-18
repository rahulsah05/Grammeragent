from __future__ import annotations

from app.db.init_db import init_db
from app.db.session import SessionLocal
from app.services.auth_service import AuthService
from app.services.contact_service import ContactService
from app.schemas.ai import ToneChoice
from app.schemas.contact import ContactCreate


def seed() -> None:
    init_db()
    db = SessionLocal()
    try:
        auth = AuthService(db)
        user = auth.get_user_by_email("demo@example.com")
        if not user:
            user = auth.create_user("demo@example.com", "DemoPass123!", "Demo User")

        contacts = ContactService(db)
        if not contacts.find_by_name(user.id, "Avery Chen"):
            contacts.create_contact(
                user.id,
                ContactCreate(
                    name="Avery Chen",
                    preferred_tone=ToneChoice.professional,
                    notes="Prefers concise, direct communication.",
                ),
            )
    finally:
        db.close()


if __name__ == "__main__":
    seed()