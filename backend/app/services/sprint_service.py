from uuid import UUID
from datetime import date, timedelta

from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from fastapi import status

from app.core.exceptions import AppException
from app.models.project import Project
from app.models.sprint import Sprint, SprintStatus
from app.models.organization import OrganizationMember
from app.models.ticket import Ticket, TicketStatus
from app.schemas.sprint import (
    BurndownPoint,
    CfdPoint,
    SprintCreate,
    SprintResponse,
    SprintUpdate,
    SprintVelocityPoint,
)


async def list_sprints_for_project(
    db: AsyncSession,
    project_id: UUID,
) -> list[Sprint]:
    result = await db.execute(
        select(Sprint)
        .where(Sprint.project_id == project_id)
        .order_by(Sprint.order.asc(), Sprint.created_at.asc())
    )
    return list(result.scalars().all())


async def create_sprint(
    db: AsyncSession,
    project: Project,
    data: SprintCreate,
) -> Sprint:
    # Calcul du prochain ordre
    result = await db.execute(
        select(func.coalesce(func.max(Sprint.order), -1)).where(Sprint.project_id == project.id)
    )
    max_order = result.scalar_one()
    next_order = int(max_order) + 1

    # Nom par défaut si non fourni : "Sprint 1", "Sprint 2", ...
    if data.name:
        name = data.name
    else:
        name = f"Sprint {next_order + 1}"

    sprint = Sprint(
        project_id=project.id,
        name=name,
        goal=data.goal,
        status=SprintStatus.PLANNED,
        start_date=data.start_date,
        end_date=data.end_date,
        order=next_order,
    )
    db.add(sprint)
    await db.flush()
    await db.refresh(sprint)
    return sprint


async def get_sprint_for_user_or_404(
    db: AsyncSession,
    sprint_id: UUID,
    user_id: UUID,
) -> Sprint:
    """
    Récupère un sprint uniquement si l'utilisateur est membre
    de l'organisation propriétaire du projet associé.
    """
    result = await db.execute(
        select(Sprint)
        .join(Project, Sprint.project_id == Project.id)
        .join(OrganizationMember, OrganizationMember.org_id == Project.org_id)
        .where(
            Sprint.id == sprint_id,
            OrganizationMember.user_id == user_id,
        )
    )
    sprint = result.scalar_one_or_none()
    if not sprint:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sprint not found",
            code="SPRINT_NOT_FOUND",
        )
    return sprint


async def update_sprint(
    db: AsyncSession,
    sprint: Sprint,
    data: SprintUpdate,
) -> Sprint:
    if data.status == SprintStatus.ACTIVE and sprint.status != SprintStatus.ACTIVE:
        existing_active = await db.execute(
            select(Sprint).where(
                Sprint.project_id == sprint.project_id,
                Sprint.status == SprintStatus.ACTIVE,
                Sprint.id != sprint.id,
            )
        )
        if existing_active.scalar_one_or_none():
            raise AppException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A sprint is already active for this project",
                code="SPRINT_ALREADY_ACTIVE",
            )

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(sprint, field, value)
    await db.flush()
    await db.refresh(sprint)
    return sprint


def sprint_to_response(sprint: Sprint) -> SprintResponse:
    return SprintResponse.model_validate(sprint)


async def get_sprint_burndown(
    db: AsyncSession,
    sprint: Sprint,
) -> list[BurndownPoint]:
    """
    Calcule un burndown très simple : pour chaque jour du sprint,
    on additionne les story points de tous les tickets non DONE.
    """
    start = sprint.start_date or date.today()
    end = sprint.end_date or start
    if end < start:
        end = start

    days = [start + timedelta(days=i) for i in range((end - start).days + 1)]

    result = await db.execute(
        select(Ticket.story_points, Ticket.status).where(Ticket.sprint_id == sprint.id)
    )
    rows = result.all()

    tickets: list[tuple[int, TicketStatus]] = [
        (int(sp or 0), status) for sp, status in rows
    ]

    points: list[BurndownPoint] = []
    for d in days:
        remaining = sum(
            sp for sp, status in tickets if status != TicketStatus.DONE
        )
        points.append(BurndownPoint(date=d, remaining_story_points=remaining))

    return points


async def get_project_velocity(
    db: AsyncSession,
    project: Project,
) -> list[SprintVelocityPoint]:
    """
    Calcule une vélocité simple par sprint pour un projet :
    - total_story_points : somme des story points de tous les tickets du sprint
    - completed_story_points : somme des story points des tickets DONE
    """
    result = await db.execute(
        select(
            Sprint.id,
            Sprint.name,
            func.coalesce(func.sum(Ticket.story_points), 0).label("total_story_points"),
            func.coalesce(
                func.sum(
                    case(
                        (Ticket.status == TicketStatus.DONE, Ticket.story_points),
                        else_=0,
                    )
                ),
                0,
            ).label("completed_story_points"),
        )
        .outerjoin(Ticket, Ticket.sprint_id == Sprint.id)
        .where(Sprint.project_id == project.id)
        .group_by(Sprint.id, Sprint.name)
        .order_by(Sprint.order.asc(), Sprint.created_at.asc())
    )

    rows = result.all()

    velocity: list[SprintVelocityPoint] = []
    for sprint_id, sprint_name, total_sp, completed_sp in rows:
        velocity.append(
            SprintVelocityPoint(
                sprint_id=sprint_id,
                sprint_name=sprint_name,
                total_story_points=int(total_sp or 0),
                completed_story_points=int(completed_sp or 0),
            )
        )

    return velocity


async def get_project_cfd(
    db: AsyncSession,
    project: Project,
    days: int = 30,
) -> list[CfdPoint]:
    """
    Calcule un Cumulative Flow Diagram pour le projet.
    Retourne le nombre de tickets dans chaque statut pour les N derniers jours.
    Note: Simplifié - utilise l'état actuel des tickets pour tous les jours.
    Une vraie implémentation nécessiterait un historique des changements de statut.
    """
    today = date.today()
    start = today - timedelta(days=days - 1)

    result = await db.execute(
        select(Ticket.status, func.count(Ticket.id)).where(
            Ticket.project_id == project.id
        ).group_by(Ticket.status)
    )
    status_counts = {row[0]: row[1] for row in result.all()}

    todo = status_counts.get(TicketStatus.TODO, 0)
    in_progress = status_counts.get(TicketStatus.IN_PROGRESS, 0)
    in_review = status_counts.get(TicketStatus.IN_REVIEW, 0)
    done = status_counts.get(TicketStatus.DONE, 0)

    points: list[CfdPoint] = []
    for i in range(days):
        d = start + timedelta(days=i)
        points.append(
            CfdPoint(
                date=d,
                todo=todo,
                in_progress=in_progress,
                in_review=in_review,
                done=done,
            )
        )

    return points

