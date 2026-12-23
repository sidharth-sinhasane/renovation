import base64
from io import BytesIO
from typing import Literal

from openai import OpenAI
from PIL import Image
from pydantic import BaseModel

PROMPT = """
Trace the exterior of the main house in this photo as a list of flat parts.

Parts
- points are [x, y] corners in clockwise order, tight to the visible edges. Use 4 unless the shape needs more.
- x and y go from 0 to 1000 across the photo. [0, 0] is top left and [1000, 1000] is bottom right.
- Make one wall per floor and per facade direction. Trace it as if nothing covered it.
- List windows, doors and pillars as separate parts.
- A balcony is only the solid slab face. Its railing is a separate part.
- Trace straight through wires, branches and vehicles.
- Skip ceilings, small decorative holes and neighbouring buildings.
- Order parts back to front.
- parent is the id of the wall that a window or door is set into. It is null for every other type.

Scale
- partId is the part whose real height you can judge best, ideally a door that is visible from top to bottom.
- heightFt is its real height in feet. A normal door is 7.
"""


class Part(BaseModel):
    id: str
    type: Literal["wall", "pillar", "parapet", "balcony", "roof_edge", "gate", "window", "door", "railing"]
    label: str
    parent: str | None
    points: list[list[int]]


class Scale(BaseModel):
    partId: str
    heightFt: float


class Detection(BaseModel):
    """What the model returns."""

    scale: Scale
    parts: list[Part]


class ImageSize(BaseModel):
    width: int
    height: int


class House(Detection):
    """The detected house, with points in photo pixels."""

    image: ImageSize


def detect_house(photo: bytes) -> House:
    """Takes a photo of a house and returns the house as data."""
    image = Image.open(BytesIO(photo))
    data_url = f"data:{image.get_format_mimetype()};base64,{base64.b64encode(photo).decode()}"

    response = OpenAI().responses.parse(
        model="gpt-6.1-terra",
        input=[
            {
                "role": "user",
                "content": [
                    {"type": "input_text", "text": PROMPT},
                    {"type": "input_image", "image_url": data_url, "detail": "high"},
                ],
            }
        ],
        text_format=Detection,
    )

    detection = response.output_parsed
    for part in detection.parts:
        part.points = [[round(x * image.width / 1000), round(y * image.height / 1000)] for x, y in part.points]

    return House(
        image=ImageSize(width=image.width, height=image.height),
        scale=detection.scale,
        parts=detection.parts,
    )
