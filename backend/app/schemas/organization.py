from uuid import UUID
from pydantic import BaseModel, Field

from app.models.organization import OrgMemberRole


class OrganizationCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=100, pattern=r"^[a-z0-9-]+$")
    description: str | None = None


class OrganizationUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None


class OrganizationResponse(BaseModel):
    id: UUID
    name: str
    slug: str
    description: str | None
    logo_url: str | None
    owner_id: UUID
    current_role: OrgMemberRole | None = None

    class Config:
        from_attributes = True


class OrgMemberResponse(BaseModel):
    id: UUID
    user_id: UUID
    email: str
    first_name: str
    last_name: str
    role: OrgMemberRole

    class Config:
        from_attributes = True
