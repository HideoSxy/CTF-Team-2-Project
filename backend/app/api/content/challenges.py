from uuid import UUID

from fastapi import APIRouter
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
