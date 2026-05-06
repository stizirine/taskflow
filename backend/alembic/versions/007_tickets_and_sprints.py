"""Tickets and sprints tables

Revision ID: 007
Revises: 006
Create Date: 2026-03-09

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "007"
down_revision: Union[str, None] = "006"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Explicitly create enums once, and prevent SQLAlchemy from
    # trying to recreate them implicitly via column definitions.
    sprint_status_enum = postgresql.ENUM(
        "PLANNED",
        "ACTIVE",
        "COMPLETED",
        name="sprintstatus",
        create_type=False,
    )
    sprint_status_enum.create(op.get_bind(), checkfirst=True)

    ticket_type_enum = postgresql.ENUM(
        "EPIC",
        "STORY",
        "TASK",
        "BUG",
        "SUBTASK",
        name="tickettype",
        create_type=False,
    )
    ticket_status_enum = postgresql.ENUM(
        "TODO",
        "IN_PROGRESS",
        "IN_REVIEW",
        "DONE",
        name="ticketstatus",
        create_type=False,
    )
    ticket_priority_enum = postgresql.ENUM(
        "HIGHEST",
        "HIGH",
        "MEDIUM",
        "LOW",
        "LOWEST",
        name="ticketpriority",
        create_type=False,
    )
    ticket_type_enum.create(op.get_bind(), checkfirst=True)
    ticket_status_enum.create(op.get_bind(), checkfirst=True)
    ticket_priority_enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "sprints",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("goal", sa.Text(), nullable=True),
        sa.Column("status", sprint_status_enum, nullable=False),
        sa.Column("start_date", sa.Date(), nullable=True),
        sa.Column("end_date", sa.Date(), nullable=True),
        sa.Column("order", sa.Integer(), nullable=False, server_default="0"),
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
            ["project_id"],
            ["projects.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_sprints_project_id_order", "sprints", ["project_id", "order"])

    op.create_table(
        "tickets",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("project_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("sprint_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("key", sa.String(length=50), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("type", ticket_type_enum, nullable=False),
        sa.Column("status", ticket_status_enum, nullable=False),
        sa.Column("priority", ticket_priority_enum, nullable=False),
        sa.Column("story_points", sa.Integer(), nullable=True),
        sa.Column("assignee_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("reporter_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("epic_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("parent_ticket_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("due_date", sa.DateTime(timezone=True), nullable=True),
        sa.Column("position", sa.Integer(), nullable=False, server_default="0"),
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
            ["project_id"],
            ["projects.id"],
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["sprint_id"],
            ["sprints.id"],
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["assignee_id"],
            ["users.id"],
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["reporter_id"],
            ["users.id"],
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["epic_id"],
            ["tickets.id"],
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["parent_ticket_id"],
            ["tickets.id"],
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_tickets_key", "tickets", ["key"], unique=True)
    op.create_index(
        "ix_tickets_project_sprint",
        "tickets",
        ["project_id", "sprint_id"],
    )


def downgrade() -> None:
    op.drop_index("ix_tickets_project_sprint", table_name="tickets")
    op.drop_index("ix_tickets_key", table_name="tickets")
    op.drop_table("tickets")

    op.drop_index("ix_sprints_project_id_order", table_name="sprints")
    op.drop_table("sprints")

    op.execute("DROP TYPE IF EXISTS ticketpriority")
    op.execute("DROP TYPE IF EXISTS ticketstatus")
    op.execute("DROP TYPE IF EXISTS tickettype")
    op.execute("DROP TYPE IF EXISTS sprintstatus")

