import argparse
import asyncio
from typing import Optional

from sqlalchemy import select

from app.core.security import get_password_hash
from app.database import async_session_maker
from app.models.organization import Organization, OrganizationMember, OrgMemberRole
from app.models.user import User


async def create_user(
    email: str,
    password: str,
    first_name: str,
    last_name: str,
    is_app_admin: bool = False,
    org_slug: Optional[str] = None,
    org_role: Optional[OrgMemberRole] = None,
) -> None:
  """
  Crée (ou met à jour) un utilisateur et, si demandé, son rôle dans une organisation.
  """
  async with async_session_maker() as session:
    # Bcrypt ne supporte que 72 octets : on tronque pour éviter les erreurs.
    safe_password = password[:72]

    # Chercher un utilisateur existant
    result = await session.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if user:
      print(f"User {email} existe déjà, mise à jour des flags uniquement.")
      if is_app_admin and not user.is_app_admin:
        user.is_app_admin = True
    else:
      user = User(
        email=email,
        password_hash=get_password_hash(safe_password),
        first_name=first_name,
        last_name=last_name,
        is_app_admin=is_app_admin,
      )
      session.add(user)
      await session.flush()

    # Lier l'utilisateur à une organisation avec un rôle donné
    if org_slug and org_role:
      result_org = await session.execute(select(Organization).where(Organization.slug == org_slug))
      org = result_org.scalar_one_or_none()
      if not org:
        raise SystemExit(f"Organisation avec le slug '{org_slug}' introuvable.")

      result_member = await session.execute(
        select(OrganizationMember).where(
          OrganizationMember.user_id == user.id,
          OrganizationMember.org_id == org.id,
        )
      )
      membership = result_member.scalar_one_or_none()

      if membership:
        membership.role = org_role
        print(f"Membership mis à jour: {email} -> {org_slug} ({org_role.value}).")
      else:
        membership = OrganizationMember(
          user_id=user.id,
          org_id=org.id,
          role=org_role,
        )
        session.add(membership)
        print(f"Membership créé: {email} -> {org_slug} ({org_role.value}).")

    await session.commit()
    print(f"User {email} créé/mis à jour avec succès.")


def parse_args() -> argparse.Namespace:
  parser = argparse.ArgumentParser(
    description="Créer un utilisateur et éventuellement l'attacher à une organisation avec un rôle.",
  )
  parser.add_argument("--email", required=True, help="Email de l'utilisateur")
  parser.add_argument("--password", required=True, help="Mot de passe initial")
  parser.add_argument("--first-name", required=True, help="Prénom")
  parser.add_argument("--last-name", required=True, help="Nom")
  parser.add_argument(
    "--app-admin",
    action="store_true",
    help="Marquer l'utilisateur comme admin applicatif (is_app_admin=true).",
  )
  parser.add_argument(
    "--org-slug",
    help="Slug de l'organisation à laquelle rattacher l'utilisateur (optionnel).",
  )
  parser.add_argument(
    "--org-role",
    choices=[r.name for r in OrgMemberRole],
    help="Rôle dans l'organisation (ADMIN, MANAGER, MEMBER). Requiert --org-slug.",
  )
  return parser.parse_args()


def main() -> None:
  args = parse_args()

  org_role = OrgMemberRole[args.org_role] if args.org_role else None
  if args.org_slug and not org_role:
    raise SystemExit("Vous devez fournir --org-role lorsque vous utilisez --org-slug.")

  asyncio.run(
    create_user(
      email=args.email,
      password=args.password,
      first_name=args.first_name,
      last_name=args.last_name,
      is_app_admin=bool(args.app_admin),
      org_slug=args.org_slug,
      org_role=org_role,
    )
  )


if __name__ == "__main__":
  main()

