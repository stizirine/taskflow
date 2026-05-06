"""Invitations table and app admin flag

Revision ID: 003
Revises: 002
Create Date: 2026-02-25

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "003"
down_revision: Union[str, None] = "002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
  op.add_column(
      "users",
      sa.Column("is_app_admin", sa.Boolean(), nullable=False, server_default="false"),
  )

  # Réutiliser l’enum orgmemberrole déjà créé en 001 (organization_members)
  orgmemberrole_enum = postgresql.ENUM(
      "ADMIN", "MANAGER", "MEMBER", name="orgmemberrole", create_type=False
  )
  op.create_table(
      "invitations",
      sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
      sa.Column("email", sa.String(255), nullable=False),
      sa.Column("org_id", postgresql.UUID(as_uuid=True), nullable=False),
      sa.Column("role", orgmemberrole_enum, nullable=False),
      sa.Column("token", sa.String(255), nullable=False),
      sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
      sa.Column("accepted_at", sa.DateTime(timezone=True), nullable=True),
      sa.Column("created_by_id", postgresql.UUID(as_uuid=True), nullable=True),
      sa.Column(
          "created_at",
          sa.DateTime(timezone=True),
          server_default=sa.func.now(),
          nullable=True,
      ),
      sa.Column(
          "updated_at",
          sa.DateTime(timezone=True),
          server_default=sa.func.now(),
          nullable=True,
      ),
      sa.ForeignKeyConstraint(
          ["org_id"],
          ["organizations.id"],
          ondelete="CASCADE",
      ),
      sa.ForeignKeyConstraint(
          ["created_by_id"],
          ["users.id"],
          ondelete="SET NULL",
      ),
      sa.PrimaryKeyConstraint("id"),
  )
  op.create_index("ix_invitations_email", "invitations", ["email"], unique=False)
  op.create_index("ix_invitations_token", "invitations", ["token"], unique=True)


def downgrade() -> None:
  op.drop_index("ix_invitations_token", table_name="invitations")
  op.drop_index("ix_invitations_email", table_name="invitations")
  op.drop_table("invitations")
  op.drop_column("users", "is_app_admin")

