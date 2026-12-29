from typing import Literal

from pydantic import BaseModel

Material = Literal["paint", "texture", "stone-cladding", "tiles", "panels", "glass-railing", "metal-railing"]


class Rate(BaseModel):
    """Prices in rupees per unit. Wastage is the extra share of material to buy."""

    unit: Literal["sq ft", "ft"]
    material: float
    labour: float
    wastage: float
    pack: str | None = None  # what the material is bought in, such as litres
    packSize: float = 1  # how many units one pack covers


# Sample rates. Replace them with local prices.
RATES: dict[Material, Rate] = {
    "paint": Rate(unit="sq ft", material=18, labour=12, wastage=0.10, pack="litres", packSize=60),  # two coats
    "texture": Rate(unit="sq ft", material=35, labour=25, wastage=0.10),
    "stone-cladding": Rate(unit="sq ft", material=120, labour=60, wastage=0.10),
    "tiles": Rate(unit="sq ft", material=70, labour=45, wastage=0.10, pack="tiles of 2 x 1 ft", packSize=2),
    "panels": Rate(unit="sq ft", material=150, labour=50, wastage=0.05, pack="sheets of 8 x 4 ft", packSize=32),
    "glass-railing": Rate(unit="ft", material=900, labour=250, wastage=0.05),
    "metal-railing": Rate(unit="ft", material=450, labour=150, wastage=0.05),
}
