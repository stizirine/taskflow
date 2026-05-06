from fastapi import APIRouter, Depends, status

from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.lead import Lead
from app.schemas.lead import LeadCreate, LeadResponse

router = APIRouter(prefix="/leads", tags=["leads"])


@router.post("", response_model=LeadResponse, status_code=status.HTTP_201_CREATED)
async def create_lead(
    data: LeadCreate,
    db: AsyncSession = Depends(get_db),
):
    lead = Lead(
        full_name=data.full_name,
        company=data.company or None,
        email=data.email,
        message=data.message or None,
    )
    db.add(lead)
    await db.flush()
    await db.refresh(lead)
    return lead
