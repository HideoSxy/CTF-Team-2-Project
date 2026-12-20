from fastapi import APIRouter

from app.api.content.categories import router as categories_router
from app.api.content.challenges import router as challenges_router
from app.api.content.materials import router as materials_router
from app.api.content.topics import router as topics_router

router = APIRouter(tags=["Content"])
router.include_router(categories_router)
router.include_router(topics_router)
router.include_router(materials_router)
router.include_router(challenges_router)
