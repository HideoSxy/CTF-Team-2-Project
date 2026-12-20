from datetime import datetime

from pydantic import BaseModel


class RatingEntry(BaseModel):
    rank: int
    username: str
    solved: int


class RatingResponse(BaseModel):
    top: list[RatingEntry]
    me: RatingEntry | None


class DifficultyStat(BaseModel):
    solved: int
    total: int


class TheoryStat(BaseModel):
    read: int
    total: int


class TopicsStat(BaseModel):
    in_progress: int
    total: int


class CategoryStat(BaseModel):
    name: str
    solved: int
    total: int


class HistoryItem(BaseModel):
    solved_at: datetime
    task: str
    topic: str
    difficulty: str


class ProfileResponse(BaseModel):
    username: str
    created_at: datetime
    solved: int
    total_tasks: int
    by_difficulty: dict[str, DifficultyStat]
    theory: TheoryStat
    topics: TopicsStat
    categories: list[CategoryStat]
    history: list[HistoryItem]
