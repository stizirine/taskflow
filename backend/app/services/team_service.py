from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException
from app.models.organization import OrganizationMember
from app.models.team import Team, TeamMember
from app.models.user import User
from app.schemas.team import TeamCreate, TeamMemberResponse, TeamResponse
from fastapi import status


async def create_team(
    db: AsyncSession,
    data: TeamCreate,
    owner: User,
) -> Team:
  # Trouver une organisation à laquelle l'utilisateur appartient
  result = await db.execute(
    select(OrganizationMember.org_id).where(OrganizationMember.user_id == owner.id)
  )
  org_id = result.scalars().first()
  if not org_id:
    raise AppException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="User must belong to an organization to create a team",
      code="NO_ORGANIZATION_MEMBERSHIP",
    )

  team = Team(
    name=data.name,
    description=data.description,
    org_id=org_id,
  )
  db.add(team)
  await db.flush()
  await db.refresh(team)
  return team


async def list_teams_for_user(
  db: AsyncSession,
  user_id: UUID,
) -> list[tuple[Team, int]]:
  """
  Retourne les équipes rattachées aux organisations de l'utilisateur,
  avec un compteur de membres par équipe.
  """
  org_ids_subq = (
    select(OrganizationMember.org_id)
    .where(OrganizationMember.user_id == user_id)
    .subquery()
  )

  result = await db.execute(
    select(Team, func.count(TeamMember.id))
    .outerjoin(TeamMember, TeamMember.team_id == Team.id)
    .where(Team.org_id.in_(select(org_ids_subq.c.org_id)))
    .group_by(Team.id)
  )
  return list(result.all())


def team_to_response(team: Team, members_count: int) -> TeamResponse:
  return TeamResponse(
    id=team.id,
    name=team.name,
    description=team.description,
    org_id=team.org_id,
    members_count=members_count,
  )


async def add_member_to_team(
  db: AsyncSession,
  team_id: UUID,
  user_id: UUID,
  acting_user: User,
) -> None:
  # Vérifier que l'équipe existe
  result_team = await db.execute(select(Team).where(Team.id == team_id))
  team = result_team.scalar_one_or_none()
  if not team:
    raise AppException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Team not found",
      code="TEAM_NOT_FOUND",
    )

  # Vérifier que l'utilisateur courant appartient à l'organisation de l'équipe
  result_acting = await db.execute(
    select(OrganizationMember).where(
      OrganizationMember.user_id == acting_user.id,
      OrganizationMember.org_id == team.org_id,
    )
  )
  if not result_acting.scalar_one_or_none():
    raise AppException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="Not allowed to manage this team",
      code="FORBIDDEN",
    )

  # Vérifier que l'utilisateur cible appartient aussi à cette organisation
  result_target = await db.execute(
    select(OrganizationMember).where(
      OrganizationMember.user_id == user_id,
      OrganizationMember.org_id == team.org_id,
    )
  )
  if not result_target.scalar_one_or_none():
    raise AppException(
      status_code=status.HTTP_400_BAD_REQUEST,
      detail="User must belong to the same organization",
      code="USER_NOT_IN_ORG",
    )

  # Créer le TeamMember si absent
  result_member = await db.execute(
    select(TeamMember).where(
      TeamMember.team_id == team.id,
      TeamMember.user_id == user_id,
    )
  )
  existing = result_member.scalar_one_or_none()
  if existing:
    return

  member = TeamMember(team_id=team.id, user_id=user_id)
  db.add(member)


async def list_team_members(
  db: AsyncSession,
  team_id: UUID,
) -> list[TeamMemberResponse]:
  result = await db.execute(
    select(TeamMember, User)
    .join(User, User.id == TeamMember.user_id)
    .where(TeamMember.team_id == team_id)
    .order_by(User.first_name, User.last_name)
  )
  rows = result.all()
  return [
    TeamMemberResponse(
      id=member.id,
      user_id=user.id,
      email=user.email,
      first_name=user.first_name,
      last_name=user.last_name,
    )
    for member, user in rows
  ]


async def remove_member_from_team(
  db: AsyncSession,
  team_id: UUID,
  user_id: UUID,
  acting_user: User,
) -> None:
  result_team = await db.execute(select(Team).where(Team.id == team_id))
  team = result_team.scalar_one_or_none()
  if not team:
    raise AppException(
      status_code=status.HTTP_404_NOT_FOUND,
      detail="Team not found",
      code="TEAM_NOT_FOUND",
    )

  result_acting = await db.execute(
    select(OrganizationMember).where(
      OrganizationMember.user_id == acting_user.id,
      OrganizationMember.org_id == team.org_id,
    )
  )
  if not result_acting.scalar_one_or_none():
    raise AppException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail="Not allowed to manage this team",
      code="FORBIDDEN",
    )

  result_member = await db.execute(
    select(TeamMember).where(
      TeamMember.team_id == team.id,
      TeamMember.user_id == user_id,
    )
  )
  member = result_member.scalar_one_or_none()
  if member:
    await db.delete(member)


async def list_available_members_for_team(
  db: AsyncSession,
  team_id: UUID,
) -> list[TeamMemberResponse]:
  result_team = await db.execute(select(Team).where(Team.id == team_id))
  team = result_team.scalar_one_or_none()
  if not team or not team.org_id:
    return []

  existing_members_subq = (
    select(TeamMember.user_id)
    .where(TeamMember.team_id == team_id)
    .subquery()
  )

  result = await db.execute(
    select(OrganizationMember, User)
    .join(User, User.id == OrganizationMember.user_id)
    .where(
      OrganizationMember.org_id == team.org_id,
      ~OrganizationMember.user_id.in_(select(existing_members_subq.c.user_id)),
    )
    .order_by(User.first_name, User.last_name)
  )
  rows = result.all()
  return [
    TeamMemberResponse(
      id=org_member.id,
      user_id=user.id,
      email=user.email,
      first_name=user.first_name,
      last_name=user.last_name,
    )
    for org_member, user in rows
  ]

