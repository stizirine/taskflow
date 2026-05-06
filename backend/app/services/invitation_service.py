from datetime import datetime, timezone
from typing import Iterable
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.core.exceptions import AppException
from app.core.security import get_password_hash
from app.models.invitation import Invitation
from app.models.organization import Organization, OrganizationMember, OrgMemberRole
from app.models.team import Team, TeamMember
from app.models.user import User
from app.schemas.invitation import (
    InvitationAccept,
    InvitationCreate,
    InvitationPublic,
    InvitationResponse,
)
from fastapi import status


async def create_invitation(
    db: AsyncSession,
    org: Organization,
    created_by: User,
    data: InvitationCreate,
    team_id: UUID | None = None,
) -> Invitation:
    token = Invitation.generate_token()
    invitation = Invitation(
        email=data.email,
        org_id=org.id,
        role=data.role,
        token=token,
        expires_at=Invitation.default_expiry(),
        created_by_id=created_by.id,
        team_id=team_id,
    )
    db.add(invitation)
    # Le commit sera géré par la dépendance get_db
    await db.flush()
    await db.refresh(invitation)

    await _send_invitation_email(invitation, org)

    return invitation


async def get_invitation_by_token(db: AsyncSession, token: str) -> Invitation | None:
    result = await db.execute(select(Invitation).where(Invitation.token == token))
    return result.scalar_one_or_none()


async def accept_invitation(
    db: AsyncSession,
    invitation: Invitation,
    payload: InvitationAccept,
) -> User:
    if invitation.accepted_at is not None or invitation.expires_at <= datetime.now(timezone.utc):
        raise AppException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invitation is no longer valid",
            code="INVITATION_INVALID",
        )

    # Trouver ou créer l'utilisateur
    result = await db.execute(select(User).where(User.email == invitation.email))
    user = result.scalar_one_or_none()
    if not user:
        user = User(
            email=invitation.email,
            password_hash=get_password_hash(payload.password),
            first_name=payload.first_name,
            last_name=payload.last_name,
        )
        db.add(user)
        await db.flush()
        await db.refresh(user)

    # Créer le membership d'organisation s'il n'existe pas déjà
    result = await db.execute(
        select(OrganizationMember).where(
            OrganizationMember.user_id == user.id,
            OrganizationMember.org_id == invitation.org_id,
        )
    )
    membership = result.scalar_one_or_none()
    if not membership:
        membership = OrganizationMember(
            user_id=user.id,
            org_id=invitation.org_id,
            role=invitation.role,
        )
        db.add(membership)

    # Si l'invitation est associée à une équipe, ajouter aussi un TeamMember
    if invitation.team_id:
        result_team = await db.execute(select(Team).where(Team.id == invitation.team_id))
        team = result_team.scalar_one_or_none()
        if team:
            result_tm = await db.execute(
                select(TeamMember).where(
                    TeamMember.team_id == team.id,
                    TeamMember.user_id == user.id,
                )
            )
            team_member = result_tm.scalar_one_or_none()
            if not team_member:
                db.add(TeamMember(team_id=team.id, user_id=user.id))

    invitation.accepted_at = datetime.now(timezone.utc)
    return user


def invitation_to_response(invitation: Invitation) -> InvitationResponse:
    return InvitationResponse(
        id=invitation.id,
        email=invitation.email,
        org_id=invitation.org_id,
        role=invitation.role,
        expires_at=invitation.expires_at,
        accepted_at=invitation.accepted_at,
    )


def invitation_to_public(invitation: Invitation) -> InvitationPublic:
    org = invitation.organization
    return InvitationPublic(
        email=invitation.email,
        role=invitation.role,
        organization_name=org.name,
        organization_slug=org.slug,
        expires_at=invitation.expires_at,
    )


async def _send_invitation_email(invitation: Invitation, org: Organization) -> None:
    """
    Envoi d'un email d'invitation simple.
    MVP: utilise SMTP classique, MailHog en dev.
    """
    import smtplib
    from email.message import EmailMessage

    settings = get_settings()
    accept_url = f"http://localhost:4200/accept-invitation/{invitation.token}"

    msg = EmailMessage()
    msg["Subject"] = f"Invitation à rejoindre {org.name}"
    msg["From"] = settings.email_from
    msg["To"] = invitation.email
    msg.set_content(
        f"Vous avez été invité à rejoindre l'organisation '{org.name}' en tant que {invitation.role}.\n\n"
        f"Cliquez sur le lien suivant pour accepter l'invitation et définir votre mot de passe :\n"
        f"{accept_url}\n\n"
        "Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email."
    )

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            if settings.smtp_user and settings.smtp_password:
                server.starttls()
                server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(msg)
    except Exception:
        # En dev, on ne casse pas le flow si l'email échoue
        return

