"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-06-20 00:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


# task_category = sa.Enum(
#     "YEARLY", "MONTHLY", "WEEKLY", "DAILY", "MUST_DO_DAILY",
#     name="task_category",
# )
task_category = sa.Enum(
    "YEARLY",
    "MONTHLY",
    "WEEKLY",
    "DAILY",
    "MUST_DO_DAILY",
    name="task_category",
    create_type=False,
)
task_status = sa.Enum("PENDING", "COMPLETED", name="task_status")
task_priority = sa.Enum("HIGH", "MEDIUM", "LOW", name="task_priority")


def upgrade() -> None:
    # bind = op.get_bind()
    # task_category.create(bind, checkfirst=True)
    # task_status.create(bind, checkfirst=True)
    # task_priority.create(bind, checkfirst=True)

    op.create_table(
        "tasks",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("category", task_category, nullable=False),
        sa.Column("status", task_status, nullable=False, server_default="PENDING"),
        sa.Column("priority", task_priority, nullable=False, server_default="MEDIUM"),
        sa.Column("year", sa.Integer(), nullable=False),
        sa.Column("month", sa.Integer(), nullable=True),
        sa.Column("week_start", sa.Date(), nullable=True),
        sa.Column(
            "parent_id",
            sa.String(length=36),
            sa.ForeignKey("tasks.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("due_date", sa.Date(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "completions",
            sa.ARRAY(sa.Date()),
            nullable=False,
            server_default="{}",
        ),
    )
    op.create_index("ix_tasks_category", "tasks", ["category"])
    op.create_index("ix_tasks_status", "tasks", ["status"])
    op.create_index("ix_tasks_year", "tasks", ["year"])
    op.create_index("ix_tasks_month", "tasks", ["month"])
    op.create_index("ix_tasks_parent_id", "tasks", ["parent_id"])


def downgrade() -> None:
    op.drop_index("ix_tasks_parent_id", table_name="tasks")
    op.drop_index("ix_tasks_month", table_name="tasks")
    op.drop_index("ix_tasks_year", table_name="tasks")
    op.drop_index("ix_tasks_status", table_name="tasks")
    op.drop_index("ix_tasks_category", table_name="tasks")
    op.drop_table("tasks")

    bind = op.get_bind()
    task_priority.drop(bind, checkfirst=True)
    task_status.drop(bind, checkfirst=True)
    task_category.drop(bind, checkfirst=True)
