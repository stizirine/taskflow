from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.exceptions import AppException
from app.database import get_db
from app.models.organization import OrganizationMember, OrgMemberRole
from app.models.project import Project
from app.models.user import User
from app.models.ticket import TicketStatus, TicketPriority, TicketType
from app.schemas.ticket import (
    TicketCreate,
    TicketQuickCreate,
    TicketResponse,
    TicketUpdate,
)
from app.schemas.comment import CommentCreate, CommentResponse
from app.services.project_service import get_project_for_user_or_404
from app.services.sprint_service import get_sprint_for_user_or_404
from app.services.ticket_service import (
    create_ticket,
    delete_ticket,
    get_ticket_for_user,
    list_backlog_for_project,
    list_tickets_for_sprint,
    ticket_to_response,
    update_ticket,
)
from app.services.comment_service import (
    create_comment_for_ticket,
    list_comments_for_ticket,
    comment_to_response,
)


router = APIRouter(tags=["tickets"])


@router.post(
    "/projects/{project_id}/tickets",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_ticket_endpoint(
    project_id: UUID,
    data: TicketCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TicketResponse:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    if project.is_archived:
        raise AppException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot create tickets in an archived project",
            code="PROJECT_ARCHIVED",
        )
    ticket = await create_ticket(db, project, data)
    return ticket_to_response(ticket)


@router.post(
    "/projects/{project_id}/tickets/quick",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
)
async def quick_create_ticket_endpoint(
    project_id: UUID,
    data: TicketQuickCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TicketResponse:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    if project.is_archived:
        raise AppException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot create tickets in an archived project",
            code="PROJECT_ARCHIVED",
        )
    ticket = await create_ticket(
        db,
        project,
        TicketCreate(title=data.title),
    )
    return ticket_to_response(ticket)


@router.get(
    "/projects/{project_id}/backlog",
    response_model=list[TicketResponse],
)
async def list_backlog_endpoint(
    project_id: UUID,
    status: TicketStatus | None = None,
    priority: TicketPriority | None = None,
    assignee_id: UUID | None = None,
    type_: TicketType | None = None,
    q: str | None = None,
    epic_id: UUID | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TicketResponse]:
    # Vérifie que l'utilisateur a bien accès au projet.
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    tickets = await list_backlog_for_project(
        db,
        project.id,
        status=status,
        priority=priority,
        assignee_id=assignee_id,
        type_=type_,
        q=q,
        epic_id=epic_id,
    )
    return [ticket_to_response(t) for t in tickets]


@router.get(
    "/sprints/{sprint_id}/tickets",
    response_model=list[TicketResponse],
)
async def list_sprint_tickets_endpoint(
    sprint_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TicketResponse]:
    # Vérifie que l'utilisateur a bien accès au sprint (et donc au projet).
    sprint = await get_sprint_for_user_or_404(db, sprint_id, current_user.id)
    tickets = await list_tickets_for_sprint(db, sprint.id)
    return [ticket_to_response(t) for t in tickets]


@router.get("/tickets/{ticket_id}", response_model=TicketResponse)
async def get_ticket_endpoint(
    ticket_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TicketResponse:
    ticket = await get_ticket_for_user(db, ticket_id, current_user.id)
    return ticket_to_response(ticket)


@router.get(
    "/tickets/{ticket_id}/comments",
    response_model=list[CommentResponse],
)
async def list_ticket_comments_endpoint(
    ticket_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[CommentResponse]:
    ticket = await get_ticket_for_user(db, ticket_id, current_user.id)
    comments = await list_comments_for_ticket(db, ticket)
    return [comment_to_response(c) for c in comments]


@router.post(
    "/tickets/{ticket_id}/comments",
    response_model=CommentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_ticket_comment_endpoint(
    ticket_id: UUID,
    data: CommentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CommentResponse:
    ticket = await get_ticket_for_user(db, ticket_id, current_user.id)
    comment = await create_comment_for_ticket(db, ticket, current_user, data)
    return comment_to_response(comment)


@router.patch("/tickets/{ticket_id}", response_model=TicketResponse)
async def update_ticket_endpoint(
    ticket_id: UUID,
    data: TicketUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TicketResponse:
    ticket = await get_ticket_for_user(db, ticket_id, current_user.id)
    ticket = await update_ticket(db, ticket, data)
    return ticket_to_response(ticket)


@router.delete("/tickets/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_ticket_endpoint(
    ticket_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    ticket = await get_ticket_for_user(db, ticket_id, current_user.id)

    # Vérifier les droits (ADMIN ou MANAGER de l'organisation du projet).
    project = await db.get(Project, ticket.project_id)
    if not project or project.org_id is None:
        raise AppException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not allowed to delete this ticket",
            code="TICKET_DELETE_FORBIDDEN",
        )

    result = await db.execute(
        select(OrganizationMember.role).where(
            OrganizationMember.org_id == project.org_id,
            OrganizationMember.user_id == current_user.id,
        )
    )
    role = result.scalar_one_or_none()
    if role not in (OrgMemberRole.ADMIN, OrgMemberRole.MANAGER):
        raise AppException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not allowed to delete this ticket",
            code="TICKET_DELETE_FORBIDDEN",
        )

    await delete_ticket(db, ticket)

