from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.models.organization import OrganizationMember
from app.models.project import Project
from app.models.ticket import Ticket, TicketStatus
from app.models.epic import Epic
from app.schemas.epic import EpicCreate, EpicUpdate, EpicResponse
from fastapi import status


async def list_epics_for_project(
    db: AsyncSession,
    project_id: UUID,
) -> list[Epic]:
    result = await db.execute(
        select(Epic)
        .where(Epic.project_id == project_id)
        .order_by(Epic.order.asc(), Epic.created_at.asc())
    )
    return list(result.scalars().all())


async def create_epic(
    db: AsyncSession,
    project: Project,
    data: EpicCreate,
) -> Epic:
    # Simple order: append at the end
    result = await db.execute(
        select(func.count()).select_from(Epic).where(Epic.project_id == project.id)
    )
    count = result.scalar_one() or 0

    epic = Epic(
        project_id=project.id,
        name=data.name,
        description=data.description,
        color=data.color,
        start_date=data.start_date,
        end_date=data.end_date,
        order=count,
    )
    db.add(epic)
    await db.flush()
    await db.refresh(epic)
    return epic


async def get_epic_for_user_or_404(
    db: AsyncSession,
    epic_id: UUID,
    user_id: UUID,
) -> Epic:
    result = await db.execute(
        select(Epic)
        .join(Project, Epic.project_id == Project.id)
        .join(OrganizationMember, OrganizationMember.org_id == Project.org_id)
        .where(
            Epic.id == epic_id,
            OrganizationMember.user_id == user_id,
        )
    )
    epic = result.scalar_one_or_none()
    if not epic:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Epic not found",
            code="EPIC_NOT_FOUND",
        )
    return epic


async def update_epic(
    db: AsyncSession,
    epic: Epic,
    data: EpicUpdate,
) -> Epic:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(epic, field, value)
    await db.flush()
    await db.refresh(epic)
    return epic


async def delete_epic(
    db: AsyncSession,
    epic: Epic,
) -> None:
    await db.delete(epic)


async def compute_epic_progress(
    db: AsyncSession,
    epic: Epic,
) -> float:
    total_result = await db.execute(
        select(func.count())
        .select_from(Ticket)
        .where(Ticket.epic_id == epic.id)
    )
    total = total_result.scalar_one() or 0
    if total == 0:
        return 0.0

    done_result = await db.execute(
        select(func.count())
        .select_from(Ticket)
        .where(Ticket.epic_id == epic.id, Ticket.status == TicketStatus.DONE)
    )
    done = done_result.scalar_one() or 0
    return round((done / total) * 100.0, 2)


async def epic_to_response(
    db: AsyncSession,
    epic: Epic,
) -> EpicResponse:
    progress = await compute_epic_progress(db, epic)
    data = EpicResponse.model_validate(epic)
    data.progress_percent = progress
    return data

