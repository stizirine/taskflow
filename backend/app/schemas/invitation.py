from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field

from app.models.organization import OrgMemberRole


class InvitationCreate(BaseModel):
    email: EmailStr
    role: OrgMemberRole = OrgMemberRole.MANAGER


class InvitationResponse(BaseModel):
    id: UUID
    email: EmailStr
    org_id: UUID
    role: OrgMemberRole
    expires_at: datetime
    accepted_at: datetime | None


class InvitationPublic(BaseModel):
    email: EmailStr
    role: OrgMemberRole
    organization_name: str
    organization_slug: str
    expires_at: datetime


class InvitationAccept(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    password: str = Field(..., min_length=8, max_length=128)

