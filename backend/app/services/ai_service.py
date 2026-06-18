from __future__ import annotations

import json
from dataclasses import dataclass

from openai import OpenAI

from app.core.config import Settings
from app.schemas.ai import ToneChoice


PROMPT_TEMPLATES = {
    "grammar": (
        "You are a meticulous writing assistant. Correct grammar, spelling, punctuation, and clarity "
        "while preserving the original meaning and facts. Never add new information. Return only the corrected text."
    ),
    "rewrite": (
        "You are a rewriting assistant. Rewrite the user's text in the requested tone while preserving meaning, "
        "intent, and all factual details. Never invent facts. Return only the rewritten text."
    ),
    "email": (
        "You are a professional email drafting assistant. Write a clear, concise email using only the provided facts. "
        "Do not invent people, dates, promises, or other details. Return valid JSON with keys subject and body."
    ),
}


@dataclass(slots=True)
class ContactContext:
    name: str
    preferred_tone: str | None = None
    notes: str | None = None


class AIService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.client = OpenAI(api_key=settings.openai_api_key) if settings.openai_api_key else None

    def _require_client(self) -> OpenAI:
        if self.client is None:
            raise RuntimeError("OPENAI_API_KEY is not configured.")
        return self.client

    def correct_grammar(self, text: str) -> str:
        client = self._require_client()
        response = client.chat.completions.create(
            model=self.settings.openai_model,
            messages=[
                {"role": "system", "content": PROMPT_TEMPLATES["grammar"]},
                {"role": "user", "content": text},
            ],
            temperature=0.2,
        )
        return (response.choices[0].message.content or "").strip()

    def rewrite_text(self, text: str, tone: ToneChoice) -> str:
        client = self._require_client()
        tone_instruction = f"Rewrite the message in a {tone.value} tone."
        response = client.chat.completions.create(
            model=self.settings.openai_model,
            messages=[
                {"role": "system", "content": PROMPT_TEMPLATES["rewrite"]},
                {"role": "user", "content": f"{tone_instruction}\n\nText:\n{text}"},
            ],
            temperature=0.4,
        )
        return (response.choices[0].message.content or "").strip()

    def draft_email(
        self,
        *,
        recipient_name: str,
        context: str,
        purpose: str,
        tone: ToneChoice,
        contact: ContactContext | None = None,
    ) -> tuple[str, str]:
        client = self._require_client()
        preference_block = ""
        if contact:
            preference_block = (
                f"Known recipient context:\n- Name: {contact.name}\n"
                f"- Preferred tone: {contact.preferred_tone or 'not specified'}\n"
                f"- Notes: {contact.notes or 'none'}\n"
            )

        messages = [
            {"role": "system", "content": PROMPT_TEMPLATES["email"]},
            {
                "role": "user",
                "content": (
                    f"Recipient: {recipient_name}\n"
                    f"Tone: {tone.value}\n"
                    f"Purpose: {purpose}\n"
                    f"Context: {context}\n"
                    f"{preference_block}\n"
                    "Return JSON only."
                ),
            },
        ]
        response = client.chat.completions.create(
            model=self.settings.openai_model,
            messages=messages,
            temperature=0.4,
            response_format={"type": "json_object"},
        )
        content = (response.choices[0].message.content or "{}").strip()
        parsed = json.loads(content)
        subject = str(parsed.get("subject", "")).strip()
        body = str(parsed.get("body", "")).strip()
        return subject, body