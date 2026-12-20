from typing import Annotated

from fastapi import Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import Category, Challenge, Material, Topic

PUBLISHED = "published"

DbSession = Annotated[Session, Depends(get_db)]
PageLimit = Annotated[int, Query(ge=1, le=100, description="Размер страницы (1-100)")]
PageOffset = Annotated[int, Query(ge=0, description="Смещение от начала списка")]


def visible_topics():
    return (
        select(Topic)
        .join(Category, Topic.category_id == Category.id)
        .where(Topic.status == PUBLISHED, Category.status == PUBLISHED)
    )


def visible_materials():
    return (
        select(Material)
        .join(Topic, Material.topic_id == Topic.id)
        .join(Category, Topic.category_id == Category.id)
        .where(
            Material.status == PUBLISHED,
            Topic.status == PUBLISHED,
            Category.status == PUBLISHED,
        )
    )


def visible_challenges():
    return (
        select(Challenge)
        .join(Topic, Challenge.topic_id == Topic.id)
        .join(Category, Topic.category_id == Category.id)
        .where(
            Challenge.status == PUBLISHED,
            Topic.status == PUBLISHED,
            Category.status == PUBLISHED,
        )
    )


def not_found(detail: str) -> HTTPException:
    return HTTPException(status.HTTP_404_NOT_FOUND, detail=detail)


def count_rows(db: Session, statement) -> int:
    subquery = statement.order_by(None).subquery()
    return db.scalar(select(func.count()).select_from(subquery)) or 0
