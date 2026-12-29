"""Sign up, log in and log out. A logged-in browser holds a random token in a cookie."""

import os
import secrets
from datetime import UTC, datetime, timedelta
from hashlib import sha256
from typing import Annotated

from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from pwdlib import PasswordHash
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, delete, select

from app.db import Db, LoginSession, User, engine
from app.limits import limit

LIFETIME = timedelta(days=30)
PHOTO_ACCOUNTS = os.environ["PHOTO_ACCOUNTS"].lower().replace(",", " ").split()  # only these may use the AI

passwords = PasswordHash.recommended()
router = APIRouter(prefix="/api")
Token = Annotated[str, Cookie(alias="session")]


class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=100)


class Account(BaseModel):
    email: str
    canAddPhotos: bool


def current_user(token: Token = "") -> User:
    """The logged-in user. An API that depends on this refuses everyone else."""
    with Session(engine) as db:  # closed right away, so a slow detection does not hold a connection
        session = db.get(LoginSession, hash_token(token))
        if not session or session.expires_at < datetime.now(UTC):
            raise HTTPException(401, "Please log in.")
        return db.get(User, session.user_id)


CurrentUser = Annotated[User, Depends(current_user)]


@router.post("/signup", status_code=201)
def signup(credentials: Credentials, db: Db, response: Response) -> Account:
    user = User(email=credentials.email.lower(), password_hash=passwords.hash(credentials.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        raise HTTPException(409, "That email already has an account. Please log in.")
    return start_session(user, db, response)


@router.post("/login")
def login(credentials: Credentials, db: Db, response: Response) -> Account:
    email = credentials.email.lower()
    limit(db, f"login {email}", 10, timedelta(minutes=15), "Too many tries. Please wait 15 minutes.")
    user = db.exec(select(User).where(User.email == email)).first()
    if not user or not passwords.verify(credentials.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password.")
    return start_session(user, db, response)


@router.post("/logout", status_code=204)
def logout(db: Db, response: Response, token: Token = "") -> None:
    db.exec(delete(LoginSession).where(LoginSession.token_hash == hash_token(token)))
    db.commit()
    response.delete_cookie("session")


@router.get("/me")
def me(user: CurrentUser) -> Account:
    return account(user)


def start_session(user: User, db: Session, response: Response) -> Account:
    token = secrets.token_urlsafe(32)
    db.add(LoginSession(token_hash=hash_token(token), user_id=user.id, expires_at=datetime.now(UTC) + LIFETIME))
    db.commit()
    response.set_cookie("session", token, max_age=int(LIFETIME.total_seconds()), httponly=True, secure=True, samesite="lax")
    return account(user)


def account(user: User) -> Account:
    return Account(email=user.email, canAddPhotos=user.email in PHOTO_ACCOUNTS)


def hash_token(token: str) -> str:
    """Only the hash is stored, so a leaked database does not let anyone log in."""
    return sha256(token.encode()).hexdigest()
