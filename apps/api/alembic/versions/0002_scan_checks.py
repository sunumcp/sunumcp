"""store per-engine scan checks

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-13
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0002"
down_revision: Union[str, None] = "0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("versions", sa.Column("scan_checks", postgresql.JSONB(), nullable=True))


def downgrade() -> None:
    op.drop_column("versions", "scan_checks")
