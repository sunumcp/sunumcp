"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-12-12
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "publishers",
        sa.Column("id", sa.String(length=64), primary_key=True),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("kind", sa.String(length=32), nullable=False),
        sa.Column("github_login", sa.String(length=100)),
        sa.Column("verified", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_table(
        "servers",
        sa.Column("id", sa.String(length=128), primary_key=True),
        sa.Column("name", sa.String(length=128), nullable=False, unique=True),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("country", sa.String(length=8), nullable=False),
        sa.Column("languages", postgresql.JSONB(), nullable=False),
        sa.Column("server_type", sa.String(length=32), nullable=False),
        sa.Column("license", sa.String(length=64)),
        sa.Column("repository", sa.String(length=500)),
        sa.Column("hosted_by_hub", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("remote_url", sa.String(length=500)),
        sa.Column("publisher_id", sa.String(length=64), sa.ForeignKey("publishers.id"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )
    op.create_index("ix_servers_category", "servers", ["category"])
    op.create_index("ix_servers_country", "servers", ["country"])
    op.create_table(
        "versions",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("server_id", sa.String(length=128), sa.ForeignKey("servers.id"), nullable=False),
        sa.Column("version", sa.String(length=32), nullable=False),
        sa.Column("commit_sha", sa.String(length=64)),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("verification", sa.String(length=32), nullable=False),
        sa.Column("scan_summary", sa.Text()),
        sa.Column("is_latest", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
        sa.UniqueConstraint("server_id", "version", name="uq_server_version"),
    )
    op.create_index("ix_versions_server_id", "versions", ["server_id"])
    op.create_table(
        "tools",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("version_id", sa.Integer(), sa.ForeignKey("versions.id"), nullable=False),
        sa.Column("name", sa.String(length=128), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("read_only", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("input_schema", postgresql.JSONB(), nullable=False),
    )
    op.create_index("ix_tools_version_id", "tools", ["version_id"])
    op.create_table(
        "requests",
        sa.Column("id", sa.String(length=64), primary_key=True),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("votes", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()")),
    )


def downgrade() -> None:
    op.drop_table("requests")
    op.drop_table("tools")
    op.drop_table("versions")
    op.drop_table("servers")
    op.drop_table("publishers")
