"""Импорт учебных Markdown-материалов в таблицу materials.

Запускать из каталога backend:
    python import_materials.py

Для обычного полного импорта заданий и теории используйте import_all.py.
Материалы перечисляются в backend/materials/manifest.json.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path
from uuid import NAMESPACE_URL, UUID, uuid5

from pydantic import BaseModel, ConfigDict, Field, ValidationError
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models.entities import (
    Category,
    Challenge,
    Material,
    MaterialChallenge,
    Topic,
)


MATERIALS_DIR = Path(__file__).resolve().parent.parent / "materials"
MANIFEST_PATH = MATERIALS_DIR / "manifest.json"
SLUG_PATTERN = r"^[a-z0-9][a-z0-9-]{0,99}$"

# Убираем ссылки на локальные исходные файлы: они не доступны через API материалов.
# Текст подписи при этом остаётся в описании. Внешние HTTP(S)-ссылки сохраняются.
LOCAL_FILE_EXTENSIONS = {
    ".md", ".pdf", ".png", ".jpg", ".jpeg", ".gif", ".webp",
    ".wav", ".mp3", ".pcap", ".img", ".gz", ".zip", ".xz", ".txt",
}
MARKDOWN_LINK_RE = re.compile(r"(?<!!)\[([^\]]+)\]\(([^)]+)\)")
TITLE_RE = re.compile(r"^#\s+(.+?)\s*$")


class MaterialEntry(BaseModel):
    """Метаданные одной теоретической страницы."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    file: str = Field(min_length=1)
    category_slug: str = Field(pattern=SLUG_PATTERN)
    category_name: str = Field(min_length=1, max_length=150)
    topic_slug: str = Field(pattern=SLUG_PATTERN)
    topic_name: str = Field(min_length=1, max_length=150)
    challenge_slugs: list[str] = Field(default_factory=list)


class MaterialsManifest(BaseModel):
    """Список материалов, которые разрешено импортировать."""

    model_config = ConfigDict(extra="forbid")

    materials: list[MaterialEntry] = Field(min_length=1)


def _load_manifest() -> list[MaterialEntry]:
    """Читает и проверяет manifest.json."""
    if not MANIFEST_PATH.is_file():
        raise FileNotFoundError(
            f"Не найден файл манифеста теории: {MANIFEST_PATH}"
        )

    manifest = MaterialsManifest.model_validate_json(
        MANIFEST_PATH.read_text(encoding="utf-8-sig")
    )

    file_names = [entry.file for entry in manifest.materials]
    if len(file_names) != len(set(file_names)):
        raise ValueError("В manifest.json один Markdown-файл указан несколько раз")

    for entry in manifest.materials:
        if len(entry.challenge_slugs) != len(set(entry.challenge_slugs)):
            raise ValueError(
                f"В {entry.file} одна и та же связь с заданием указана несколько раз"
            )
        for slug in entry.challenge_slugs:
            if not re.fullmatch(SLUG_PATTERN, slug):
                raise ValueError(
                    f"Некорректный slug задания в {entry.file}: {slug}"
                )

    return manifest.materials


def _read_material(relative_file: str) -> tuple[str, str]:
    """Возвращает заголовок и текст Markdown, безопасно разрешая путь файла."""
    relative_path = Path(relative_file)
    if relative_path.is_absolute() or ".." in relative_path.parts:
        raise ValueError(f"Недопустимый путь к материалу: {relative_file}")
    if relative_path.suffix.lower() != ".md":
        raise ValueError(f"Материал должен быть Markdown-файлом: {relative_file}")

    path = (MATERIALS_DIR / relative_path).resolve()
    materials_root = MATERIALS_DIR.resolve()
    if not path.is_relative_to(materials_root):
        raise ValueError(f"Путь материала выходит за пределы materials/: {relative_file}")
    if not path.is_file():
        raise FileNotFoundError(f"Не найден Markdown-файл: {relative_file}")

    text = path.read_text(encoding="utf-8-sig")
    lines = text.splitlines()
    title_index = next(
        (index for index, line in enumerate(lines) if line.strip()),
        None,
    )
    if title_index is None:
        raise ValueError(f"Пустой Markdown-файл: {relative_file}")

    match = TITLE_RE.fullmatch(lines[title_index].strip())
    if match is None:
        raise ValueError(
            f"Первая непустая строка должна быть заголовком '# ...': {relative_file}"
        )

    title = match.group(1).strip()
    if not title or len(title) > 200:
        raise ValueError(f"Заголовок должен содержать от 1 до 200 символов: {relative_file}")

    # Заголовок хранится отдельно в materials.title, чтобы frontend не показывал его дважды.
    body_lines = lines[:title_index] + lines[title_index + 1 :]
    content_md = "\n".join(body_lines).strip()
    content_md = _remove_unavailable_local_links(content_md)
    if not content_md:
        raise ValueError(f"После заголовка отсутствует содержимое: {relative_file}")

    return title, content_md


def _remove_unavailable_local_links(content_md: str) -> str:
    """Оставляет подписи ссылок на локальные файлы, убирая неработающие URL."""
    def replace_link(match: re.Match[str]) -> str:
        label, target = match.group(1), match.group(2).strip()
        if target.startswith(("https://", "http://", "mailto:", "#")):
            return match.group(0)

        clean_target = target.split("#", maxsplit=1)[0].split("?", maxsplit=1)[0]
        if Path(clean_target).suffix.lower() in LOCAL_FILE_EXTENSIONS:
            return label
        return match.group(0)

    return MARKDOWN_LINK_RE.sub(replace_link, content_md)


def _get_or_create_category(
    db: Session,
    slug: str,
    name: str,
) -> Category:
    category = db.scalar(select(Category).where(Category.slug == slug))
    if category is None:
        category = Category(slug=slug, name=name, status="published")
        db.add(category)
        db.flush()
    elif category.status != "published":
        raise ValueError(f"Категория '{slug}' существует, но не опубликована")
    elif category.name != name:
        raise ValueError(
            f"Название категории '{slug}' в БД отличается от manifest.json: "
            f"'{category.name}' != '{name}'"
        )
    return category


def _get_or_create_topic(
    db: Session,
    category: Category,
    slug: str,
    name: str,
) -> Topic:
    topic = db.scalar(
        select(Topic).where(
            Topic.category_id == category.id,
            Topic.slug == slug,
        )
    )
    if topic is None:
        topic = Topic(
            category_id=category.id,
            slug=slug,
            name=name,
            status="published",
        )
        db.add(topic)
        db.flush()
    elif topic.status != "published":
        raise ValueError(f"Тема '{slug}' существует, но не опубликована")
    elif topic.name != name:
        raise ValueError(
            f"Название темы '{slug}' в БД отличается от manifest.json: "
            f"'{topic.name}' != '{name}'"
        )
    return topic


def _material_id(relative_file: str) -> UUID:
    """Стабильный ID не позволяет создавать дубликаты при повторном импорте."""
    normalized_path = Path(relative_file).as_posix()
    return uuid5(NAMESPACE_URL, f"ctf-workbench:materials/{normalized_path}")


def _sync_challenge_links(
    db: Session,
    material: Material,
    challenge_slugs: list[str],
) -> int:
    """Добавляет отсутствующие связи материала с опубликованными заданиями."""
    expected_ids: set[UUID] = set()

    for slug in challenge_slugs:
        challenge_id = uuid5(NAMESPACE_URL, f"ctf-workbench:challenges/{slug}")
        challenge = db.get(Challenge, challenge_id)
        if challenge is None or challenge.status != "published":
            raise ValueError(
                f"Задание '{slug}' не найдено или не опубликовано. "
                "Сначала импортируйте задания через import_all.py."
            )
        expected_ids.add(challenge_id)

    existing_ids = set(
        db.scalars(
            select(MaterialChallenge.challenge_id).where(
                MaterialChallenge.material_id == material.id
            )
        ).all()
    )

    added = 0
    for challenge_id in expected_ids - existing_ids:
        db.add(
            MaterialChallenge(
                material_id=material.id,
                challenge_id=challenge_id,
            )
        )
        added += 1

    return added


def import_materials(db: Session) -> int:
    """Импортирует все страницы из manifest.json в рамках текущей транзакции."""
    entries = _load_manifest()
    total = len(entries)
    print(f"\nНачинаем импорт {total} теоретических материалов...\n")

    for index, entry in enumerate(entries, start=1):
        title, content_md = _read_material(entry.file)
        category = _get_or_create_category(
            db,
            entry.category_slug,
            entry.category_name,
        )
        topic = _get_or_create_topic(
            db,
            category,
            entry.topic_slug,
            entry.topic_name,
        )

        material_id = _material_id(entry.file)
        material = db.get(Material, material_id)
        if material is None:
            material = Material(
                id=material_id,
                topic_id=topic.id,
                title=title,
                content_md=content_md,
                status="published",
            )
            db.add(material)
        else:
            material.topic_id = topic.id
            material.title = title
            material.content_md = content_md
            material.status = "published"

        db.flush()
        links_added = _sync_challenge_links(
            db,
            material,
            entry.challenge_slugs,
        )

        print(
            f"[{index:02}/{total:02}] {title}: успешно "
            f"(категория: {entry.category_slug}, тема: {entry.topic_slug}, "
            f"новых связей с заданиями: {links_added})"
        )

    print(f"\nГотово: обработано {total} теоретических материалов.")
    return total


def main() -> int:
    """Самостоятельный запуск импортёра только теоретических материалов."""
    try:
        with SessionLocal.begin() as db:
            import_materials(db)
    except (OSError, ValueError, ValidationError, SQLAlchemyError) as exc:
        print(
            "\nОШИБКА: импорт теории не выполнен. Изменения транзакции отменены.",
            file=sys.stderr,
        )
        print(f"{type(exc).__name__}: {exc}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
