from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.exceptions import AppException
from app.database import get_db
from app.models.user import User
from app.schemas.organization import OrgMemberResponse
from app.schemas.project import ProjectCreate, ProjectResponse, ProjectUpdate
from app.services.organization_service import list_organization_members
from app.services.project_service import (
    create_project,
    get_project_for_user_or_404,
    list_projects_for_user,
    project_to_response,
    update_project,
)


router = APIRouter(prefix="/projects", tags=["projects"])


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project_endpoint(
  data: ProjectCreate,
  db: AsyncSession = Depends(get_db),
  current_user: User = Depends(get_current_user),
) -> ProjectResponse:
  if not current_user:
    # Devrait déjà être géré par get_current_user, mais on garde un filet de sécurité.
    raise AppException(
      status_code=status.HTTP_401_UNAUTHORIZED,
      detail="Not authenticated",
      code="UNAUTHORIZED",
    )
  project = await create_project(db, data, current_user)
  return project_to_response(project)


@router.get("", response_model=list[ProjectResponse])
async def list_projects_endpoint(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[ProjectResponse]:
    projects = await list_projects_for_user(db, current_user.id)
    return [project_to_response(p) for p in projects]


@router.patch("/{project_id}", response_model=ProjectResponse)
async def update_project_endpoint(
    project_id: UUID,
    data: ProjectUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProjectResponse:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    project = await update_project(db, project, data)
    return project_to_response(project)


@router.get("/{project_id}/members", response_model=list[OrgMemberResponse])
async def list_project_members_endpoint(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[OrgMemberResponse]:
    project = await get_project_for_user_or_404(db, project_id, current_user.id)
    if not project.org_id:
        return []
    return await list_organization_members(db, project.org_id)

