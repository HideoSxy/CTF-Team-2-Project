from fastapi import FastAPI, Response, status
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.database import engine

app = FastAPI(
    title="CTF Workbench API",
    description="Backend образовательной CTF-платформы",
    version="0.1.0",
)


@app.get("/health", tags=["System"])
def health(response: Response):
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1;"))
        return {
        "status": "ok",
        "service": "ctf-workbench-backend",
        "database": "connected",
        }
    
    except SQLAlchemyError:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return {
                "status": "degraded",
                "service": "ctf-workbench-backend",
                "database": "disconnected",
                }

        
