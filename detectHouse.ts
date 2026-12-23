import { readFile } from "node:fs/promises";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import sharp from "sharp";
import { z } from "zod";

const House = z.object({
  scale: z.object({ partId: z.string(), heightFt: z.number() }),
  parts: z.array(
    z.object({
      id: z.string(),
      type: z.enum(["wall", "pillar", "parapet", "balcony", "roof_edge", "gate", "window", "door", "railing"]),
      label: z.string(),
      parent: z.string().nullable(),
      points: z.array(z.array(z.number()).length(2)),
    }),
  ),
});

const PROMPT = `
Trace the exterior of the main house in this photo as a list of flat parts.

Parts
- points are [x, y] corners in clockwise order, tight to the visible edges. Use 4 unless the shape needs more.
- x and y go from 0 to 1000 across the photo. [0, 0] is top left and [1000, 1000] is bottom right.
- Make one wall per floor and per facade direction. Trace it as if nothing covered it.
- List windows, doors and pillars as separate parts.
- A balcony is only the solid slab face. Its railing is a separate part.
- Trace straight through wires, branches and vehicles.
- Skip ceilings, small decorative holes and neighbouring buildings.
- Order parts back to front.
- parent is the id of the wall that a window or door is set into. It is null for every other type.

Scale
- partId is the part whose real height you can judge best, ideally a door that is visible from top to bottom.
- heightFt is its real height in feet. A normal door is 7.
`;

/** Takes a photo of a house and returns the house as JSON, with points in photo pixels. */
export async function detectHouse(imagePath: string) {
  const photo = await readFile(imagePath);
  const { width, height, format } = await sharp(photo).metadata();

  const response = await new OpenAI().responses.parse({
    model: "gpt-6.1-terra",
    input: [
      {
        role: "user",
        content: [
          { type: "input_text", text: PROMPT },
          { type: "input_image", image_url: `data:image/${format};base64,${photo.toString("base64")}`, detail: "high" },
        ],
      },
    ],
    text: { format: zodTextFormat(House, "house") },
  });

  const house = response.output_parsed;
  if (!house) throw new Error("The model returned no house");

  const toPixels = ([x, y]: number[]) => [Math.round((x / 1000) * width), Math.round((y / 1000) * height)];
  return {
    image: { width, height },
    scale: house.scale,
    parts: house.parts.map((part) => ({ ...part, points: part.points.map(toPixels) })),
  };
}
