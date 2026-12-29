from app.design import Design
from app.estimate import estimate_cost


def test_painted_wall(house):
    estimate = estimate_cost(Design(house=house, choices={"wall": {"material": "paint", "color": "#fff"}}))
    wall = estimate.parts[0]
    # 20 x 10 ft is 200 sq ft. The door takes 3 x 7 = 21 sq ft away.
    assert (wall.widthFt, wall.heightFt, wall.netArea) == (20, 10, 179)
    assert wall.quantity == 196.9  # 10% wastage
    assert (wall.materialCost, wall.labourCost) == (3544, 2148)  # 196.9 x 18 and 179 x 12
    assert estimate.materials[0].packs == 4  # litres, 60 sq ft each
    assert estimate.grandTotal == 5692


def test_typed_size_replaces_the_measured_one(house):
    house.parts[0].widthFt = 40
    wall = estimate_cost(Design(house=house)).parts[0]
    assert (wall.widthFt, wall.heightFt, wall.netArea) == (40, 10, 358)


def test_changed_rate(house):
    design = Design(house=house, choices={"wall": {"material": "tiles", "color": "#fff"}}, rates={"tiles": {"material": 0}})
    wall = estimate_cost(design).parts[0]
    assert (wall.materialCost, wall.labourCost) == (0, 8055)  # labour keeps its default of 45
