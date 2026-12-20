from typing import Annotated
from secrets import token_urlsafe

from fastapi import APIRouter, Depends, HTTPException, status
from psycopg.errors import UniqueViolation
from pwdlib import PasswordHash
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session


from fastapi import Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import InvalidTokenError
from pwdlib.exceptions import HashVerificationError, UnknownHashError
from sqlalchemy import func, select
from app.core.security import (
    ACCESS_TOKEN_LIFETIME, decode_access_token, get_jwt_key, issue_access_token,
)
from app.schemas.users import AccessToken, UserLogin
from app.core.database import get_db
from app.models.entities import User
from app.schemas.users import UserPublic, UserRegister

router = APIRouter(prefix="/auth", tags=["Auth"])
password_hasher = PasswordHash.recommended()
dummy_password_hash = password_hasher.hash(token_urlsafe(32))
bearer_scheme = HTTPBearer(auto_error=False, bearerFormat="JWT")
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

def unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


@router.post(
    "/login",
    responses={
        401: {"description": "Invalid login or password"},
        503: {"description": "Token authentication is not configured"},
    },
)
def login(
    data: UserLogin,
    response: Response,
    key: Annotated[str, Depends(get_jwt_key)],
    db: Annotated[Session, Depends(get_db)],
) -> AccessToken:
    identity = User.email if "@" in data.login else User.username
    user = db.scalar(select(User).where(func.lower(identity) == func.lower(data.login)))
    password_hash = user.password_hash if user is not None else dummy_password_hash
    try:
        password_matches = password_hasher.verify(
            data.password.get_secret_value(), password_hash
        )
    except (HashVerificationError, UnknownHashError):
        password_matches = False

    if user is None or not password_matches:
        raise unauthorized("Invalid login or password")

    response.headers["Cache-Control"] = "no-store"
    return AccessToken(
        access_token=issue_access_token(user.id, key),
        expires_in=int(ACCESS_TOKEN_LIFETIME.total_seconds()),
    )


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    if credentials is None:
        raise unauthorized("Bearer token required")

    try:
        user_id = decode_access_token(credentials.credentials, get_jwt_key())
    except (InvalidTokenError, ValueError):
        raise unauthorized("Invalid or expired access token") from None

    user = db.get(User, user_id)
    if user is None:
        raise unauthorized("Invalid or expired access token")
    return user

@router.get(
    "/me",
    response_model=UserPublic,
    responses={401: {"description": "Invalid or expired token"}},
)
def get_me(
    user: Annotated[User, Depends(get_current_user)],
) -> UserPublic:
    return UserPublic.model_validate(user)