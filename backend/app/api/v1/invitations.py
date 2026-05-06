from datetime import datetime, timezone

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.core.exceptions import AppException
from app.database import get_db
from app.schemas.auth import UserResponse
from app.schemas.invitation import InvitationAccept, InvitationPublic
from app.services.auth_service import user_to_response
from app.services.invitation_service import (
    accept_invitation,
    get_invitation_by_token,
    invitation_to_public,
)

router = APIRouter(prefix="/invitations", tags=["invitations"])


@router.get("/{token}", response_model=InvitationPublic)
async def get_invitation(
    token: str,
    db: AsyncSession = Depends(get_db),
):
    invitation = await get_invitation_by_token(db, token)
    now = datetime.now(timezone.utc)
    if (
        not invitation
        or invitation.accepted_at is not None
        or invitation.expires_at <= now
    ):
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invitation not found",
            code="INVITATION_NOT_FOUND",
        )
    return invitation_to_public(invitation)


@router.post("/{token}/accept", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def accept_invitation_token(
    token: str,
    body: InvitationAccept,
    db: AsyncSession = Depends(get_db),
):
    invitation = await get_invitation_by_token(db, token)
    if not invitation or invitation.accepted_at is not None:
        raise AppException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invitation is no longer valid",
            code="INVITATION_INVALID",
        )
    user = await accept_invitation(db, invitation, body)
    return user_to_response(user)

