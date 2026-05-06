from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.sprint import SprintStatus


class SprintCreate(BaseModel):
    name: str | None = None
    goal: str | None = None
    start_date: date | None = None
    end_date: date | None = None


class SprintUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    goal: str | None = None
    status: SprintStatus | None = None
    start_date: date | None = None
    end_date: date | None = None


class SprintResponse(BaseModel):
    id: UUID
    project_id: UUID
    name: str
    goal: str | None
    status: SprintStatus
    start_date: date | None
    end_date: date | None
    order: int
    created_at: datetime | None
    updated_at: datetime | None

    class Config:
        from_attributes = True


class BurndownPoint(BaseModel):
    date: date
    remaining_story_points: int


class SprintVelocityPoint(BaseModel):
    sprint_id: UUID
    sprint_name: str
    completed_story_points: int
    total_story_points: int


class CfdPoint(BaseModel):
    date: date
    todo: int
    in_progress: int
    in_review: int
    done: int