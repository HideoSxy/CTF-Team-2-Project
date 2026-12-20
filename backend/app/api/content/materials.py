from uuid import UUID

from fastapi import APIRouter

from app.api.content.common import (
    DbSession,
    PageLimit,
    PageOffset,
    count_rows,
    not_found,
    visible_challenges,
    visible_materials,
)
from app.models.entities import Challenge, Material, MaterialChallenge
from app.schemas.content import (
    ChallengeSummary,
    MaterialDetail,
    MaterialSummary,
    Page,
)

router = APIRouter()


@router.get("/materials", response_model=Page[MaterialSummary])
def get_materials(
    db: DbSession,
    topic_id: UUID | None = None,
    limit: PageLimit = 20,
    offset: PageOffset = 0,
):
    statement = visible_materials()
    if topic_id is not None:
        statement = statement.where(Material.topic_id == topic_id)

    total = count_rows(db, statement)
    materials = db.scalars(
        statement.order_by(Material.title, Material.id)
        .limit(limit)
        .offset(offset)
    ).all()

    return Page[MaterialSummary](
        items=[MaterialSummary.model_validate(item) for item in materials],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.get("/materials/{material_id}", response_model=MaterialDetail)
def get_material(material_id: UUID, db: DbSession):
    material = db.scalar(visible_materials().where(Material.id == material_id))
    if material is None:
        raise not_found("Material not found")

    challenges = db.scalars(
        visible_challenges()
        .join(MaterialChallenge, MaterialChallenge.challenge_id == Challenge.id)
        .where(MaterialChallenge.material_id == material.id)
        .order_by(Challenge.points, Challenge.title, Challenge.id)
    ).all()

    return MaterialDetail(
        id=material.id,
        topic_id=material.topic_id,
        title=material.title,
        content_md=material.content_md,
        challenges=[ChallengeSummary.model_validate(item) for item in challenges],
    )
