from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.models import User
from app.db.session import get_db
from app.schemas.ai import EmailDraftRequest, EmailDraftResponse, GrammarRequest, RewriteRequest, TextResponse
from app.services.ai_service import AIService, ContactContext
from app.services.contact_service import ContactService
from app.services.history_service import HistoryService

router = APIRouter(prefix="/ai", tags=["ai"])


def get_ai_service() -> AIService:
    return AIService(get_settings())


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/grammar", response_model=TextResponse)
def grammar_check(
    payload: GrammarRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TextResponse:
    try:
        corrected = get_ai_service().correct_grammar(payload.text)
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc

    HistoryService(db).create_entry(
        user_id=current_user.id,
        request_type="grammar",
        input_text=payload.text,
        output_text=corrected,
    )
    return TextResponse(text=corrected)


@router.post("/rewrite", response_model=TextResponse)
def rewrite_text(
    payload: RewriteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TextResponse:
    try:
        rewritten = get_ai_service().rewrite_text(payload.text, payload.tone)
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc

    HistoryService(db).create_entry(
        user_id=current_user.id,
        request_type=f"rewrite:{payload.tone.value}",
        input_text=payload.text,
        output_text=rewritten,
    )
    return TextResponse(text=rewritten)


@router.post("/email", response_model=EmailDraftResponse)
def draft_email(
    payload: EmailDraftRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> EmailDraftResponse:
    contact = ContactService(db).find_by_name(current_user.id, payload.recipient_name)
    contact_context = None
    if contact:
        contact_context = ContactContext(name=contact.name, preferred_tone=contact.preferred_tone, notes=contact.notes)

    try:
        subject, body = get_ai_service().draft_email(
            recipient_name=payload.recipient_name,
            context=payload.context,
            purpose=payload.purpose,
            tone=payload.tone,
            contact=contact_context,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="The AI response was not valid JSON.") from exc

    output_text = f"Subject: {subject}\n\n{body}"
    HistoryService(db).create_entry(
        user_id=current_user.id,
        request_type=f"email:{payload.tone.value}",
        input_text=f"Recipient: {payload.recipient_name}\nPurpose: {payload.purpose}\nContext: {payload.context}",
        output_text=output_text,
        contact_id=contact.id if contact else None,
        extra_payload=json.dumps({"subject": subject, "body": body, "applied_tone": payload.tone.value}),
    )
    return EmailDraftResponse(
        subject=subject,
        body=body,
        applied_tone=payload.tone,
        contact_name=contact.name if contact else None,
        contact_notes=contact.notes if contact else None,
    )