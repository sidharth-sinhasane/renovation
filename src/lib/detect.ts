import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import sharp from "sharp";
import { z } from "zod";
import { House } from "./house.ts";

const MODEL = "gpt-6.1-terra";
const MAX_SIDE = 1536;

const Detection = z.object({
  problem: z.string().nullable().describe("why the photo cannot be used, or null"),
  house: House.omit({ image: true }).nullable(),
});

/** The photo cannot be used. The message is written for the person who took it. */
export class PhotoError extends Error {}

const prompt = (width: number, height: number) => `
Trace the exterior of the main house in this ${width}x${height} photo as a list of flat parts.

If the photo shows no house exterior, or is too dark, blurred or cropped to trace, set house to null
and set problem to one friendly sentence telling the owner what photo to take instead.

Parts
- Points are pixel corners in clockwise order, tight to the visible edges. Use 4 unless the shape needs more.
- Make one wall per floor and per facade direction. Trace it as if nothing covered it.
- List windows, doors and pillars as separate parts.
- A balcony is only the solid slab face. Its railing is a separate part.
- Trace straight through wires, branches and vehicles.
- Skip ceilings, small decorative holes and neighbouring buildings.
- Order parts back to front.
- parent is the wall that a window or door is set into. It is null for every other type.

Scale
- Pick the part whose real height you can judge best, ideally a door that is visible from top to bottom.
- heightFt is its real height in feet. A normal door is 7.
`;

/** Takes a photo of a house and returns the house as data. Points are in the photo's own pixels. */
export async function detectHouse(photo: Buffer): Promise<House> {
  const { image, small, dataUrl } = await preparePhoto(photo);

  const response = await new OpenAI().responses.parse({
    model: MODEL,
    input: [
      {
        role: "user",
        content: [
          { type: "input_text", text: prompt(small.width, small.height) },
          { type: "input_image", image_url: dataUrl, detail: "high" },
        ],
      },
    ],
    text: { format: zodTextFormat(Detection, "detection") },
  });

  if (!response.output_parsed) throw new Error("The model returned no result");
  const { house, problem } = response.output_parsed;
  if (!house) throw new PhotoError(problem ?? "No house was found in this photo.");

  const enlarge = image.width / small.width;
  const parts = house.parts.map((part) => ({
    ...part,
    points: part.points.map((point) => point.map((value) => Math.round(value * enlarge))),
  }));
  return { image, scale: house.scale, parts };
}

/** Turns the photo upright and makes a smaller copy for the model. */
async function preparePhoto(photo: Buffer) {
  try {
    const upright = await sharp(photo).rotate().toBuffer({ resolveWithObject: true });
    const small = await sharp(upright.data)
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 90 })
      .toBuffer({ resolveWithObject: true });

    return {
      image: { width: upright.info.width, height: upright.info.height },
      small: small.info,
      dataUrl: `data:image/jpeg;base64,${small.data.toString("base64")}`,
    };
  } catch {
    throw new PhotoError("That file is not a photo we can read. Try a JPG or PNG.");
  }
}
