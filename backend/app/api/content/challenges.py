from uuid import UUID

from fastapi import APIRouter
from fastapi.responses import FileResponse
from sqlalchemy import select

from app.api.content.common import (
    DbSession,
    PageLimit,
    PageOffset,
    count_rows,
    not_found,
    visible_challenges,
    visible_materials,
)
from app.core.challenge_files import public_file
from app.models.entities import Challenge, ChallengeFile, Material, MaterialChallenge
from app.schemas.content import (
    ChallengeDetail,
    ChallengeFileResponse,
    ChallengeSummary,
    MaterialSummary,
    Page,
)

router = APIRouter()


@router.get("/challenges", response_model=Page[ChallengeSummary])
def get_challenges(
    db: DbSession,
    topic_id: UUID | None = None,
    limit: PageLimit = 20,
    offset: PageOffset = 0,
):
    statement = visible_challenges()
    if topic_id is not None:
        statement = statement.where(Challenge.topic_id == topic_id)

    total = count_rows(db, statement)
    challenges = db.scalars(
        statement.order_by(Challenge.points, Challenge.title, Challenge.id)
        .limit(limit)
        .offset(offset)
    ).all()

    return Page[ChallengeSummary](
        items=[ChallengeSummary.model_validate(item) for item in challenges],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get("/challenges/{challenge_id}", response_model=ChallengeDetail)
def get_challenge(challenge_id: UUID, db: DbSession):
    challenge = db.scalar(
        visible_challenges().where(Challenge.id == challenge_id)
    )
    if challenge is None:
        raise not_found("Challenge not found")

    files = db.scalars(
        select(ChallengeFile)
        .where(ChallengeFile.challenge_id == challenge.id)
        .order_by(ChallengeFile.filename, ChallengeFile.id)
    ).all()
    materials = db.scalars(
        visible_materials()
        .join(MaterialChallenge, MaterialChallenge.material_id == Material.id)
        .where(MaterialChallenge.challenge_id == challenge.id)
        .order_by(Material.title, Material.id)
    ).all()

    return ChallengeDetail(
        id=challenge.id,
        topic_id=challenge.topic_id,
        title=challenge.title,
        description_md=challenge.description_md,
        difficulty=challenge.difficulty,
        points=challenge.points,
        files=[ChallengeFileResponse.model_validate(item) for item in files],
        materials=[MaterialSummary.model_validate(item) for item in materials],
    )


@router.get("/challenges/{challenge_id}/files/{file_id}", response_class=FileResponse)
def download_challenge_file(challenge_id: UUID, file_id: UUID, db: DbSession):
    file = db.scalar(
        visible_challenges()
        .join(ChallengeFile, ChallengeFile.challenge_id == Challenge.id)
        .where(Challenge.id == challenge_id, ChallengeFile.id == file_id)
        .with_only_columns(ChallengeFile)
    )
    path = public_file(file.storage_key) if file else None
    if path is None:
        raise not_found("File not found")
    return FileResponse(
        path,
        media_type=file.content_type,
        filename=file.filename,
        headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "no-store"},
    )
