from fastapi.testclient import TestClient
from app.main import app


def test_register_short_username(client):
    data = {
        "username": "ab",
        "email": "test@example.com",
        "password": "testPassword!",
    }

    response = client.post("/api/v1/auth/register", json=data)
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", "username"]
    assert response.json()["detail"][0]["type"] == "string_too_short"


def test_register_invalid_email(client):
    data = {
        "username": "testuser",
        "email": "not-an-email",
        "password": "testPassword!",
    }
    response = client.post("/api/v1/auth/register", json=data)
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", "email"]
    assert response.json()["detail"][0]["type"] == "value_error"

def test_register_missing_password(client):
    data = {
        "username": "testuser",
        "email": "test@example.com",
    }
    response = client.post("/api/v1/auth/register", json=data)
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", "password"]
    assert response.json()["detail"][0]["type"] == "missing"

    