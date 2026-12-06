from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import Category
from app.models.entities import Topic
from app.schemas.content import CategoryResponse
from app.schemas.content import TopicResponsse


from uuid import UUID

router = APIRouter(tags=["Content"])

@router.get("/categories", response_model=list[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    statement = (
        select(Category)
        .where(Category.status == "published")
        .order_by(Category.name)
    )

    categories = db.scalars(statement).all()
    return categories

@router.get("/topics", response_model=list[TopicResponsse])
def get_topics(category_id: UUID, db: Session = Depends(get_db)):
    statement = (
        select(Topic)
        .where(
            Topic.category_id == category_id,
            Topic.status == "published",
        )
        .order_by(Topic.name)
    )
    return db.scalars(statement).all()