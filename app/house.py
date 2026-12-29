from typing import Annotated, Literal

from pydantic import BaseModel, Field

Point = Annotated[list[int], Field(min_length=2, max_length=2)]


class Shape(BaseModel):
    """One part of the house, as traced on the photo."""

    id: str
    type: Literal["wall", "pillar", "parapet", "balcony", "roof_edge", "gate", "window", "door", "railing"]
    label: str
    parent: str | None
    points: list[Point] = Field(min_length=3)


class Part(Shape):
    """A part with the real size, if the user typed it in. Useful for walls at an angle and parts near the camera."""

    widthFt: float | None = Field(None, gt=0, le=1000)
    heightFt: float | None = Field(None, gt=0, le=1000)


class Scale(BaseModel):
    """One known real height. It converts every pixel size to feet."""

    partId: str
    heightFt: float = Field(gt=0, le=1000)


class ImageSize(BaseModel):
    width: int
    height: int


class House(BaseModel):
    """A house as data, with points in photo pixels."""

    image: ImageSize
    scale: Scale
    parts: list[Part]
