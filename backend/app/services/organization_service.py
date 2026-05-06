from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.organization import Organization, OrganizationMember, OrgMemberRole
from app.models.user import User
from app.schemas.organization import OrganizationCreate, OrganizationUpdate, OrganizationResponse, OrgMemberResponse
from app.core.exceptions import AppException
from fastapi import status


async def create_organization(
    db: AsyncSession,
    data: OrganizationCreate,
    owner: User,
) -> Organization:
    result = await db.execute(select(Organization).where(Organization.slug == data.slug))
    if result.scalar_one_or_none():
        raise AppException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Organization slug already exists",
            code="SLUG_EXISTS",
        )
    org = Organization(
        name=data.name,
        slug=data.slug,
        description=data.description,
        owner_id=owner.id,
    )
    db.add(org)
    await db.flush()
    member = OrganizationMember(
        user_id=owner.id,
        org_id=org.id,
        role=OrgMemberRole.ADMIN,
    )
    db.add(member)
    await db.refresh(org)
    return org


async def get_organization_by_slug(db: AsyncSession, slug: str) -> Organization | None:
    result = await db.execute(select(Organization).where(Organization.slug == slug))
    return result.scalar_one_or_none()


async def get_organization_by_id(db: AsyncSession, org_id: UUID) -> Organization | None:
    result = await db.execute(select(Organization).where(Organization.id == org_id))
    return result.scalar_one_or_none()


async def list_organizations_for_user(
    db: AsyncSession,
    user_id: UUID,
) -> list[tuple[Organization, OrgMemberRole]]:
    result = await db.execute(
        select(Organization, OrganizationMember.role)
        .join(OrganizationMember, OrganizationMember.org_id == Organization.id)
        .where(OrganizationMember.user_id == user_id)
    )
    return list(result.all())


async def update_organization(
    db: AsyncSession,
    org: Organization,
    data: OrganizationUpdate,
) -> Organization:
    if data.name is not None:
        org.name = data.name
    if data.description is not None:
        org.description = data.description
    await db.flush()
    await db.refresh(org)
    return org


async def delete_organization(db: AsyncSession, org: Organization) -> None:
    await db.delete(org)


def org_to_response(
    org: Organization,
    role: OrgMemberRole | None = None,
) -> OrganizationResponse:
    return OrganizationResponse(
        id=org.id,
        name=org.name,
        slug=org.slug,
        description=org.description,
        logo_url=org.logo_url,
        owner_id=org.owner_id,
        current_role=role,
    )


async def list_organization_members(
    db: AsyncSession,
    org_id: UUID,
) -> list[OrgMemberResponse]:
    result = await db.execute(
        select(OrganizationMember, User)
        .join(User, User.id == OrganizationMember.user_id)
        .where(OrganizationMember.org_id == org_id)
        .order_by(User.first_name, User.last_name)
    )
    rows = result.all()
    return [
        OrgMemberResponse(
            id=member.id,
            user_id=user.id,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            role=member.role,
        )
        for member, user in rows
    ]
