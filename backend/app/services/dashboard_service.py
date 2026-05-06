from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.organization import OrganizationMember
from app.models.project import Project
from app.models.sprint import Sprint, SprintStatus
from app.models.ticket import Ticket, TicketStatus
from app.schemas.dashboard import DashboardStats, RecentActivityItem, TicketStatusCount
from app.services.ticket_service import ticket_to_response


async def get_dashboard_stats(
    db: AsyncSession,
    user_id: UUID,
) -> DashboardStats:
    user_org_ids = select(OrganizationMember.org_id).where(
        OrganizationMember.user_id == user_id
    )
    user_project_ids = select(Project.id).where(Project.org_id.in_(user_org_ids))

    total_result = await db.execute(
        select(func.count())
        .select_from(Ticket)
        .where(Ticket.project_id.in_(user_project_ids))
    )
    total_tickets = total_result.scalar_one() or 0

    my_tickets_result = await db.execute(
        select(func.count())
        .select_from(Ticket)
        .where(
            Ticket.project_id.in_(user_project_ids),
            Ticket.assignee_id == user_id,
            Ticket.status != TicketStatus.DONE,
        )
    )
    my_tickets_count = my_tickets_result.scalar_one() or 0

    status_result = await db.execute(
        select(Ticket.status, func.count())
        .where(Ticket.project_id.in_(user_project_ids))
        .group_by(Ticket.status)
    )
    tickets_by_status = [
        TicketStatusCount(status=row[0].value, count=row[1])
        for row in status_result.fetchall()
    ]

    active_sprints_result = await db.execute(
        select(func.count())
        .select_from(Sprint)
        .join(Project, Sprint.project_id == Project.id)
        .where(
            Project.id.in_(user_project_ids),
            Sprint.status == SprintStatus.ACTIVE,
        )
    )
    active_sprints_count = active_sprints_result.scalar_one() or 0

    now = datetime.now(timezone.utc)
    overdue_result = await db.execute(
        select(func.count())
        .select_from(Ticket)
        .where(
            Ticket.project_id.in_(user_project_ids),
            Ticket.due_date < now,
            Ticket.status != TicketStatus.DONE,
        )
    )
    overdue_tickets_count = overdue_result.scalar_one() or 0

    return DashboardStats(
        total_tickets=total_tickets,
        my_tickets_count=my_tickets_count,
        tickets_by_status=tickets_by_status,
        active_sprints_count=active_sprints_count,
        overdue_tickets_count=overdue_tickets_count,
    )


async def list_my_tickets(
    db: AsyncSession,
    user_id: UUID,
    limit: int = 10,
    include_done: bool = False,
) -> list[Ticket]:
    user_org_ids = select(OrganizationMember.org_id).where(
        OrganizationMember.user_id == user_id
    )
    user_project_ids = select(Project.id).where(Project.org_id.in_(user_org_ids))

    stmt = (
        select(Ticket)
        .where(
            Ticket.project_id.in_(user_project_ids),
            Ticket.assignee_id == user_id,
        )
        .order_by(Ticket.due_date.asc().nulls_last(), Ticket.updated_at.desc())
        .limit(limit)
    )

    if not include_done:
        stmt = stmt.where(Ticket.status != TicketStatus.DONE)

    result = await db.execute(stmt)
    return list(result.scalars().all())


async def list_recent_activity(
    db: AsyncSession,
    user_id: UUID,
    limit: int = 10,
) -> list[RecentActivityItem]:
    user_org_ids = select(OrganizationMember.org_id).where(
        OrganizationMember.user_id == user_id
    )
    user_project_ids = select(Project.id).where(Project.org_id.in_(user_org_ids))

    result = await db.execute(
        select(Ticket)
        .where(Ticket.project_id.in_(user_project_ids))
        .order_by(Ticket.updated_at.desc())
        .limit(limit)
    )
    tickets = result.scalars().all()

    return [
        RecentActivityItem(
            ticket_id=t.id,
            ticket_key=t.key,
            ticket_title=t.title,
            project_id=t.project_id,
            updated_at=t.updated_at,
        )
        for t in tickets
        if t.updated_at is not None
    ]
