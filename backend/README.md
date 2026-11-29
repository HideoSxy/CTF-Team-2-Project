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

