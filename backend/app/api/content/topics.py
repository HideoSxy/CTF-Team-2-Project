from uuid import UUID

from fastapi import APIRouter

from app.api.content.common import DbSession, not_found, visible_topics
from app.models.entities import Topic
from app.schemas.content import TopicResponse

router = APIRouter()


@router.get("/topics", response_model=list[TopicResponse])
def get_topics(category_id: UUID, db: DbSession):
    statement = (
        visible_topics()
        .where(Topic.category_id == category_id)
        .order_by(Topic.name)
    )
    return db.scalars(statement).all()


@router.get("/topics/{topic_id}", response_model=TopicResponse)
def get_topic(topic_id: UUID, db: DbSession):
    topic = db.scalar(visible_topics().where(Topic.id == topic_id))
    if topic is None:
        raise not_found("Topic not found")
    return topic
