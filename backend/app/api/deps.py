from uuid import UUID
from fastapi import Depends, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.models.organization import Organization, OrganizationMember, OrgMemberRole
from app.core.security import decode_token
from app.core.exceptions import AppException

security = HTTPBearer(auto_error=False)


async def get_current_user(
    db: AsyncSession = Depends(get_db),
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
) -> User:
    if not credentials or not credentials.credentials:
        raise AppException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            code="UNAUTHORIZED",
        )
    payload = decode_token(credentials.credentials)
    if not payload or payload.get("type") != "access":
        raise AppException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            code="INVALID_TOKEN",
        )
    user_id = payload.get("sub")
    if not user_id:
        raise AppException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token", code="INVALID_TOKEN")
    result = await db.execute(select(User).where(User.id == UUID(user_id)))
    user = result.scalar_one_or_none()
    if not user:
        raise AppException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found", code="USER_NOT_FOUND")
    if not user.is_active:
        raise AppException(status_code=status.HTTP_403_FORBIDDEN, detail="User disabled", code="USER_DISABLED")
    return user


async def get_app_admin(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_app_admin:
        raise AppException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required",
            code="APP_ADMIN_REQUIRED",
        )
    return current_user


async def get_org_member(
    org_slug: str,
    db: AsyncSession,
    user: User,
) -> OrganizationMember:
    result = await db.execute(
        select(Organization).where(Organization.slug == org_slug)
    )
    org = result.scalar_one_or_none()
    if not org:
        raise AppException(status_code=status.HTTP_404_NOT_FOUND, detail="Organization not found", code="ORG_NOT_FOUND")
    result = await db.execute(
        select(OrganizationMember).where(
            OrganizationMember.org_id == org.id,
            OrganizationMember.user_id == user.id,
        )
    )
    member = result.scalar_one_or_none()
    if not member:
        raise AppException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member", code="NOT_MEMBER")
    return member


async def get_current_org_member(
    org_slug: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> OrganizationMember:
    return await get_org_member(org_slug, db, user)


def require_role(*roles: OrgMemberRole):
    async def _check(
        member: OrganizationMember = Depends(get_current_org_member),
    ) -> OrganizationMember:
        if member.role not in roles:
            raise AppException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
                code="FORBIDDEN",
            )
        return member
    return _check
