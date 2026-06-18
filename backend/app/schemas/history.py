from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class HistoryResponse(BaseModel):
    id: str
    request_type: str
    input_text: str
    output_text: str
    extra_payload: str | None = None
    contact_id: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)