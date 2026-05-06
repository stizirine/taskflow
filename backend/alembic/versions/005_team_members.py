"""Team members table

Revision ID: 005
Revises: 004
Create Date: 2026-03-09

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "005"
down_revision: Union[str, None] = "004"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
  op.create_table(
    "team_members",
    sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
    sa.Column("team_id", postgresql.UUID(as_uuid=True), nullable=False),
    sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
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
      ["team_id"],
      ["teams.id"],
      ondelete="CASCADE",
    ),
    sa.ForeignKeyConstraint(
      ["user_id"],
      ["users.id"],
      ondelete="CASCADE",
    ),
    sa.PrimaryKeyConstraint("id"),
  )
  op.create_index(
    "ix_team_members_team_user",
    "team_members",
    ["team_id", "user_id"],
    unique=True,
  )


def downgrade() -> None:
  op.drop_index("ix_team_members_team_user", table_name="team_members")
  op.drop_table("team_members")

