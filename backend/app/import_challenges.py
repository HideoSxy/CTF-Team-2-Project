"""Publish local challenge packages with python -m app.import_challenges."""

import argparse
import mimetypes
import re
from typing import Literal
from uuid import NAMESPACE_URL, UUID, uuid5

from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.challenge_files import CHALLENGES_DIR, SLUG_PATTERN, public_file
from app.core.database import SessionLocal
from app.models.entities import Category, Challenge, ChallengeFile, Topic


class Section(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    slug: str = Field(pattern=rf"^{SLUG_PATTERN}$")
    name: str = Field(min_length=1, max_length=150)


class Package(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True, hide_input_in_errors=True)
    category: Section
    topic: Section
    title: str = Field(min_length=1, max_length=200)
    description_md: str = Field(min_length=1)
    difficulty: Literal["easy", "medium", "hard"]
    points: int = Field(ge=0, le=2_147_483_647, strict=True)
    flag_digest: str = Field(pattern=r"^[a-f0-9]{64}$", repr=False)
    files: list[str] = Field(default_factory=list)


def import_challenge(db: Session, slug: str) -> UUID:
    if not re.fullmatch(SLUG_PATTERN, slug):
        raise ValueError("Некорректное имя папки задания")
    manifest = CHALLENGES_DIR / slug / "challenge.json"
    if manifest.resolve() != manifest:
        raise ValueError("Ссылки на внешние пакеты не поддерживаются")
    data = Package.model_validate_json(manifest.read_bytes())
    if len(set(data.files)) != len(data.files):
        raise ValueError("Вложение указано дважды")
    attachments = {}
    for filename in data.files:
        key = f"{slug}/public/{filename}"
        path = public_file(key)
        if path is None:
            raise ValueError(f"Недоступное вложение: {filename}")
        attachments[key] = path

    category = db.scalar(select(Category).where(Category.slug == data.category.slug))
    if category is None:
        category = Category(**data.category.model_dump(), status="published")
        db.add(category)
        db.flush()
    if category.status != "published":
        raise ValueError("Категория находится в черновиках")

    topic = db.scalar(select(Topic).where(
        Topic.category_id == category.id, Topic.slug == data.topic.slug
    ))
    if topic is None:
        topic = Topic(category_id=category.id, **data.topic.model_dump(), status="published")
        db.add(topic)
        db.flush()
    if topic.status != "published":
        raise ValueError("Тема находится в черновиках")

    challenge_id = uuid5(NAMESPACE_URL, f"ctf-workbench:challenges/{slug}")
    challenge = db.get(Challenge, challenge_id)
    if challenge is None:
        challenge = Challenge(id=challenge_id, topic_id=topic.id, status="published")
        db.add(challenge)
    elif challenge.topic_id != topic.id or challenge.status != "published":
        raise ValueError("Задание скрыто или привязано к другой теме")
    challenge.title = data.title
    challenge.description_md = data.description_md
    challenge.difficulty = data.difficulty
    challenge.points = data.points
    challenge.flag_digest = data.flag_digest
    db.flush()

    existing = {f.storage_key: f for f in db.scalars(
        select(ChallengeFile).where(ChallengeFile.challenge_id == challenge_id)
    )}
    for key, path in attachments.items():
        file = existing.pop(key, None)
        if file is None:
            file = ChallengeFile(challenge_id=challenge_id, storage_key=key)
            db.add(file)
        file.filename = path.name
        file.content_type = mimetypes.guess_file_type(path)[0] or "application/octet-stream"
        file.size_bytes = path.stat().st_size
    for stale in existing.values():
        if stale.storage_key.startswith(f"{slug}/public/"):
            db.delete(stale)
    db.flush()
    return challenge_id


def main():
    parser = argparse.ArgumentParser(description="Загрузить задание из backend/challenges")
    parser.add_argument("slug", help="Имя папки задания")
    args = parser.parse_args()
    try:
        with SessionLocal.begin() as db:
            challenge_id = import_challenge(db, args.slug)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    print(f"{args.slug}: /api/v1/challenges/{challenge_id}")


if __name__ == "__main__":
    main()
