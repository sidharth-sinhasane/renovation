"""Runs the API against a throwaway Postgres, with storage and AI replaced by fakes. See the README for how to start it."""

import os

os.environ["PHOTO_ACCOUNTS"] = "asha@example.com, Demo@example.com"
os.environ["DATABASE_URL"] = "postgresql://postgres:test@localhost:5433/postgres"
os.environ.update(
    STORAGE_ENDPOINT="http://test", STORAGE_REGION="test", STORAGE_KEY_ID="test", STORAGE_SECRET_KEY="test", STORAGE_BUCKET="test"
)

import pytest
from fastapi.testclient import TestClient
from sqlmodel import SQLModel

from app import projects
from app.db import engine
from app.house import House
from app.main import app


@pytest.fixture
def house() -> House:
    """One wall of 400 x 200 pixels with a door of 60 x 140. The door is 7 ft tall, so 1 pixel is 0.05 ft."""
    return House(
        image={"width": 500, "height": 300},
        scale={"partId": "door", "heightFt": 7},
        parts=[
            {"id": "wall", "type": "wall", "label": "Wall", "parent": None, "points": [[0, 0], [400, 0], [400, 200], [0, 200]]},
            {"id": "door", "type": "door", "label": "Door", "parent": "wall", "points": [[100, 60], [160, 60], [160, 200], [100, 200]]},
        ],
    )


@pytest.fixture
def photos(monkeypatch, house) -> set[str]:
    """The stored photos. Every photo is read as the same house."""
    stored = set()

    def save(photo: bytes) -> str:
        key = f"{len(stored)}.jpg"
        stored.add(key)
        return key

    monkeypatch.setattr(projects, "detect_house", lambda photo: house)
    monkeypatch.setattr(projects, "save_photo", save)
    monkeypatch.setattr(projects, "delete_photo", stored.remove)
    return stored


@pytest.fixture
def new_user(photos):
    """Makes a browser that is signed up and logged in."""
    SQLModel.metadata.drop_all(engine)

    def sign_up(email: str) -> TestClient:
        browser = TestClient(app, base_url="https://test")
        assert browser.post("/api/signup", json={"email": email, "password": "long enough"}).status_code == 201
        return browser

    with TestClient(app):  # creates the tables
        yield sign_up
