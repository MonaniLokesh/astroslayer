"""Add bookings.google_event_id for Calendar write-back.

Revision ID: 0002
Revises: 0001
Create Date: 2026-11-14
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0002"
down_revision: Union[str, None] = "0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        alter table bookings
          add column if not exists google_event_id text;
        """
    )


def downgrade() -> None:
    op.execute(
        """
        alter table bookings
          drop column if exists google_event_id;
        """
    )
