from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, ConfigDict, Field


class ToneChoice(str, Enum):
    formal = "formal"
    professional = "professional"
    casual = "casual"
    friendly = "friendly"
    concise = "concise"


class GrammarRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    text: str = Field(min_length=1)


class RewriteRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    text: str = Field(min_length=1)
    tone: ToneChoice


class EmailDraftRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    recipient_name: str = Field(min_length=1, max_length=255)
    context: str = Field(min_length=1)
    purpose: str = Field(min_length=1)
    tone: ToneChoice = ToneChoice.professional


class EmailDraftResponse(BaseModel):
    subject: str
    body: str
    applied_tone: ToneChoice
    contact_name: str | None = None
    contact_notes: str | None = None


class TextResponse(BaseModel):
    text: str