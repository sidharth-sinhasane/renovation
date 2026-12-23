import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { House } from "./house.ts";

const MODEL = "gpt-6.1-terra";

const Detection = z.object({
  problem: z.string().nullable().describe("why the photo cannot be used, or null"),
  house: House.nullable(),
});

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

export async function detectHouse(image: string, width: number, height: number) {
  const response = await new OpenAI().responses.parse({
    model: MODEL,
    input: [
      {
        role: "user",
        content: [
          { type: "input_text", text: prompt(width, height) },
          { type: "input_image", image_url: image, detail: "high" },
        ],
      },
    ],
    text: { format: zodTextFormat(Detection, "detection") },
  });

  if (!response.output_parsed) throw new Error("The model returned no result");
  return response.output_parsed;
}
