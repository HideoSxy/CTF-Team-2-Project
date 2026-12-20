from typing import Annotated

from fastapi import APIRouter, Depends, Response

from app.api.auth import get_current_user
from app.models.entities import User
from app.schemas.users import UserPublic

router = APIRouter(prefix="/users", tags=["Users"])


@router.get(
    "/me",
    response_model=UserPublic,
    responses={
        401: {"description": "Missing, invalid or expired access token"},
        503: {"description": "Token authentication is not configured"},
    },
)
def read_profile(
    response: Response, user: Annotated[User, Depends(get_current_user)]
) -> UserPublic:
    response.headers["Cache-Control"] = "no-store"
    return UserPublic.model_validate(user)
