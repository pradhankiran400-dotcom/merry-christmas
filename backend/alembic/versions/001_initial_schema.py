"""Initial users and gifts schema

Revision ID: 001_initial_schema
Revises:
Create Date: 2026-12-24
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("display_name", sa.String(length=80), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "gifts",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("public_slug", sa.String(length=32), nullable=False),
        sa.Column("owner_code_hash", sa.String(length=255), nullable=False),
        sa.Column("product_type", sa.String(length=40), nullable=False),
        sa.Column("sender_name", sa.String(length=80), nullable=False),
        sa.Column("recipient_name", sa.String(length=80), nullable=True),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column("product_config", sa.JSON(), nullable=False),
        sa.Column("packaging_config", sa.JSON(), nullable=False),
        sa.Column("owner_id", sa.String(length=36), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["owner_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_gifts_public_slug", "gifts", ["public_slug"], unique=True)
    op.create_index("ix_gifts_product_type", "gifts", ["product_type"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_gifts_product_type", table_name="gifts")
    op.drop_index("ix_gifts_public_slug", table_name="gifts")
    op.drop_table("gifts")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
