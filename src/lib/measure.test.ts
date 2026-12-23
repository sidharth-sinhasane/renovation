import assert from "node:assert/strict";
import { test } from "node:test";
import type { House } from "./house.ts";
import { measure } from "./measure.ts";

const house: House = {
  image: { width: 1600, height: 1200 },
  scale: { partId: "door", heightFt: 7 },
  parts: [
    { id: "wall", type: "wall", label: "Wall", parent: null, points: [[200, 660], [1400, 660], [1400, 1100], [200, 1100]] },
    { id: "door", type: "door", label: "Door", parent: "wall", points: [[700, 820], [820, 820], [820, 1100], [700, 1100]] },
    { id: "window", type: "window", label: "Window", parent: "wall", points: [[950, 840], [1150, 840], [1150, 1000], [950, 1000]] },
  ],
};

const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not ${expected}`);

test("the reference height converts pixels to feet", () => {
  const wall = measure(house, house.parts[0])!;
  near(wall.widthFt, 30);
  near(wall.heightFt, 11);
});

test("net area subtracts the door and window", () => {
  near(measure(house, house.parts[0])!.netAreaSqFt, 330 - 21 - 20);
});

test("without a reference part there is no size", () => {
  assert.equal(measure({ ...house, scale: { partId: "gone", heightFt: 7 } }, house.parts[0]), null);
});
