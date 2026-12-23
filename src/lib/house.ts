import { z } from "zod";

/** The house as data. Everything on screen is drawn from this. */

export const PART_TYPES = [
  "wall",
  "pillar",
  "parapet",
  "balcony",
  "roof_edge",
  "gate",
  "window",
  "door",
  "railing",
] as const;

const Point = z.array(z.number()).length(2).describe("[x, y] in photo pixels");

export const Part = z.object({
  id: z.string(),
  type: z.enum(PART_TYPES),
  label: z.string(),
  parent: z.string().nullable().describe("id of the wall this opening is cut into"),
  points: z.array(Point).min(3).describe("corners, clockwise"),
});

/** One known real height. It converts every pixel size to feet. */
export const Scale = z.object({
  partId: z.string(),
  heightFt: z.number(),
});

export const House = z.object({
  image: z.object({ width: z.number(), height: z.number() }),
  scale: Scale,
  parts: z.array(Part).describe("drawing order, back to front"),
});

export type PartType = (typeof PART_TYPES)[number];
export type Part = z.infer<typeof Part>;
export type House = z.infer<typeof House>;
