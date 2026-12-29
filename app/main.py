from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, UploadFile
from PIL import UnidentifiedImageError

from app.auth import current_user, router
from app.db import create_tables
from app.detect import detect_house
from app.estimate import Estimate, EstimateRequest, estimate_cost
from app.house import House


@asynccontextmanager
async def start(app: FastAPI) -> AsyncIterator[None]:
    create_tables()
    yield


app = FastAPI(title="House renovation API", lifespan=start)
app.include_router(router)
logged_in = [Depends(current_user)]


@app.post("/api/detect", dependencies=logged_in)
def detect(photo: UploadFile) -> House:
    """Takes a photo of a house and returns its walls, windows, doors and other parts."""
    try:
        return detect_house(photo.file.read())
    except UnidentifiedImageError:
        raise HTTPException(400, "That file is not a photo we can read.")


@app.post("/api/estimate", dependencies=logged_in)
def estimate(request: EstimateRequest) -> Estimate:
    """Takes a house and a material for each part, and returns sizes, quantities and costs."""
    try:
        return estimate_cost(request)
    except ValueError as error:
        raise HTTPException(400, str(error))
