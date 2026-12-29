from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app import auth, projects
from app.db import create_tables

PAGES = Path("frontend/dist")


@asynccontextmanager
async def start(app: FastAPI) -> AsyncIterator[None]:
    create_tables()
    yield


app = FastAPI(title="House renovation API", lifespan=start)
app.include_router(auth.router)
app.include_router(projects.router)
if PAGES.exists():  # built by the Dockerfile
    app.mount("/", StaticFiles(directory=PAGES, html=True))
