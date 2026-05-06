from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.sprint import (
    BurndownPoint,
    CfdPoint,
    SprintCreate,
    SprintResponse,
    SprintUpdate,
    SprintVelocityPoint,
)
from app.services.project_service import get_project_for_user_or_404
from app.services.sprint_service import (
    create_sprint,
    get_project_cfd,
    get_project_velocity,
    get_sprint_burndown,
    get_sprint_for_user_or_404,
    list_sprints_for_project,
    sprint_to_response,
    update_sprint,
)


router = APIRouter(tags=["sprints"])


@router.get(
    "/projects/{project_id}/sprints",
    response_model=list[SprintResponse],
)
async def list_sprints_endpoint(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[SprintResponse]:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    sprints = await list_sprints_for_project(db, project.id)
    return [sprint_to_response(s) for s in sprints]


@router.post(
    "/projects/{project_id}/sprints",
    response_model=SprintResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_sprint_endpoint(
    project_id: UUID,
    data: SprintCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SprintResponse:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    sprint = await create_sprint(db, project, data)
    return sprint_to_response(sprint)


@router.patch(
    "/sprints/{sprint_id}",
    response_model=SprintResponse,
)
async def update_sprint_endpoint(
    sprint_id: UUID,
    data: SprintUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SprintResponse:
    sprint = await get_sprint_for_user_or_404(db, sprint_id, current_user.id)
    sprint = await update_sprint(db, sprint, data)
    return sprint_to_response(sprint)


@router.get(
    "/sprints/{sprint_id}/burndown",
    response_model=list[BurndownPoint],
)
async def get_sprint_burndown_endpoint(
    sprint_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[BurndownPoint]:
    sprint = await get_sprint_for_user_or_404(db, sprint_id, current_user.id)
    return await get_sprint_burndown(db, sprint)


@router.get(
    "/projects/{project_id}/velocity",
    response_model=list[SprintVelocityPoint],
)
async def get_project_velocity_endpoint(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[SprintVelocityPoint]:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    return await get_project_velocity(db, project)


@router.get(
    "/projects/{project_id}/cfd",
    response_model=list[CfdPoint],
)
async def get_project_cfd_endpoint(
    project_id: UUID,
    days: int = 30,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[CfdPoint]:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    return await get_project_cfd(db, project, days)

