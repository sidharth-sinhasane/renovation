from math import ceil

from pydantic import BaseModel

from app.design import Design, RateEdit
from app.house import House, Shape
from app.rates import RATES, Material, Rate


class PartEstimate(BaseModel):
    id: str
    widthFt: float
    heightFt: float
    netArea: float
    material: Material | None = None
    quantity: float = 0
    materialCost: int = 0
    labourCost: int = 0
    total: int = 0


class MaterialEstimate(BaseModel):
    """Totals of one material over all parts that use it."""

    material: Material
    rate: Rate
    quantity: float
    packs: int | None  # litres, tiles or sheets to buy
    total: int


class Estimate(BaseModel):
    parts: list[PartEstimate]
    materials: list[MaterialEstimate]
    grandTotal: int


def estimate_cost(design: Design) -> Estimate:
    """Works out the size of every part, and the cost of the parts that have a material."""
    house = design.house
    ft_per_px = feet_per_pixel(house)
    rates = {
        choice.material: RATES[choice.material].model_copy(
            update=design.rates.get(choice.material, RateEdit()).model_dump(exclude_none=True)
        )
        for choice in design.choices.values()
    }
    parts = []

    for part in house.parts:
        width_px, height_px = box(part)
        width = part.widthFt or width_px * ft_per_px
        height = part.heightFt or height_px * ft_per_px
        openings = sum(area(p) for p in house.parts if p.parent == part.id)
        # The share of the box around the part that needs covering, times the real size of the box.
        net_area = max(area(part) - openings, 0) / max(width_px * height_px, 1) * width * height
        result = PartEstimate(id=part.id, widthFt=round(width, 1), heightFt=round(height, 1), netArea=round(net_area, 1))

        if choice := design.choices.get(part.id):
            rate = rates[choice.material]
            size = width if rate.unit == "ft" else net_area
            quantity = size * (1 + rate.wastage)

            result.material = choice.material
            result.quantity = round(quantity, 1)
            result.materialCost = round(quantity * rate.material)
            result.labourCost = round(size * rate.labour)
            result.total = result.materialCost + result.labourCost

        parts.append(result)

    materials = [add_up(material, rate, [part for part in parts if part.material == material]) for material, rate in rates.items()]
    return Estimate(parts=parts, materials=materials, grandTotal=sum(part.total for part in parts))


def add_up(material: Material, rate: Rate, parts: list[PartEstimate]) -> MaterialEstimate:
    quantity = sum(part.quantity for part in parts)
    return MaterialEstimate(
        material=material,
        rate=rate,
        quantity=round(quantity, 1),
        packs=ceil(quantity / rate.packSize) if rate.pack else None,
        total=sum(part.total for part in parts),
    )


def feet_per_pixel(house: House) -> float:
    for part in house.parts:
        if part.id == house.scale.partId and box(part)[1] > 0:
            return house.scale.heightFt / box(part)[1]
    raise ValueError("The part that sets the scale is missing or has no height.")


def box(part: Shape) -> tuple[int, int]:
    """Width and height of the box around a part, in pixels."""
    xs, ys = zip(*part.points)
    return max(xs) - min(xs), max(ys) - min(ys)


def area(part: Shape) -> float:
    """Area of a part in square pixels (shoelace formula)."""
    corners = zip(part.points, part.points[1:] + part.points[:1])
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in corners)) / 2
