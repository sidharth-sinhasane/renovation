from datetime import UTC, datetime, timedelta

from fastapi import HTTPException
from sqlmodel import Session, delete, func, select

from app.db import Attempt


def limit(db: Session, key: str, most: int, period: timedelta, message: str) -> None:
    """Counts one attempt, or refuses it if there were too many in the period."""
    since = datetime.now(UTC) - period
    db.exec(delete(Attempt).where(Attempt.key == key, Attempt.created_at < since))
    count = db.exec(select(func.count()).where(Attempt.key == key)).one()
    if count >= most:
        raise HTTPException(429, message)
    db.add(Attempt(key=key))
    db.commit()
