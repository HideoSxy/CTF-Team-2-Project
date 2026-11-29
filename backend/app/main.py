from fastapi import FastAPI

app = FastAPI(
    title="CTF Workbench API",
    description="Backend образовательной CTF-платформы",
    version="0.1.0",
)


@app.get("/health", tags=["System"])
def health():
    return {
        "status": "ok",
        "service": "ctf-workbench-backend",
    }
