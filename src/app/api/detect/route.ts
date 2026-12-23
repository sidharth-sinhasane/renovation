import { detectHouse, PhotoError } from "@/lib/detect";

export async function POST(request: Request) {
  try {
    const house = await detectHouse(Buffer.from(await request.arrayBuffer()));
    return Response.json({ house });
  } catch (error) {
    if (error instanceof PhotoError) return Response.json({ problem: error.message }, { status: 422 });
    console.error(error);
    return Response.json({ problem: "Reading the photo failed. Please try again." }, { status: 502 });
  }
}
