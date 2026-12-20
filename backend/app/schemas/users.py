from typing import Literal
from pydantic import TypeAdapter
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, SecretStr, field_validator


class UserRegister(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str = Field(min_length=3, max_length=50, pattern=r"^[A-Za-z0-9_]+$")
    email: EmailStr
    password: SecretStr = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def check_email_length(cls, email: str) -> str:
        if len(email) > 254:
            raise ValueError("Email must be at most 254 characters")
        return email


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    username: str
    email: str
    role: str
    created_at: datetime

class UserLogin(BaseModel):
    model_config = ConfigDict(extra="forbid")

    login: str = Field(min_length=1, max_length=254)
    password: SecretStr = Field(min_length=1, max_length=128)

    @field_validator("login")
    @classmethod
    def clean_login(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Login is required")
        if "@" in value:
            value = str(TypeAdapter(EmailStr).validate_python(value))
            if len(value) > 254:
                raise ValueError("Email is too long")
        return value


class AccessToken(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    expires_in: int
