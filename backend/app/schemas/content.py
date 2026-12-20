from typing import Generic, TypeVar
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

T = TypeVar("T")


class ContentSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class CategoryResponse(ContentSchema):
    id: UUID
    slug: str
    name: str


class TopicResponse(ContentSchema):
    id: UUID
    category_id: UUID
    slug: str
    name: str


class MaterialSummary(ContentSchema):
    id: UUID
    topic_id: UUID
    title: str


class ChallengeSummary(ContentSchema):
    id: UUID
    topic_id: UUID
    title: str
    difficulty: str
    points: int


class MaterialDetail(MaterialSummary):
    content_md: str
    challenges: list[ChallengeSummary] = Field(default_factory=list)


class ChallengeFileResponse(ContentSchema):
    id: UUID
    filename: str
    content_type: str
    size_bytes: int


class ChallengeDetail(ChallengeSummary):
    description_md: str
    files: list[ChallengeFileResponse] = Field(default_factory=list)
    materials: list[MaterialSummary] = Field(default_factory=list)


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    limit: int
    offset: int
