import os
from collections.abc import Iterator
from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID, uuid4

from fastapi import Depends
from sqlalchemy import DateTime
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, Session, SQLModel, create_engine

# Neon closes idle connections and shares the rest, so each one is checked before use
# and prepared statements are off.
engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True, connect_args={"prepare_threshold": None})


def now() -> datetime:
    return datetime.now(UTC)


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(unique=True)
    password_hash: str


class LoginSession(SQLModel, table=True):
    """One logged-in browser."""

    __tablename__ = "sessions"

    token_hash: str = Field(primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    expires_at: datetime = Field(sa_type=DateTime(timezone=True))


class Project(SQLModel, table=True):
    __tablename__ = "projects"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    name: str
    photo_key: str = Field(index=True)
    design: dict = Field(sa_type=JSONB)  # a Design, see app/design.py
    updated_at: datetime = Field(default_factory=now, sa_type=DateTime(timezone=True))


class Attempt(SQLModel, table=True):
    """One login or photo upload, counted by app/limits.py."""

    __tablename__ = "attempts"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    key: str = Field(index=True)
    created_at: datetime = Field(default_factory=now, sa_type=DateTime(timezone=True))


def create_tables() -> None:
    SQLModel.metadata.create_all(engine)


def open_db() -> Iterator[Session]:
    with Session(engine) as db:
        yield db


Db = Annotated[Session, Depends(open_db)]
