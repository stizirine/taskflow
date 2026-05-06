from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=5000)


class CommentResponse(BaseModel):
    id: UUID
    ticket_id: UUID
    author_id: UUID | None
    body: str
    created_at: datetime
    updated_at: datetime | None

    model_config = {
        "from_attributes": True,
    }

