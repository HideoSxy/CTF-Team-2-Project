"""Массовый импорт подготовленных CTF-заданий в базу данных.

Запускать из каталога backend с активированным виртуальным окружением проекта:
    python import_all.py

Все задания импортируются в рамках одной транзакции. Если импорт хотя бы
одного задания завершится ошибкой, изменения всей операции будут отменены.
"""

from __future__ import annotations

import sys

from sqlalchemy.exc import SQLAlchemyError

from app.core.database import SessionLocal
from app.import_challenges import import_challenge


# Список slug должен соответствовать каталогам заданий в backend/challenges/.
# При добавлении нового задания внесите сюда его slug из challenge.json.
CHALLENGE_SLUGS: tuple[str, ...] = (
    "crypto-01-encodings",
    "crypto-02-rsa",
    "crypto-03-layered",
    "stego-01-metadata",
    "stego-02-lsb",
    "stego-03-audio",
    "misc-01-sstv",
    "misc-02-spectrogram",
    "misc-04-weird-file",
    "network-05-five-pieces",
    "network-06-route",
    "reverse-b1-strings",
    "reverse-b2-xor",
    "reverse-b3-gdb",
    "osint-real-01-gutenberg",
    "osint-real-02-geo",
    "geoint-01-webcam",
    "forensics-01-postcard",
    "forensics-02-bad-header",
    "forensics-03-courier",
    "forensics-04-memory",
    "forensics-05-two-pieces",
    "forensics-06-terminal",
)


def main() -> int:
    """Импортирует все задания из списка и возвращает код завершения."""
    challenge_count = len(CHALLENGE_SLUGS)
    print(f"Начинаем импорт {challenge_count} CTF-заданий...\n")

    try:
        # Используем одну транзакцию для всего списка.
        # Если любое задание не импортируется, SQLAlchemy отменит все изменения.
        with SessionLocal.begin() as db:
            for index, slug in enumerate(CHALLENGE_SLUGS, start=1):
                challenge_id = import_challenge(db, slug)
                print(
                    f"[{index:02}/{challenge_count:02}] "
                    f"{slug}: успешно (ID: {challenge_id})"
                )

    except (OSError, ValueError, SQLAlchemyError) as exc:
        # Ожидаемые ошибки импорта выводим в консоль и завершаем программу с кодом 1.
        print(
            "\nОШИБКА: импорт не выполнен. Изменения транзакции отменены.",
            file=sys.stderr,
        )
        print(f"{type(exc).__name__}: {exc}", file=sys.stderr)
        return 1

    except Exception as exc:
        # Неожиданные ошибки тоже не скрываем: выводим исключение и traceback.
        print(
            "\nНЕОЖИДАННАЯ ОШИБКА: импорт прерван. "
            "Изменения транзакции отменены.",
            file=sys.stderr,
        )
        print(f"{type(exc).__name__}: {exc}", file=sys.stderr)
        raise

    print(f"\nГотово: все {challenge_count} заданий успешно импортированы.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
