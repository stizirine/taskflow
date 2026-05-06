from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.dashboard import DashboardStats, MyTicketsResponse, RecentActivityResponse
from app.schemas.ticket import TicketResponse
from app.services.dashboard_service import get_dashboard_stats, list_my_tickets, list_recent_activity
from app.services.ticket_service import ticket_to_response


router = APIRouter(tags=["dashboard"])


@router.get("/dashboard/stats", response_model=DashboardStats)
async def get_stats_endpoint(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DashboardStats:
    return await get_dashboard_stats(db, current_user.id)


@router.get("/me/tickets", response_model=MyTicketsResponse)
async def get_my_tickets_endpoint(
    limit: int = 10,
    include_done: bool = False,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> MyTicketsResponse:
    tickets = await list_my_tickets(
        db,
        current_user.id,
        limit=min(limit, 50),
        include_done=include_done,
    )
    return MyTicketsResponse(
        items=[ticket_to_response(t) for t in tickets],
        total=len(tickets),
    )


@router.get("/dashboard/activity", response_model=RecentActivityResponse)
async def get_recent_activity_endpoint(
    limit: int = 10,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> RecentActivityResponse:
    items = await list_recent_activity(db, current_user.id, limit=min(limit, 20))
    return RecentActivityResponse(items=items)
