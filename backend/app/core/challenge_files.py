import re
from pathlib import Path

from app.core.config import BACKEND_DIR

CHALLENGES_DIR = BACKEND_DIR / "challenges"
SLUG_PATTERN = r"[a-z0-9][a-z0-9_-]{0,99}"


def public_file(storage_key: str) -> Path | None:
    """Resolve only a single public attachment inside a challenge package."""
    if not re.fullmatch(rf"{SLUG_PATTERN}/public/[\w-][\w. -]{{0,254}}", storage_key):
        return None
    path = CHALLENGES_DIR / storage_key
    if not path.is_file() or path.resolve() != path:
        return None
    return path
