from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.models.organization import OrganizationMember, OrgMemberRole
from app.schemas.organization import OrganizationCreate, OrganizationUpdate, OrganizationResponse, OrgMemberResponse
from app.schemas.invitation import InvitationCreate, InvitationResponse
from app.services.organization_service import (
    create_organization,
    get_organization_by_slug,
    list_organizations_for_user,
    list_organization_members,
    update_organization,
    delete_organization,
    org_to_response,
)
from app.services.invitation_service import create_invitation, invitation_to_response
from app.api.deps import get_current_user, get_app_admin, get_current_org_member, require_role
from app.core.exceptions import AppException

router = APIRouter(prefix="/organizations", tags=["organizations"])


@router.post("", response_model=OrganizationResponse, status_code=status.HTTP_201_CREATED)
async def create_org(
    data: OrganizationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_app_admin),
):
    org = await create_organization(db, data, current_user)
    # Le créateur devient ADMIN par défaut
    return org_to_response(org, OrgMemberRole.ADMIN)


@router.get("", response_model=list[OrganizationResponse])
async def list_orgs(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = await list_organizations_for_user(db, current_user.id)
    return [org_to_response(org, role) for org, role in rows]


@router.get("/{org_slug}", response_model=OrganizationResponse)
async def get_org(
    org_slug: str,
    db: AsyncSession = Depends(get_db),
    member: OrganizationMember = Depends(get_current_org_member),
):
    org = await get_organization_by_slug(db, org_slug)
    if not org:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
            code="ORG_NOT_FOUND",
        )
    return org_to_response(org, member.role)


@router.put("/{org_slug}", response_model=OrganizationResponse)
async def update_org(
    org_slug: str,
    data: OrganizationUpdate,
    db: AsyncSession = Depends(get_db),
    member: OrganizationMember = Depends(require_role(OrgMemberRole.ADMIN, OrgMemberRole.MANAGER)),
):
    org = await get_organization_by_slug(db, org_slug)
    if not org:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
            code="ORG_NOT_FOUND",
        )
    org = await update_organization(db, org, data)
    return org_to_response(org, member.role)


@router.delete("/{org_slug}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_org(
    org_slug: str,
    db: AsyncSession = Depends(get_db),
    member: OrganizationMember = Depends(require_role(OrgMemberRole.ADMIN)),
):
    org = await get_organization_by_slug(db, org_slug)
    if not org:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
            code="ORG_NOT_FOUND",
        )
    await delete_organization(db, org)


@router.get("/{org_slug}/members", response_model=list[OrgMemberResponse])
async def list_members(
    org_slug: str,
    db: AsyncSession = Depends(get_db),
    member: OrganizationMember = Depends(get_current_org_member),
):
    org = await get_organization_by_slug(db, org_slug)
    if not org:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
            code="ORG_NOT_FOUND",
        )
    return await list_organization_members(db, org.id)


@router.post(
    "/{org_slug}/members/invite",
    response_model=InvitationResponse,
    status_code=status.HTTP_201_CREATED,
)
async def invite_member(
    org_slug: str,
    data: InvitationCreate,
    db: AsyncSession = Depends(get_db),
    member: OrganizationMember = Depends(require_role(OrgMemberRole.ADMIN, OrgMemberRole.MANAGER)),
):
    org = await get_organization_by_slug(db, org_slug)
    if not org:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
            code="ORG_NOT_FOUND",
        )
    invitation = await create_invitation(db, org, member.user, data)
    return invitation_to_response(invitation)
