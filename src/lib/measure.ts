import type { House, Part } from "./house.ts";

/** Width and height of the box around a part, in pixels. */
function boxPx(part: Part) {
  const xs = part.points.map(([x]) => x);
  const ys = part.points.map(([, y]) => y);
  return {
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}

/** Polygon area in square pixels (shoelace formula). */
function areaPx(part: Part) {
  const sum = part.points.reduce((total, [x1, y1], i) => {
    const [x2, y2] = part.points[(i + 1) % part.points.length];
    return total + x1 * y2 - x2 * y1;
  }, 0);
  return Math.abs(sum) / 2;
}

/** Real size of a part. Net area leaves out the windows and doors set into it. */
export function measure(house: House, part: Part) {
  const reference = house.parts.find((p) => p.id === house.scale.partId);
  const referencePx = reference ? boxPx(reference).height : 0;
  if (referencePx === 0) return null;

  const ftPerPx = house.scale.heightFt / referencePx;
  const { width, height } = boxPx(part);
  const openingsPx = house.parts
    .filter((p) => p.parent === part.id)
    .reduce((total, p) => total + areaPx(p), 0);

  return {
    widthFt: width * ftPerPx,
    heightFt: height * ftPerPx,
    netAreaSqFt: Math.max(0, areaPx(part) - openingsPx) * ftPerPx ** 2,
  };
}
