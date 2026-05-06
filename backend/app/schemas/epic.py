from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, Field


class EpicCreate(BaseModel):
  name: str = Field(min_length=1, max_length=255)
  description: str | None = None
  color: str | None = Field(default=None, max_length=16)
  start_date: date | None = None
  end_date: date | None = None


class EpicUpdate(BaseModel):
  name: str | None = Field(default=None, min_length=1, max_length=255)
  description: str | None = None
  color: str | None = Field(default=None, max_length=16)
  start_date: date | None = None
  end_date: date | None = None
  order: int | None = None


class EpicResponse(BaseModel):
  id: UUID
  project_id: UUID
  name: str
  description: str | None
  color: str | None
  start_date: date | None
  end_date: date | None
  order: int
  created_at: datetime
  updated_at: datetime | None
  progress_percent: float

  model_config = {
      "from_attributes": True,
  }

