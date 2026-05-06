from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.schemas.ticket import TicketResponse


class TicketStatusCount(BaseModel):
    status: str
    count: int


class DashboardStats(BaseModel):
    total_tickets: int
    my_tickets_count: int
    tickets_by_status: list[TicketStatusCount]
    active_sprints_count: int
    overdue_tickets_count: int


class MyTicketsResponse(BaseModel):
    items: list[TicketResponse]
    total: int


class RecentActivityItem(BaseModel):
    ticket_id: UUID
    ticket_key: str
    ticket_title: str
    project_id: UUID
    updated_at: datetime


class RecentActivityResponse(BaseModel):
    items: list[RecentActivityItem]
