"""Add team_id to invitations

Revision ID: 006
Revises: 005
Create Date: 2026-03-09

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "006"
down_revision: Union[str, None] = "005"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
  op.add_column(
    "invitations",
    sa.Column("team_id", postgresql.UUID(as_uuid=True), nullable=True),
  )
  op.create_foreign_key(
    "fk_invitations_team_id_teams",
    "invitations",
    "teams",
    ["team_id"],
    ["id"],
    ondelete="CASCADE",
  )


def downgrade() -> None:
  op.drop_constraint("fk_invitations_team_id_teams", "invitations", type_="foreignkey")
  op.drop_column("invitations", "team_id")

