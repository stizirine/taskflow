from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.models.organization import OrganizationMember
from app.models.project import Project
from app.models.user import User
from app.schemas.project import ProjectCreate, ProjectResponse, ProjectUpdate
from fastapi import status


async def create_project(
    db: AsyncSession,
    data: ProjectCreate,
    owner: User,
) -> Project:
  key_upper = data.key.upper()

  # Clé de projet unique (tous orgs confondus)
  result = await db.execute(select(Project).where(Project.key == key_upper))
  if result.scalar_one_or_none():
    raise AppException(
      status_code=status.HTTP_409_CONFLICT,
      detail="Project key already exists",
      code="PROJECT_KEY_EXISTS",
    )

  # Trouver une organisation à laquelle l'utilisateur appartient
  result = await db.execute(
    select(OrganizationMember.org_id).where(OrganizationMember.user_id == owner.id)
  )
  org_id = result.scalars().first()
  if not org_id:
    raise AppException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="User must belong to an organization to create a project",
      code="NO_ORGANIZATION_MEMBERSHIP",
    )

  project = Project(
    name=data.name,
    key=key_upper,
    description=data.description,
    is_archived=False,
    owner_id=owner.id,
    org_id=org_id,
    team_id=data.team_id,
  )
  db.add(project)
  await db.flush()
  await db.refresh(project)
  return project


async def list_projects_for_user(
  db: AsyncSession,
  user_id: UUID,
) -> list[Project]:
  """
  Retourne uniquement les projets rattachés à des organisations
  dont l'utilisateur est membre.
  """
  org_ids_subq = (
    select(OrganizationMember.org_id)
    .where(OrganizationMember.user_id == user_id)
    .subquery()
  )
  result = await db.execute(
    select(Project).where(Project.org_id.in_(select(org_ids_subq.c.org_id)))
  )
  return list(result.scalars().all())


async def get_project_for_user_or_404(
  db: AsyncSession,
  project_id: UUID,
  user_id: UUID,
) -> Project:
  """
  Récupère un projet uniquement s'il est rattaché à une organisation
  dont l'utilisateur est membre. Sinon, renvoie une 404 pour ne pas
  révéler l'existence du projet.
  """
  org_ids_subq = (
    select(OrganizationMember.org_id)
    .where(OrganizationMember.user_id == user_id)
    .subquery()
  )
  result = await db.execute(
    select(Project).where(
      Project.id == project_id,
      Project.org_id.in_(select(org_ids_subq.c.org_id)),
    )
  )
  project = result.scalar_one_or_none()
  if not project:
    raise AppException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Project not found",
      code="PROJECT_NOT_FOUND",
    )
  return project


async def update_project(
    db: AsyncSession,
    project: Project,
    data: ProjectUpdate,
) -> Project:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(project, field, value)
    await db.flush()
    await db.refresh(project)
    return project


def project_to_response(project: Project) -> ProjectResponse:
    return ProjectResponse.model_validate(project)

