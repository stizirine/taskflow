from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.epic import EpicCreate, EpicUpdate, EpicResponse
from app.services.project_service import get_project_for_user_or_404
from app.services.epic_service import (
    list_epics_for_project,
    create_epic,
    get_epic_for_user_or_404,
    update_epic,
    delete_epic,
    epic_to_response,
)


router = APIRouter(tags=["epics"])


@router.get(
    "/projects/{project_id}/epics",
    response_model=list[EpicResponse],
)
async def list_epics_endpoint(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[EpicResponse]:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    epics = await list_epics_for_project(db, project.id)
    return [await epic_to_response(db, e) for e in epics]


@router.post(
    "/projects/{project_id}/epics",
    response_model=EpicResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_epic_endpoint(
    project_id: UUID,
    data: EpicCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> EpicResponse:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    epic = await create_epic(db, project, data)
    return await epic_to_response(db, epic)


@router.patch(
    "/epics/{epic_id}",
    response_model=EpicResponse,
)
async def update_epic_endpoint(
    epic_id: UUID,
    data: EpicUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> EpicResponse:
    epic = await get_epic_for_user_or_404(db, epic_id, current_user.id)
    epic = await update_epic(db, epic, data)
    return await epic_to_response(db, epic)


@router.delete(
    "/epics/{epic_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_epic_endpoint(
    epic_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    epic = await get_epic_for_user_or_404(db, epic_id, current_user.id)
    await delete_epic(db, epic)

