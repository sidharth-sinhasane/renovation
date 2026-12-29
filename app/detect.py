import base64
from io import BytesIO

from openai import OpenAI
from PIL import Image
from pydantic import BaseModel

from app.estimate import feet_per_pixel
from app.house import House, ImageSize, Part, Scale, Shape
from app.photo import BadPhoto

PROMPT = """
Trace the exterior of the main house in this photo as a list of flat parts.

Parts
- points are [x, y] corners in clockwise order, tight to the visible edges. Use 4 unless the shape needs more.
- x and y go from 0 to 1000 across the photo. [0, 0] is top left and [1000, 1000] is bottom right.
- Make one wall per floor and per facade direction. Trace it as if nothing covered it.
- List windows, doors and pillars as separate parts.
- Always include the compound wall, its gate and gate pillars. They stand in front, so they come last.
- A balcony is only the solid slab face. Its railing is a separate part.
- Trace straight through wires, branches and vehicles.
- Skip ceilings, small decorative holes and neighbouring buildings.
- Order parts back to front.
- parent is the id of the wall that a window or door is set into. It is null for every other type.

Scale
- partId is the part whose real height you can judge best, ideally a door that is visible from top to bottom.
- heightFt is its real height in feet. A normal door is 7.

Problem
- Set problem only if the photo does not show the outside of a building, or is too dark, blurry or cropped to trace.
- Tell the user in one or two short sentences what is wrong and what photo to take instead.
- Then leave parts empty and scale null. If the photo is usable, problem is null.
"""


class Detection(BaseModel):
    """What the model returns."""

    problem: str | None
    scale: Scale | None
    parts: list[Shape]


def detect_house(photo: bytes) -> House:
    """Takes a cleaned photo of a house and returns the house as data."""
    image = Image.open(BytesIO(photo))
    data_url = f"data:image/jpeg;base64,{base64.b64encode(photo).decode()}"

    response = OpenAI(timeout=50, max_retries=1).responses.parse(
        model="gpt-6.1-terra",
        reasoning={"effort": "low"},  # as accurate as the default here, and much faster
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
    if detection.problem or not detection.scale:
        raise BadPhoto(detection.problem or "We could not find a house in that photo. Please try another one.")

    for part in detection.parts:
        part.points = [[round(x * image.width / 1000), round(y * image.height / 1000)] for x, y in part.points]

    house = House(
        image=ImageSize(width=image.width, height=image.height),
        scale=detection.scale,
        parts=[Part(**part.model_dump()) for part in detection.parts],
    )
    try:
        feet_per_pixel(house)
    except ValueError:
        raise BadPhoto("We could not work out the size of the house. Please try a photo that shows a whole door.")
    return house
