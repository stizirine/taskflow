from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


class LeadCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=200)
    company: str | None = Field(None, max_length=200)
    email: EmailStr
    message: str | None = Field(None, max_length=1000)


class LeadResponse(BaseModel):
    id: UUID

    class Config:
        from_attributes = True
