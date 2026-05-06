"""Projects and teams tables

Revision ID: 004
Revises: 003
Create Date: 2026-03-09

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "004"
down_revision: Union[str, None] = "003"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
  op.create_table(
    "projects",
    sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
    sa.Column("name", sa.String(length=255), nullable=False),
    sa.Column("key", sa.String(length=20), nullable=False),
    sa.Column("description", sa.Text(), nullable=True),
    sa.Column("is_archived", sa.Boolean(), nullable=False, server_default="false"),
    sa.Column("owner_id", postgresql.UUID(as_uuid=True), nullable=False),
    sa.Column("org_id", postgresql.UUID(as_uuid=True), nullable=True),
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
      ["owner_id"],
      ["users.id"],
      ondelete="CASCADE",
    ),
    sa.ForeignKeyConstraint(
      ["org_id"],
      ["organizations.id"],
      ondelete="SET NULL",
    ),
    sa.PrimaryKeyConstraint("id"),
  )
  op.create_index("ix_projects_key", "projects", ["key"], unique=True)

  op.create_table(
    "teams",
    sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
    sa.Column("name", sa.String(length=255), nullable=False),
    sa.Column("description", sa.Text(), nullable=True),
    sa.Column("org_id", postgresql.UUID(as_uuid=True), nullable=True),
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
    sa.PrimaryKeyConstraint("id"),
  )


def downgrade() -> None:
  op.drop_table("teams")
  op.drop_index("ix_projects_key", table_name="projects")
  op.drop_table("projects")

