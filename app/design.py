from pydantic import BaseModel, Field

from app.house import House
from app.rates import Material


class Choice(BaseModel):
    """What the user picked for one part."""

    material: Material
    color: str


class RateEdit(BaseModel):
    """Prices the user changed. Anything left out keeps its default."""

    material: float | None = Field(None, ge=0, le=100_000)
    labour: float | None = Field(None, ge=0, le=100_000)


class Design(BaseModel):
    """Everything the user can change in a project."""

    house: House
    choices: dict[str, Choice] = {}  # part id -> choice
    rates: dict[Material, RateEdit] = {}
