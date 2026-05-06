from uuid import UUID

from pydantic import BaseModel, Field


class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    key: str = Field(..., min_length=1, max_length=20, pattern=r"^[A-Za-z0-9]+$")
    description: str | None = None
    team_id: UUID | None = None


class ProjectUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    is_archived: bool | None = None
    team_id: UUID | None = None


class ProjectResponse(BaseModel):
    id: UUID
    name: str
    key: str
    description: str | None
    is_archived: bool
    org_id: UUID | None = None
    team_id: UUID | None = None

    class Config:
        from_attributes = True

