from uuid import UUID

from pydantic import BaseModel, Field


class TeamCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: str | None = None


class TeamResponse(BaseModel):
    id: UUID
    name: str
    description: str | None
    org_id: UUID | None
    members_count: int

    class Config:
        from_attributes = True


class TeamMemberCreate(BaseModel):
    user_id: UUID


class TeamMemberResponse(BaseModel):
    id: UUID
    user_id: UUID
    email: str
    first_name: str
    last_name: str

    class Config:
        from_attributes = True

