from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg.errors import UniqueViolation
from pwdlib import PasswordHash
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import User
from app.schemas.users import UserPublic, UserRegister

router = APIRouter(prefix="/auth", tags=["Auth"])
password_hasher = PasswordHash.recommended()
registration_conflicts = {
    "uq_users_username_ci": "Username is already registered",
    "uq_users_email_ci": "Email is already registered",
}


@router.post(
    "/register",
    response_model=UserPublic,
    status_code=status.HTTP_201_CREATED,
    responses={409: {"description": "Username or email is already registered"}},
)
def register(
    data: UserRegister, db: Annotated[Session, Depends(get_db)]
) -> UserPublic:
    user = User(
        username=data.username,
        email=data.email,
        password_hash=password_hasher.hash(data.password.get_secret_value()),
    )
    db.add(user)

    try:
        db.flush()
        response = UserPublic.model_validate(user)
        db.commit()
    except IntegrityError as error:
        db.rollback()
        if isinstance(error.orig, UniqueViolation):
            detail = registration_conflicts.get(error.orig.diag.constraint_name)
            if detail is not None:
                raise HTTPException(status.HTTP_409_CONFLICT, detail=detail) from error
        raise

    return response
