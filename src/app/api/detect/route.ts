import { z } from "zod";
import { detectHouse } from "@/lib/detect";

const Body = z.object({
  image: z.string().startsWith("data:image/jpeg;base64,"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ problem: "That file is not a photo we can read." }, { status: 400 });

  try {
    const { image, width, height } = body.data;
    const { house, problem } = await detectHouse(image, width, height);
    if (!house) return Response.json({ problem: problem ?? "No house was found in this photo." }, { status: 422 });
    return Response.json({ house });
  } catch (error) {
    console.error(error);
    return Response.json({ problem: "Reading the photo failed. Please try again." }, { status: 502 });
  }
}
