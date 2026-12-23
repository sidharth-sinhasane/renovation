from fastapi import FastAPI, HTTPException, UploadFile
from PIL import UnidentifiedImageError

from app.detect import detect_house
from app.estimate import Estimate, EstimateRequest, estimate_cost
from app.house import House

app = FastAPI(title="House renovation API")


@app.post("/detect")
def detect(photo: UploadFile) -> House:
    """Takes a photo of a house and returns its walls, windows, doors and other parts."""
    try:
        return detect_house(photo.file.read())
    except UnidentifiedImageError:
        raise HTTPException(400, "That file is not a photo we can read.")


@app.post("/estimate")
def estimate(request: EstimateRequest) -> Estimate:
    """Takes a house and a material for each part, and returns sizes, quantities and costs."""
    try:
        return estimate_cost(request)
    except ValueError as error:
        raise HTTPException(400, str(error))
