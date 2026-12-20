from hashlib import sha256
from types import SimpleNamespace
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.core.database import engine, get_db
from app.core.challenge_files import public_file
from app.import_challenges import import_challenge
from app.main import app
from app.models.entities import (
    Category,
    Challenge,
    ChallengeFile,
    Material,
    MaterialChallenge,
    MaterialProgress,
    Solve,
    Submission,
    Topic,
)


@pytest.fixture
def db():
    connection = engine.connect()
    transaction = connection.begin()
    session = Session(bind=connection, join_transaction_mode="create_savepoint")
    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()


@pytest.fixture
def seeded(db):
    for model in (
        Solve,
        Submission,
        MaterialProgress,
        MaterialChallenge,
        ChallengeFile,
        Material,
        Challenge,
        Topic,
        Category,
    ):
        db.execute(delete(model))

    web = Category(slug="web", name="Web", status="published")
    forensics = Category(slug="forensics", name="Forensics", status="published")
    draft_category = Category(slug="draft-category", name="Draft", status="draft")
    db.add_all([web, forensics, draft_category])
    db.flush()

    web_topic = Topic(
        category_id=web.id, slug="web-basics", name="Основы веба", status="published"
    )
    draft_topic = Topic(
        category_id=web.id, slug="web-draft", name="Черновик", status="draft"
    )
    topic_in_draft_category = Topic(
        category_id=draft_category.id,
        slug="hidden-topic",
        name="Тема в черновой категории",
        status="published",
    )
    forensics_topic = Topic(
        category_id=forensics.id, slug="pcap", name="Анализ трафика", status="published"
    )
    db.add_all([web_topic, draft_topic, topic_in_draft_category, forensics_topic])
    db.flush()

    m_http = Material(
        topic_id=web_topic.id,
        title="HTTP: запрос и ответ",
        content_md="# HTTP",
        status="published",
    )
    m_cookies = Material(
        topic_id=web_topic.id,
        title="Cookies и сессии",
        content_md="# Cookies",
        status="published",
    )
    m_draft = Material(
        topic_id=web_topic.id, title="Черновик лекции", content_md="# Draft", status="draft"
    )
    m_draft_topic = Material(
        topic_id=draft_topic.id,
        title="Материал в черновой теме",
        content_md="# Draft topic",
        status="published",
    )
    m_hidden = Material(
        topic_id=topic_in_draft_category.id,
        title="Материал в черновой категории",
        content_md="# Hidden",
        status="published",
    )
    m_pcap = Material(
        topic_id=forensics_topic.id,
        title="Чтение pcap",
        content_md="# PCAP",
        status="published",
    )
    db.add_all([m_http, m_cookies, m_draft, m_draft_topic, m_hidden, m_pcap])
    db.flush()

    c_sqli = Challenge(
        topic_id=web_topic.id,
        title="Лишняя кавычка",
        description_md="Найди инъекцию",
        difficulty="easy",
        points=100,
        flag_digest="a" * 64,
        status="published",
    )
    c_xss = Challenge(
        topic_id=web_topic.id,
        title="Отражённый XSS",
        description_md="Обойди фильтр",
        difficulty="medium",
        points=200,
        flag_digest="b" * 64,
        status="published",
    )
    c_draft = Challenge(
        topic_id=web_topic.id,
        title="Черновик задания",
        description_md="Скоро",
        difficulty="easy",
        points=50,
        flag_digest="c" * 64,
        status="draft",
    )
    c_draft_topic = Challenge(
        topic_id=draft_topic.id,
        title="Задание в черновой теме",
        description_md="Скоро",
        difficulty="easy",
        points=50,
        flag_digest="d" * 64,
        status="published",
    )
    c_hidden = Challenge(
        topic_id=topic_in_draft_category.id,
        title="Задание в черновой категории",
        description_md="Скоро",
        difficulty="easy",
        points=50,
        flag_digest="e" * 64,
        status="published",
    )
    c_pcap = Challenge(
        topic_id=forensics_topic.id,
        title="Скрытый файл",
        description_md="Найди файл в трафике",
        difficulty="easy",
        points=150,
        flag_digest="f" * 64,
        status="published",
    )
    db.add_all([c_sqli, c_xss, c_draft, c_draft_topic, c_hidden, c_pcap])
    db.flush()

    db.add_all(
        [
            MaterialChallenge(material_id=m_http.id, challenge_id=c_sqli.id),
            MaterialChallenge(material_id=m_http.id, challenge_id=c_xss.id),
            MaterialChallenge(material_id=m_cookies.id, challenge_id=c_xss.id),
            MaterialChallenge(material_id=m_cookies.id, challenge_id=c_draft.id),
            MaterialChallenge(material_id=m_hidden.id, challenge_id=c_hidden.id),
        ]
    )
    db.add(
        ChallengeFile(
            challenge_id=c_sqli.id,
            filename="dump.sql",
            storage_key="challenges/sqli/dump.sql",
            content_type="application/sql",
            size_bytes=2048,
        )
    )
    db.add(
        ChallengeFile(
            challenge_id=c_draft.id,
            filename="draft.bin",
            storage_key="challenges/draft/draft.bin",
            content_type="application/octet-stream",
            size_bytes=10,
        )
    )
    db.flush()

    return SimpleNamespace(
        categories={"web": web, "forensics": forensics, "draft": draft_category},
        topics={
            "web": web_topic,
            "draft": draft_topic,
            "hidden": topic_in_draft_category,
            "pcap": forensics_topic,
        },
        materials={
            "http": m_http,
            "cookies": m_cookies,
            "draft": m_draft,
            "draft_topic": m_draft_topic,
            "hidden": m_hidden,
            "pcap": m_pcap,
        },
        challenges={
            "sqli": c_sqli,
            "xss": c_xss,
            "draft": c_draft,
            "draft_topic": c_draft_topic,
            "hidden": c_hidden,
            "pcap": c_pcap,
        },
    )


@pytest.fixture
def content_client(db, seeded):
    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_db, None)


def test_import_and_download_stegsolve(db, content_client, seeded):
    task_id = import_challenge(db, "only-in-stegsolve")
    url = f"/api/v1/challenges/{task_id}"
    first = content_client.get(url).json()
    assert import_challenge(db, "only-in-stegsolve") == task_id
    assert content_client.get(url).json() == first
    assert first["title"] == "Только в StegSolve"
    assert first["difficulty"] == "easy"
    assert first["points"] == 100
    assert "flag_digest" not in first

    categories = content_client.get("/api/v1/categories").json()
    misc, = [c for c in categories if c["slug"] == "misc"]
    topic, = content_client.get(f"/api/v1/topics?category_id={misc['id']}").json()
    page = content_client.get(f"/api/v1/challenges?topic_id={topic['id']}").json()
    assert page["total"] == 1
    assert page["items"][0]["id"] == str(task_id)
    attachment, = first["files"]
    assert "storage_key" not in attachment
    assert attachment["filename"] == "image.png"
    file_url = f"{url}/files/{attachment['id']}"
    response = content_client.get(file_url)
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"
    assert "attachment" in response.headers["content-disposition"]
    assert len(response.content) == attachment["size_bytes"]
    assert sha256(response.content).hexdigest() == (
        "5cf2416a214300e5c7aaedd760eff77a0152a36cd7447ac0c71821046a5d9e8f"
    )
    wrong_task = seeded.challenges["sqli"].id
    assert content_client.get(f"/api/v1/challenges/{wrong_task}/files/{attachment['id']}").status_code == 404

    challenge = db.get(Challenge, task_id)
    section = db.get(Topic, challenge.topic_id)
    for entity in (challenge, section, db.get(Category, section.category_id)):
        entity.status = "draft"
        db.flush()
        assert content_client.get(file_url).status_code == 404
        with pytest.raises(ValueError):
            import_challenge(db, "only-in-stegsolve")
        entity.status = "published"
        db.flush()


@pytest.mark.parametrize("key", [
    "only-in-stegsolve/challenge.json",
    "only-in-stegsolve/public/../challenge.json",
    "../.env",
    "only-in-stegsolve/public/missing.png",
])
def test_only_public_challenge_attachments(key):
    assert public_file(key) is None


def test_categories_hide_drafts_and_sort_by_name(content_client):
    response = content_client.get("/api/v1/categories")

    assert response.status_code == 200
    data = response.json()
    assert [item["slug"] for item in data] == ["forensics", "web"]
    assert set(data[0]) == {"id", "slug", "name"}


def test_topics_filtered_by_category_and_visibility(content_client, seeded):
    response = content_client.get(
        "/api/v1/topics", params={"category_id": seeded.categories["web"].id}
    )
    assert response.status_code == 200
    assert [item["slug"] for item in response.json()] == ["web-basics"]

    response = content_client.get(
        "/api/v1/topics", params={"category_id": seeded.categories["draft"].id}
    )
    assert response.status_code == 200
    assert response.json() == []

    response = content_client.get(
        "/api/v1/topics", params={"category_id": seeded.categories["forensics"].id}
    )
    assert [item["slug"] for item in response.json()] == ["pcap"]


def test_topic_detail_and_hidden_topics(content_client, seeded):
    visible = content_client.get(f"/api/v1/topics/{seeded.topics['web'].id}")
    assert visible.status_code == 200
    assert visible.json()["slug"] == "web-basics"
    assert set(visible.json()) == {"id", "category_id", "slug", "name"}

    for hidden in ("draft", "hidden"):
        response = content_client.get(f"/api/v1/topics/{seeded.topics[hidden].id}")
        assert response.status_code == 404
        assert response.json() == {"detail": "Topic not found"}

    assert content_client.get(f"/api/v1/topics/{uuid4()}").status_code == 404
    assert content_client.get("/api/v1/topics/not-a-uuid").status_code == 422


def test_materials_pagination_and_visibility(content_client, seeded):
    response = content_client.get("/api/v1/materials")
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 3
    assert body["limit"] == 20
    assert body["offset"] == 0
    assert {item["id"] for item in body["items"]} == {
        str(seeded.materials["http"].id),
        str(seeded.materials["cookies"].id),
        str(seeded.materials["pcap"].id),
    }
    assert all("content_md" not in item for item in body["items"])
    assert set(body["items"][0]) == {"id", "topic_id", "title"}

    first_page = content_client.get("/api/v1/materials", params={"limit": 2, "offset": 0})
    second_page = content_client.get("/api/v1/materials", params={"limit": 2, "offset": 2})
    assert first_page.json()["total"] == 3
    assert len(first_page.json()["items"]) == 2
    assert len(second_page.json()["items"]) == 1
    assert first_page.json()["limit"] == 2
    assert second_page.json()["offset"] == 2

    by_topic = content_client.get(
        "/api/v1/materials", params={"topic_id": seeded.topics["web"].id}
    )
    assert by_topic.json()["total"] == 2
    assert {item["title"] for item in by_topic.json()["items"]} == {
        "HTTP: запрос и ответ",
        "Cookies и сессии",
    }

    for hidden_topic in ("draft", "hidden"):
        response = content_client.get(
            "/api/v1/materials", params={"topic_id": seeded.topics[hidden_topic].id}
        )
        assert response.json() == {"items": [], "total": 0, "limit": 20, "offset": 0}


def test_material_detail_exposes_content_and_visible_challenges(
    content_client, seeded
):
    response = content_client.get(f"/api/v1/materials/{seeded.materials['http'].id}")
    assert response.status_code == 200
    body = response.json()
    assert body["content_md"] == "# HTTP"
    assert [item["id"] for item in body["challenges"]] == [
        str(seeded.challenges["sqli"].id),
        str(seeded.challenges["xss"].id),
    ]
    assert set(body["challenges"][0]) == {
        "id",
        "topic_id",
        "title",
        "difficulty",
        "points",
    }

    response = content_client.get(
        f"/api/v1/materials/{seeded.materials['cookies'].id}"
    )
    assert [item["id"] for item in response.json()["challenges"]] == [
        str(seeded.challenges["xss"].id)
    ]

    for hidden in ("draft", "draft_topic", "hidden"):
        response = content_client.get(
            f"/api/v1/materials/{seeded.materials[hidden].id}"
        )
        assert response.status_code == 404
        assert response.json() == {"detail": "Material not found"}

    assert content_client.get(f"/api/v1/materials/{uuid4()}").status_code == 404


def test_challenges_list_pagination_and_hidden_fields(content_client, seeded):
    response = content_client.get("/api/v1/challenges")
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 3
    assert [item["id"] for item in body["items"]] == [
        str(seeded.challenges["sqli"].id),
        str(seeded.challenges["pcap"].id),
        str(seeded.challenges["xss"].id),
    ]
    for item in body["items"]:
        assert set(item) == {"id", "topic_id", "title", "difficulty", "points"}
        assert "flag_digest" not in item
        assert "description_md" not in item

    first_page = content_client.get("/api/v1/challenges", params={"limit": 1, "offset": 0})
    second_page = content_client.get("/api/v1/challenges", params={"limit": 1, "offset": 1})
    assert first_page.json()["total"] == 3
    assert first_page.json()["items"][0]["id"] == str(seeded.challenges["sqli"].id)
    assert second_page.json()["items"][0]["id"] == str(seeded.challenges["pcap"].id)

    by_topic = content_client.get(
        "/api/v1/challenges", params={"topic_id": seeded.topics["web"].id}
    )
    assert by_topic.json()["total"] == 2
    assert {item["title"] for item in by_topic.json()["items"]} == {
        "Лишняя кавычка",
        "Отражённый XSS",
    }


def test_challenge_detail_files_materials_and_secrets(content_client, seeded):
    response = content_client.get(
        f"/api/v1/challenges/{seeded.challenges['sqli'].id}"
    )
    assert response.status_code == 200
    body = response.json()
    assert body["description_md"] == "Найди инъекцию"
    assert body["difficulty"] == "easy"
    assert body["points"] == 100
    assert body["files"] == [
        {
            "id": body["files"][0]["id"],
            "filename": "dump.sql",
            "content_type": "application/sql",
            "size_bytes": 2048,
        }
    ]
    assert [item["id"] for item in body["materials"]] == [
        str(seeded.materials["http"].id)
    ]
    assert set(body["materials"][0]) == {"id", "topic_id", "title"}

    raw = response.text
    assert "flag_digest" not in body
    assert "a" * 64 not in raw
    assert "storage_key" not in raw
    assert "challenges/sqli/dump.sql" not in raw

    response = content_client.get(
        f"/api/v1/challenges/{seeded.challenges['xss'].id}"
    )
    assert {item["id"] for item in response.json()["materials"]} == {
        str(seeded.materials["http"].id),
        str(seeded.materials["cookies"].id),
    }

    for hidden in ("draft", "draft_topic", "hidden"):
        response = content_client.get(
            f"/api/v1/challenges/{seeded.challenges[hidden].id}"
        )
        assert response.status_code == 404
        assert response.json() == {"detail": "Challenge not found"}

    assert content_client.get(f"/api/v1/challenges/{uuid4()}").status_code == 404


@pytest.mark.parametrize(
    "resource", ["/api/v1/materials", "/api/v1/challenges"]
)
def test_pagination_parameters_validation(content_client, seeded, resource):
    assert content_client.get(resource, params={"limit": 0}).status_code == 422
    assert content_client.get(resource, params={"limit": 101}).status_code == 422
    assert content_client.get(resource, params={"offset": -1}).status_code == 422
    assert (
        content_client.get(resource, params={"limit": 100, "offset": 0}).status_code
        == 200
    )
