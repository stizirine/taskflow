from datetime import datetime, date
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.ticket import TicketPriority, TicketStatus, TicketType


class TicketQuickCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)


class TicketCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str | None = None
    type: TicketType = TicketType.TASK
    priority: TicketPriority = TicketPriority.MEDIUM
    assignee_id: UUID | None = None
    reporter_id: UUID | None = None
    story_points: int | None = None
    epic_id: UUID | None = None
    parent_ticket_id: UUID | None = None
    due_date: date | None = None


class TicketUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    type: TicketType | None = None
    status: TicketStatus | None = None
    priority: TicketPriority | None = None
    assignee_id: UUID | None = None
    story_points: int | None = None
    epic_id: UUID | None = None
    parent_ticket_id: UUID | None = None
    due_date: date | None = None
    sprint_id: UUID | None = None
    position: int | None = None


class TicketResponse(BaseModel):
    id: UUID
    project_id: UUID
    sprint_id: UUID | None
    key: str
    title: str
    description: str | None
    type: TicketType
    status: TicketStatus
    priority: TicketPriority
    story_points: int | None
    assignee_id: UUID | None
    reporter_id: UUID | None
    epic_id: UUID | None
    parent_ticket_id: UUID | None
    due_date: datetime | None
    position: int
    created_at: datetime | None
    updated_at: datetime | None

    class Config:
        from_attributes = True

