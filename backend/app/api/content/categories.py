from fastapi import APIRouter
from sqlalchemy import select

from app.api.content.common import DbSession, PUBLISHED
from app.models.entities import Category
from app.schemas.content import CategoryResponse

router = APIRouter()


@router.get("/categories", response_model=list[CategoryResponse])
def get_categories(db: DbSession):
    statement = (
        select(Category)
        .where(Category.status == PUBLISHED)
        .order_by(Category.name)
    )
    return db.scalars(statement).all()
