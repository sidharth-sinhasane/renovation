from fastapi import FastAPI, HTTPException, UploadFile
from PIL import UnidentifiedImageError

from app.detect import House, detect_house

app = FastAPI(title="House renovation API")


@app.post("/detect")
def detect(photo: UploadFile) -> House:
    """Takes a photo of a house and returns its walls, windows, doors and other parts."""
    try:
        return detect_house(photo.file.read())
    except UnidentifiedImageError:
        raise HTTPException(400, "That file is not a photo we can read.")
