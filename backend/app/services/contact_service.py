from __future__ import annotations

from sqlalchemy import and_, select
from sqlalchemy.orm import Session

from app.db.models import Contact
from app.schemas.contact import ContactCreate, ContactUpdate


class ContactService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list_contacts(self, user_id: str) -> list[Contact]:
        statement = select(Contact).where(Contact.user_id == user_id).order_by(Contact.created_at.desc())
        return list(self.db.scalars(statement).all())

    def get_contact(self, user_id: str, contact_id: str) -> Contact | None:
        statement = select(Contact).where(and_(Contact.user_id == user_id, Contact.id == contact_id))
        return self.db.scalar(statement)

    def find_by_name(self, user_id: str, name: str) -> Contact | None:
        statement = select(Contact).where(and_(Contact.user_id == user_id, Contact.name.ilike(name.strip())))
        contact = self.db.scalar(statement)
        if contact:
            return contact
        statement = select(Contact).where(and_(Contact.user_id == user_id, Contact.name.ilike(f"%{name.strip()}%")))
        return self.db.scalar(statement)

    def create_contact(self, user_id: str, payload: ContactCreate) -> Contact:
        contact = Contact(user_id=user_id, name=payload.name, preferred_tone=payload.preferred_tone.value, notes=payload.notes)
        self.db.add(contact)
        self.db.commit()
        self.db.refresh(contact)
        return contact

    def update_contact(self, contact: Contact, payload: ContactUpdate) -> Contact:
        contact.name = payload.name
        contact.preferred_tone = payload.preferred_tone.value
        contact.notes = payload.notes
        self.db.commit()
        self.db.refresh(contact)
        return contact

    def delete_contact(self, contact: Contact) -> None:
        self.db.delete(contact)
        self.db.commit()