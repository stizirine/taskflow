"""
Script pour créer un compte utilisateur avec le rôle MANAGER dans une organisation.
Usage (depuis backend/) :
  python -m app.api.create_manager --email manager@example.com --password "MonMotDePasse" --first-name Jean --last-name Dupont --org-slug mon-org
"""
import argparse

import anyio
from sqlalchemy import select

from app.core.security import get_password_hash
from app.database import async_session_maker
from app.models.organization import Organization, OrganizationMember, OrgMemberRole
from app.models.user import User


async def create_manager(
    email: str,
    password: str,
    first_name: str,
    last_name: str,
    org_slug: str,
) -> None:
    async with async_session_maker() as session:
        result = await session.execute(select(Organization).where(Organization.slug == org_slug))
        org = result.scalar_one_or_none()
        if not org:
            print(f"Organisation avec le slug '{org_slug}' introuvable.")
            return

        result = await session.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()
        if not user:
            user = User(
                email=email,
                password_hash=get_password_hash(password),
                first_name=first_name,
                last_name=last_name,
            )
            session.add(user)
            await session.flush()
            print(f"Utilisateur {email} créé.")
        else:
            print(f"Utilisateur {email} existant, ajout en tant que MANAGER.")

        result = await session.execute(
            select(OrganizationMember).where(
                OrganizationMember.org_id == org.id,
                OrganizationMember.user_id == user.id,
            )
        )
        member = result.scalar_one_or_none()
        if member:
            if member.role == OrgMemberRole.MANAGER:
                print(f"L'utilisateur est déjà MANAGER dans {org_slug}.")
            else:
                member.role = OrgMemberRole.MANAGER
                await session.flush()
                print(f"Rôle mis à jour : MANAGER dans {org_slug}.")
        else:
            session.add(
                OrganizationMember(
                    user_id=user.id,
                    org_id=org.id,
                    role=OrgMemberRole.MANAGER,
                )
            )
            await session.flush()
            print(f"Ajouté comme MANAGER dans l'organisation '{org.name}' ({org_slug}).")

        await session.commit()


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Créer un compte manager (utilisateur + rôle MANAGER dans une organisation)"
    )
    parser.add_argument("--email", required=True, help="Email du compte")
    parser.add_argument("--password", required=True, help="Mot de passe")
    parser.add_argument("--first-name", required=True, help="Prénom")
    parser.add_argument("--last-name", required=True, help="Nom")
    parser.add_argument("--org-slug", required=True, help="Slug de l'organisation (ex: mon-org)")
    args = parser.parse_args()
    anyio.run(
        create_manager,
        args.email,
        args.password,
        args.first_name,
        args.last_name,
        args.org_slug,
    )


if __name__ == "__main__":
    main()
