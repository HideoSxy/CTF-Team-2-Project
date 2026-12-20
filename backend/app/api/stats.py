from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy import and_, func, select, union
from sqlalchemy.orm import Session

from app.api.auth import bearer_scheme, get_current_user
from app.api.content.common import (
    PUBLISHED,
    DbSession,
    count_rows,
    not_found,
    visible_challenges,
    visible_materials,
    visible_topics,
)
from app.models.entities import (
    Category,
    Challenge,
    MaterialProgress,
    Solve,
    Topic,
    User,
)
from app.schemas.stats import (
    CategoryStat,
    DifficultyStat,
    HistoryItem,
    ProfileResponse,
    RatingEntry,
    RatingResponse,
    TheoryStat,
    TopicsStat,
)

router = APIRouter(tags=["Stats"])
CurrentUser = Annotated[User, Depends(get_current_user)]


def get_optional_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    db: DbSession,
) -> User | None:
    """Пользователь по токену или None (нет токена или он недействителен)."""
    if credentials is None:
        return None
    try:
        return get_current_user(credentials, db)
    except HTTPException:
        return None


OptionalUser = Annotated[User | None, Depends(get_optional_user)]


def count(db: Session, query) -> int:
    return db.scalar(query) or 0


@router.get("/rating", response_model=RatingResponse)
def get_rating(db: DbSession, user: OptionalUser) -> RatingResponse:
    solved = func.count(Solve.id)
    rows = db.execute(
        select(User.username, solved.label("solved"))
        .outerjoin(Solve, Solve.user_id == User.id)
        .group_by(User.id, User.username)
        .order_by(solved.desc(), User.username)
        .limit(10)
    ).all()
    top = [
        RatingEntry(rank=i, username=row.username, solved=row.solved)
        for i, row in enumerate(rows, start=1)
    ]

    me = None
    if user is not None:
        mine = count(db, select(func.count()).select_from(Solve).where(Solve.user_id == user.id))
        per_user = (
            select(Solve.user_id, func.count().label("n")).group_by(Solve.user_id).subquery()
        )
        better = count(db, select(func.count()).select_from(per_user).where(per_user.c.n > mine))
        me = RatingEntry(rank=better + 1, username=user.username, solved=mine)

    return RatingResponse(top=top, me=me)


@router.get(
    "/users/me/profile",
    response_model=ProfileResponse,
    responses={401: {"description": "Missing, invalid or expired access token"}},
)
def get_my_profile(user: CurrentUser, db: DbSession) -> ProfileResponse:
    return build_profile(db, user)


@router.get(
    "/users/{username}/profile",
    response_model=ProfileResponse,
    responses={404: {"description": "User not found"}},
)
def get_profile(username: str, db: DbSession) -> ProfileResponse:
    user = db.scalar(select(User).where(func.lower(User.username) == username.lower()))
    if user is None:
        raise not_found("User not found")
    return build_profile(db, user)


def build_profile(db: Session, user: User) -> ProfileResponse:

    visible = visible_challenges().subquery()
    totals = dict(
        db.execute(
            select(visible.c.difficulty, func.count()).group_by(visible.c.difficulty)
        ).all()
    )
    solved_by = dict(
        db.execute(
            select(Challenge.difficulty, func.count())
            .join(Solve, Solve.challenge_id == Challenge.id)
            .where(Solve.user_id == user.id)
            .group_by(Challenge.difficulty)
        ).all()
    )
    by_difficulty = {
        d: DifficultyStat(solved=solved_by.get(d, 0), total=totals.get(d, 0))
        for d in ("easy", "medium", "hard")
    }

    cat_totals = db.execute(
        select(Category.name, func.count(Challenge.id))
        .select_from(Category)
        .outerjoin(
            Topic, and_(Topic.category_id == Category.id, Topic.status == PUBLISHED)
        )
        .outerjoin(
            Challenge,
            and_(Challenge.topic_id == Topic.id, Challenge.status == PUBLISHED),
        )
        .where(Category.status == PUBLISHED)
        .group_by(Category.id, Category.name)
        .order_by(Category.name)
    ).all()
    cat_solved = dict(
        db.execute(
            select(Category.name, func.count(Solve.id))
            .select_from(Solve)
            .join(Challenge, Challenge.id == Solve.challenge_id)
            .join(Topic, Topic.id == Challenge.topic_id)
            .join(Category, Category.id == Topic.category_id)
            .where(Solve.user_id == user.id)
            .group_by(Category.name)
        ).all()
    )

    visible_ids = visible_materials().subquery()
    materials_total = count_rows(db, visible_materials())
    materials_read = count(
        db,
        select(func.count())
        .select_from(MaterialProgress)
        .where(
            MaterialProgress.user_id == user.id,
            MaterialProgress.material_id.in_(select(visible_ids.c.id)),
        ),
    )

    # "Тема в процессе": есть хотя бы одно решение или прочитанный материал.
    active = union(
        select(Challenge.topic_id)
        .join(Solve, Solve.challenge_id == Challenge.id)
        .where(Solve.user_id == user.id),
        select(visible_ids.c.topic_id)
        .join(MaterialProgress, MaterialProgress.material_id == visible_ids.c.id)
        .where(MaterialProgress.user_id == user.id),
    ).subquery()
    topics_active = count(db, select(func.count()).select_from(active))
    topics_total = count_rows(db, visible_topics())

    history = db.execute(
        select(Solve.solved_at, Challenge.title, Category.name, Challenge.difficulty)
        .select_from(Solve)
        .join(Challenge, Challenge.id == Solve.challenge_id)
        .join(Topic, Topic.id == Challenge.topic_id)
        .join(Category, Category.id == Topic.category_id)
        .where(Solve.user_id == user.id)
        .order_by(Solve.solved_at.desc())
        .limit(50)
    ).all()

    return ProfileResponse(
        username=user.username,
        created_at=user.created_at,
        solved=sum(s.solved for s in by_difficulty.values()),
        total_tasks=sum(s.total for s in by_difficulty.values()),
        by_difficulty=by_difficulty,
        theory=TheoryStat(read=materials_read, total=materials_total),
        topics=TopicsStat(in_progress=topics_active, total=topics_total),
        categories=[
            CategoryStat(name=name, solved=cat_solved.get(name, 0), total=total)
            for name, total in cat_totals
        ],
        history=[
            HistoryItem(solved_at=r[0], task=r[1], topic=r[2], difficulty=r[3]) for r in history
        ],
    )
