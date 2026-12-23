from typing import Literal

from pydantic import BaseModel


class Part(BaseModel):
    id: str
    type: Literal["wall", "pillar", "parapet", "balcony", "roof_edge", "gate", "window", "door", "railing"]
    label: str
    parent: str | None
    points: list[list[int]]


class Scale(BaseModel):
    """One known real height. It converts every pixel size to feet."""

    partId: str
    heightFt: float


class ImageSize(BaseModel):
    width: int
    height: int


class House(BaseModel):
    """A house as data, with points in photo pixels."""

    image: ImageSize
    scale: Scale
    parts: list[Part]
