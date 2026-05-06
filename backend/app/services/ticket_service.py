from uuid import UUID

from sqlalchemy import func, select, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.models.organization import OrganizationMember
from app.models.project import Project
from app.models.ticket import Ticket, TicketStatus, TicketPriority, TicketType
from app.schemas.ticket import TicketCreate, TicketResponse, TicketUpdate
from fastapi import status


async def _generate_ticket_key(db: AsyncSession, project: Project) -> str:
    result = await db.execute(
        select(func.count()).select_from(Ticket).where(Ticket.project_id == project.id)
    )
    count = result.scalar_one() or 0
    return f"{project.key}-{count + 1}"


async def create_ticket(
    db: AsyncSession,
    project: Project,
    data: TicketCreate,
) -> Ticket:
    key = await _generate_ticket_key(db, project)

    ticket = Ticket(
        project_id=project.id,
        sprint_id=None,
        key=key,
        title=data.title,
        description=data.description,
        type=data.type,
        status=TicketStatus.TODO,
        priority=data.priority,
        story_points=data.story_points,
        assignee_id=data.assignee_id,
        reporter_id=data.reporter_id,
        epic_id=data.epic_id,
        parent_ticket_id=data.parent_ticket_id,
        due_date=data.due_date,
    )
    db.add(ticket)
    await db.flush()
    await db.refresh(ticket)
    return ticket


async def list_backlog_for_project(
    db: AsyncSession,
    project_id: UUID,
    status: TicketStatus | None = None,
    priority: TicketPriority | None = None,
    assignee_id: UUID | None = None,
    type_: TicketType | None = None,
    q: str | None = None,
    epic_id: UUID | None = None,
) -> list[Ticket]:
    stmt = (
        select(Ticket)
        .where(Ticket.project_id == project_id, Ticket.sprint_id.is_(None))
        .order_by(Ticket.position.asc(), Ticket.created_at.asc())
    )

    if status is not None:
        stmt = stmt.where(Ticket.status == status)
    if priority is not None:
        stmt = stmt.where(Ticket.priority == priority)
    if assignee_id is not None:
        stmt = stmt.where(Ticket.assignee_id == assignee_id)
    if type_ is not None:
        stmt = stmt.where(Ticket.type == type_)
    if epic_id is not None:
        stmt = stmt.where(Ticket.epic_id == epic_id)
    if q:
        like = f"%{q}%"
        stmt = stmt.where(
            or_(
                Ticket.title.ilike(like),
                Ticket.description.ilike(like),
            )
        )

    result = await db.execute(stmt)
    return list(result.scalars().all())


async def list_tickets_for_sprint(
    db: AsyncSession,
    sprint_id: UUID,
) -> list[Ticket]:
    result = await db.execute(
        select(Ticket)
        .where(Ticket.sprint_id == sprint_id)
        .order_by(Ticket.position.asc(), Ticket.created_at.asc())
    )
    return list(result.scalars().all())

async def get_ticket_for_user(
    db: AsyncSession,
    ticket_id: UUID,
    user_id: UUID,
) -> Ticket:
    """
    Récupère un ticket uniquement si l'utilisateur est membre
    de l'organisation propriétaire du projet associé.
    """
    result = await db.execute(
        select(Ticket)
        .join(Project, Ticket.project_id == Project.id)
        .join(OrganizationMember, OrganizationMember.org_id == Project.org_id)
        .where(
            Ticket.id == ticket_id,
            OrganizationMember.user_id == user_id,
        )
    )
    ticket = result.scalar_one_or_none()
    if not ticket:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
            code="TICKET_NOT_FOUND",
        )
    return ticket


async def update_ticket(
    db: AsyncSession,
    ticket: Ticket,
    data: TicketUpdate,
) -> Ticket:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(ticket, field, value)
    await db.flush()
    await db.refresh(ticket)
    return ticket


async def delete_ticket(
    db: AsyncSession,
    ticket: Ticket,
) -> None:
    await db.delete(ticket)


def ticket_to_response(ticket: Ticket) -> TicketResponse:
    return TicketResponse.model_validate(ticket)

