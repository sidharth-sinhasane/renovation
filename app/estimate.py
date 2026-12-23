from pydantic import BaseModel

from app.house import House, Part
from app.rates import RATES, Material, Rate


class RateEdit(BaseModel):
    """Prices the user changed. Anything left out keeps its default."""

    material: float | None = None
    labour: float | None = None


class EstimateRequest(BaseModel):
    house: House
    choices: dict[str, Material] = {}  # part id -> material
    rates: dict[Material, RateEdit] = {}


class PartEstimate(BaseModel):
    id: str
    widthFt: float
    heightFt: float
    netArea: float
    material: Material | None = None
    rate: Rate | None = None
    quantity: float = 0
    materialCost: int = 0
    labourCost: int = 0
    total: int = 0


class Estimate(BaseModel):
    parts: list[PartEstimate]
    grandTotal: int


def estimate_cost(request: EstimateRequest) -> Estimate:
    """Works out the size of every part, and the cost of the parts that have a material."""
    house = request.house
    ft_per_px = feet_per_pixel(house)
    parts = []

    for part in house.parts:
        width, height = (px * ft_per_px for px in box(part))
        openings = sum(area(p) for p in house.parts if p.parent == part.id)
        net_area = max(area(part) - openings, 0) * ft_per_px**2
        result = PartEstimate(id=part.id, widthFt=round(width, 1), heightFt=round(height, 1), netArea=round(net_area, 1))

        if material := request.choices.get(part.id):
            edit = request.rates.get(material, RateEdit())
            rate = RATES[material].model_copy(update=edit.model_dump(exclude_none=True))
            size = width if rate.unit == "ft" else net_area
            quantity = size * (1 + rate.wastage)

            result.material = material
            result.rate = rate
            result.quantity = round(quantity, 1)
            result.materialCost = round(quantity * rate.material)
            result.labourCost = round(size * rate.labour)
            result.total = result.materialCost + result.labourCost

        parts.append(result)

    return Estimate(parts=parts, grandTotal=sum(part.total for part in parts))


def feet_per_pixel(house: House) -> float:
    for part in house.parts:
        if part.id == house.scale.partId and box(part)[1] > 0:
            return house.scale.heightFt / box(part)[1]
    raise ValueError("The part that sets the scale is missing or has no height.")


def box(part: Part) -> tuple[int, int]:
    """Width and height of the box around a part, in pixels."""
    xs, ys = zip(*part.points)
    return max(xs) - min(xs), max(ys) - min(ys)


def area(part: Part) -> float:
    """Area of a part in square pixels (shoelace formula)."""
    corners = zip(part.points, part.points[1:] + part.points[:1])
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in corners)) / 2
