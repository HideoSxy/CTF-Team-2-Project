from uuid import UUID
from pydantic import BaseModel, ConfigDict

class CategoryResponse(BaseModel):
    id: UUID
    slug: str
    name: str

    model_config = ConfigDict(from_attributes=True)

class TopicResponsse(BaseModel):
    id: UUID
    category_id: UUID
    slug: str
    name: str

    model_config = ConfigDict(from_attributes=True)