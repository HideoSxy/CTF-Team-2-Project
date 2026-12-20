# CTF Workbench - Backend
Серверная часть платформы. 

Backend разрабатывается на Python с использованием FastAPI. Взаимодействие с Frontend осуществляется через REST API.

## Технологический стек
- Python 3.14
- FastAPI
- PostgreSQL
- SQLAlchemy
- Alembic
- Pydantic

## Локальный запуск

### Перейти в директорию backend/

`cd backend`

### Создать виртуальнок окружение
Требуется установленный Python 3.14.

 `py -3.14 -m venv .venv`

 ### Установить зависимости

 .\.venv\Scripts\python.exe -m pip install -e .

 ### Запустить FastAPI

 `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload`

 После запуска сервер доступен по адресу:

http://127.0.0.1:8000

Ожидаемый ответ:

{
  "status": "ok",
  "service": "ctf-workbench-backend"
}

# Настройка базы данных

Для работы Backend требуется PostgreSQL

Локальныее параметры:
``` text 
База данных: ctf_workbench
Пользователь: ctf_app
Порт: 5432
``` 
Создайте роль и базу данных в PostgreSQL, если они ещё не существуют.

Создайте файл .env в папке backend/ по примеру .env.example и укажите собственные параметры подключения. Файл .env не добавляется в Git

# Применение миграций

Находясь в папке backend/, выполните:
```powershell 
.\.venv\Scripts\python.exe -m alembic upgrade head
 ```
Команда создаёт или обновляет таблицы до актуальной версии схемы.

Для просмотра таблиц можно использовать psql:

```powershell
psql -U ctf_app -h localhost -d ctf_workbench 
\dt 
```

Текущая версия схемы содержит 10 основных таблиц платформы: users, categories, topics, materials, challenges, material_challenges, challenge_files, material_progress, submissions, solves.

Новые изменения структуры БД вносятся через SQLAlchemy-модели и отдельные миграции Alembic. Уже применённые и опубликованные миграции не редактируем без согласования.

# API контента

Публичные read-only ручки (без авторизации), префикс `/api/v1`:

| Метод | Путь | Что возвращает |
| --- | --- | --- |
| GET | `/categories` | Опубликованные категории |
| GET | `/topics?category_id=<uuid>` | Опубликованные темы категории |
| GET | `/topics/{topic_id}` | Тема по id |
| GET | `/materials?topic_id=<uuid>&limit=&offset=` | Список опубликованных материалов |
| GET | `/materials/{material_id}` | Материал с `content_md` и связанными заданиями |
| GET | `/challenges?topic_id=<uuid>&limit=&offset=` | Каталог опубликованных заданий |
| GET | `/challenges/{challenge_id}` | Задание с описанием, файлами и связанными материалами |

Правила:

- пользователю видно только опубликованное (`status = 'published'`), причём и сама сущность,
  и её родители (тема, категория) тоже должны быть опубликованы;
- черновик или сущность со скрытым родителем отдают `404`;
- списки материалов и заданий пагинируются: `limit` от 1 до 100 (по умолчанию 20),
  `offset` от 0; ответ имеет вид `{"items": [...], "total": N, "limit": 20, "offset": 0}`;
- `flag_digest` и `storage_key` никогда не попадают в публичные ответы.

# Тесты

Нужна запущенная PostgreSQL с применёнными миграциями: тесты работают с реальной БД
и откатывают свои изменения после каждого теста.

```powershell
.\.venv\Scripts\python.exe -m pip install -e ".[dev]"
.\.venv\Scripts\python.exe -m pytest ..\tests -q
```