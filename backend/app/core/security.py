from datetime import datetime, timedelta, timezone
from uuid import UUID

import jwt
from fastapi import HTTPException, status

from app.core.config import settings

ACCESS_TOKEN_LIFETIME = timedelta(minutes=30)
TOKEN_ALGORITHM = "HS256"
TOKEN_ISSUER = "ctf-workbench"


def get_jwt_key() -> str:
    secret = settings.auth_jwt_secret
    if secret is None:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Token authentication is not configured",
        )
    return secret.get_secret_value()


def issue_access_token(user_id: UUID, key: str) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            "sub": str(user_id),
            "iss": TOKEN_ISSUER,
            "iat": now,
            "exp": now + ACCESS_TOKEN_LIFETIME,
        },
        key,
        algorithm=TOKEN_ALGORITHM,
    )


def decode_access_token(token: str, key: str) -> UUID:
    claims = jwt.decode(
        token,
        key,
        algorithms=[TOKEN_ALGORITHM],
        issuer=TOKEN_ISSUER,
        options={"require": ["sub", "iss", "iat", "exp"]},
    )
    return UUID(claims["sub"])
