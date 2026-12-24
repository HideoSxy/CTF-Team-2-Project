import hashlib
import hmac
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert

from app.api.auth import get_current_user
from app.models.entities import User, Solve, Submission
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

CurrentUser = Annotated[User, Depends(get_current_user)]


class FlagSubmitRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    flag: str = Field(min_length=1, max_length=512)


class FlagSubmitResponse(BaseModel):
    correct: bool
    already_solved: bool
    points_awarded: int
    message: str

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

@router.post(
    "/challenges/{challenge_id}/submit",
    response_model=FlagSubmitResponse,
    tags=["Submissions"],
)
def submit_flag(
    challenge_id: UUID,
    data: FlagSubmitRequest,
    db: DbSession,
    user: CurrentUser,
) -> FlagSubmitResponse:

    # 1. Проверяем, существует ли опубликованное задание
    challenge = db.scalar(
        visible_challenges().where(Challenge.id == challenge_id)
    )

    if challenge is None:
        raise not_found("Challenge not found")

    # 2. Вычисляем SHA-256 от отправленного флага
    submitted_digest = hashlib.sha256(
        data.flag.encode("utf-8")
    ).hexdigest()

    # 3. Сравниваем хеши
    is_correct = hmac.compare_digest(
        submitted_digest,
        challenge.flag_digest,
    )

    # 4. Сохраняем попытку в БД
    submission = Submission(
        user_id=user.id,
        challenge_id=challenge.id,
        is_correct=is_correct,
    )

    db.add(submission)
    db.flush()

    # 5. Если флаг неправильный — сохраняем попытку и возвращаем ответ
    if not is_correct:
        already_solved = db.scalar(
            select(Solve.id).where(
                Solve.user_id == user.id,
                Solve.challenge_id == challenge.id,
            )
        ) is not None

        db.commit()

        return FlagSubmitResponse(
            correct=False,
            already_solved=already_solved,
            points_awarded=0,
            message="Incorrect flag.",
        )

    # 6. Если флаг правильный — пытаемся записать решение
    # ON CONFLICT защищает от повторного начисления баллов
    solve_statement = (
        pg_insert(Solve)
        .values(
            user_id=user.id,
            challenge_id=challenge.id,
            submission_id=submission.id,
            points_awarded=challenge.points,
        )
        .on_conflict_do_nothing(
            constraint="uq_solves_user_challenge"
        )
        .returning(Solve.id)
    )

    solve_id = db.execute(solve_statement).scalar_one_or_none()

    db.commit()

    # 7. Формируем результат
    if solve_id is not None:
        return FlagSubmitResponse(
            correct=True,
            already_solved=False,
            points_awarded=challenge.points,
            message="Correct flag. Challenge solved.",
        )

    return FlagSubmitResponse(
        correct=True,
        already_solved=True,
        points_awarded=0,
        message="Correct flag. Challenge was already solved.",
    )