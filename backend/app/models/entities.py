
import uuid
from datetime import datetime

from sqlalchemy import (
    Index,
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


def uuid_pk():
    return mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )


# 1. Пользователи
class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = uuid_pk()
    username: Mapped[str] = mapped_column(
        String(50)
    )
    email: Mapped[str] = mapped_column(
        String(254)
    )
    password_hash: Mapped[str] = mapped_column(Text)
    role: Mapped[str] = mapped_column(
        String(10), default="user", server_default="user"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    __table_args__ = (
        Index(
            "uq_users_username_ci",
            func.lower(username),
            unique=True,
        ),
        Index(
            "uq_users_email_ci",
            func.lower(email),
            unique=True,
        ),
        CheckConstraint(
            "role IN ('user', 'admin')",
            name="ck_users_role",
        ),
    )


# 2. Категории
class Category(Base):
    __tablename__ = "categories"

    id: Mapped[uuid.UUID] = uuid_pk()
    slug: Mapped[str] = mapped_column(
        String(100), unique=True
    )
    name: Mapped[str] = mapped_column(String(150))
    status: Mapped[str] = mapped_column(
        String(20), server_default="draft"
    )

    __table_args__ = (
        CheckConstraint(
            "status IN ('draft', 'published')",
            name="ck_categories_status",
        ),
    )


# 3. Темы
class Topic(Base):
    __tablename__ = "topics"

    id: Mapped[uuid.UUID] = uuid_pk()
    category_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("categories.id")
    )
    slug: Mapped[str] = mapped_column(String(100))
    name: Mapped[str] = mapped_column(String(150))
    status: Mapped[str] = mapped_column(
        String(20), server_default="draft"
    )

    __table_args__ = (
        UniqueConstraint(
            "category_id", "slug",
            name="uq_topics_category_slug",
        ),
        CheckConstraint(
            "status IN ('draft', 'published')",
            name="ck_topics_status",
        ),
    )


# 4. Теоретические материалы
class Material(Base):
    __tablename__ = "materials"

    id: Mapped[uuid.UUID] = uuid_pk()
    topic_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("topics.id")
    )
    title: Mapped[str] = mapped_column(String(200))
    content_md: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(
        String(20), server_default="draft"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    __table_args__ = (
        CheckConstraint(
            "status IN ('draft', 'published')",
            name="ck_materials_status",
        ),
    )


# 5. CTF-задания
class Challenge(Base):
    __tablename__ = "challenges"

    id: Mapped[uuid.UUID] = uuid_pk()
    topic_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("topics.id")
    )
    title: Mapped[str] = mapped_column(String(200))
    description_md: Mapped[str] = mapped_column(Text)
    difficulty: Mapped[str] = mapped_column(String(10))
    points: Mapped[int] = mapped_column(Integer)
    flag_digest: Mapped[str] = mapped_column(String(64))
    status: Mapped[str] = mapped_column(
        String(20), server_default="draft"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    __table_args__ = (
        CheckConstraint(
            "difficulty IN ('easy', 'medium', 'hard')",
            name="ck_challenges_difficulty",
        ),
        CheckConstraint(
            "status IN ('draft', 'published')",
            name="ck_challenges_status",
        ),
        CheckConstraint(
            "points >= 0",
            name="ck_challenges_points",
        ),
    )


# 6. Связь материалов и заданий
class MaterialChallenge(Base):
    __tablename__ = "material_challenges"

    material_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("materials.id"),
        primary_key=True,
    )
    challenge_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("challenges.id"),
        primary_key=True,
    )


# 7. Файлы CTF-заданий
class ChallengeFile(Base):
    __tablename__ = "challenge_files"

    id: Mapped[uuid.UUID] = uuid_pk()
    challenge_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("challenges.id")
    )
    filename: Mapped[str] = mapped_column(String(255))
    storage_key: Mapped[str] = mapped_column(
        Text, unique=True
    )
    content_type: Mapped[str] = mapped_column(String(100))
    size_bytes: Mapped[int] = mapped_column(BigInteger)

    __table_args__ = (
        CheckConstraint(
            "size_bytes >= 0",
            name="ck_challenge_files_size",
        ),
    )


# 8. Прогресс изучения теории
class MaterialProgress(Base):
    __tablename__ = "material_progress"

    id: Mapped[uuid.UUID] = uuid_pk()
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id")
    )
    material_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("materials.id")
    )
    completed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id", "material_id",
            name="uq_material_progress_user_material",
        ),
    )


# 9. Попытки отправки флагов
class Submission(Base):
    __tablename__ = "submissions"

    id: Mapped[uuid.UUID] = uuid_pk()
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id")
    )
    challenge_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("challenges.id")
    )
    is_correct: Mapped[bool] = mapped_column(Boolean)
    submitted_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


# 10. Первые правильные решения
class Solve(Base):
    __tablename__ = "solves"

    id: Mapped[uuid.UUID] = uuid_pk()
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id")
    )
    challenge_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("challenges.id")
    )
    submission_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("submissions.id"),
        unique=True,
    )
    points_awarded: Mapped[int] = mapped_column(Integer)
    solved_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id", "challenge_id",
            name="uq_solves_user_challenge",
        ),
        CheckConstraint(
            "points_awarded >= 0",
            name="ck_solves_points",
        ),
    )
