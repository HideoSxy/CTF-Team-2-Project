"""Make user names and emails unique regardless of case."""

import sqlalchemy as sa
from alembic import op

revision = "91f1a0d4c622"
down_revision = "4fdf11177dec"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_index(
        "uq_users_username_ci", "users", [sa.text("lower(username)")], unique=True
    )
    op.create_index(
        "uq_users_email_ci", "users", [sa.text("lower(email)")], unique=True
    )
    op.drop_constraint("users_username_key", "users", type_="unique")
    op.drop_constraint("users_email_key", "users", type_="unique")


def downgrade() -> None:
    op.create_unique_constraint("users_username_key", "users", ["username"])
    op.create_unique_constraint("users_email_key", "users", ["email"])
    op.drop_index("uq_users_username_ci", table_name="users")
    op.drop_index("uq_users_email_ci", table_name="users")
