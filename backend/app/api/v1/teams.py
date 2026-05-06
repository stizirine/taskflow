from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.exceptions import AppException
from app.database import get_db
from app.models.organization import Organization, OrganizationMember, OrgMemberRole
from app.models.team import Team
from app.models.user import User
from app.schemas.invitation import InvitationCreate, InvitationResponse
from app.schemas.team import TeamCreate, TeamMemberCreate, TeamMemberResponse, TeamResponse
from app.services.invitation_service import create_invitation, invitation_to_response
from app.services.team_service import (
  add_member_to_team,
  create_team,
  list_available_members_for_team,
  list_team_members,
  list_teams_for_user,
  remove_member_from_team,
  team_to_response,
)


router = APIRouter(prefix="/teams", tags=["teams"])


@router.post("", response_model=TeamResponse, status_code=status.HTTP_201_CREATED)
async def create_team_endpoint(
  data: TeamCreate,
  db: AsyncSession = Depends(get_db),
  current_user: User = Depends(get_current_user),
) -> TeamResponse:
  team = await create_team(db, data, current_user)
  # Nouvelle équipe, aucun membre pour l'instant
  return team_to_response(team, members_count=0)


@router.get("", response_model=list[TeamResponse])
async def list_teams_endpoint(
  db: AsyncSession = Depends(get_db),
  current_user: User = Depends(get_current_user),
) -> list[TeamResponse]:
  rows = await list_teams_for_user(db, current_user.id)
  return [team_to_response(team, count) for team, count in rows]


@router.get("/{team_id}/members", response_model=list[TeamMemberResponse])
async def list_team_members_endpoint(
  team_id: UUID,
  db: AsyncSession = Depends(get_db),
  current_user: User = Depends(get_current_user),
) -> list[TeamMemberResponse]:
  result_team = await db.execute(select(Team).where(Team.id == team_id))
  team = result_team.scalar_one_or_none()
  if not team:
    raise AppException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Team not found",
      code="TEAM_NOT_FOUND",
    )

  result_member = await db.execute(
    select(OrganizationMember).where(
      OrganizationMember.user_id == current_user.id,
      OrganizationMember.org_id == team.org_id,
    )
  )
  if not result_member.scalar_one_or_none():
    raise AppException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="Not allowed to view this team",
      code="FORBIDDEN",
    )

  return await list_team_members(db, team_id)


@router.get("/{team_id}/available-members", response_model=list[TeamMemberResponse])
async def list_available_members_endpoint(
  team_id: UUID,
  db: AsyncSession = Depends(get_db),
  current_user: User = Depends(get_current_user),
) -> list[TeamMemberResponse]:
  result_team = await db.execute(select(Team).where(Team.id == team_id))
  team = result_team.scalar_one_or_none()
  if not team:
    raise AppException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Team not found",
      code="TEAM_NOT_FOUND",
    )

  result_member = await db.execute(
    select(OrganizationMember).where(
      OrganizationMember.user_id == current_user.id,
      OrganizationMember.org_id == team.org_id,
    )
  )
  if not result_member.scalar_one_or_none():
    raise AppException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="Not allowed to view this team",
      code="FORBIDDEN",
    )

  return await list_available_members_for_team(db, team_id)


@router.post("/{team_id}/members", status_code=status.HTTP_204_NO_CONTENT)
async def add_team_member_endpoint(
  team_id: UUID,
  data: TeamMemberCreate,
  db: AsyncSession = Depends(get_db),
  current_user: User = Depends(get_current_user),
) -> None:
  await add_member_to_team(db, team_id, data.user_id, current_user)


@router.delete("/{team_id}/members/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_team_member_endpoint(
  team_id: UUID,
  user_id: UUID,
  db: AsyncSession = Depends(get_db),
  current_user: User = Depends(get_current_user),
) -> None:
  await remove_member_from_team(db, team_id, user_id, current_user)


@router.post(
  "/{team_id}/invite",
  response_model=InvitationResponse,
  status_code=status.HTTP_201_CREATED,
)
async def invite_team_member_endpoint(
  team_id: UUID,
  data: InvitationCreate,
  db: AsyncSession = Depends(get_db),
  current_user: User = Depends(get_current_user),
) -> InvitationResponse:
  # Vérifier que l'équipe existe
  result_team = await db.execute(select(Team).where(Team.id == team_id))
  team = result_team.scalar_one_or_none()
  if not team:
    raise AppException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Team not found",
      code="TEAM_NOT_FOUND",
    )

  # Vérifier que l'utilisateur courant est membre de l'organisation de l'équipe
  result_member = await db.execute(
    select(OrganizationMember).where(
      OrganizationMember.user_id == current_user.id,
      OrganizationMember.org_id == team.org_id,
    )
  )
  member = result_member.scalar_one_or_none()
  if not member or member.role not in (OrgMemberRole.ADMIN, OrgMemberRole.MANAGER):
    raise AppException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="Insufficient permissions",
      code="FORBIDDEN",
    )

  # Charger l'organisation
  result_org = await db.execute(
    select(Organization).where(Organization.id == team.org_id)
  )
  org = result_org.scalar_one_or_none()
  if not org:
    raise AppException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Organization not found",
      code="ORG_NOT_FOUND",
    )

  invitation = await create_invitation(db, org, current_user, data, team_id=team.id)
  return invitation_to_response(invitation)

