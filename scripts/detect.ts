import { readFile } from "node:fs/promises";
import { detectHouse } from "../src/lib/detect.ts";

const path = process.argv[2];
if (!path) {
  console.error("Usage: npm run detect -- path/to/house.jpg");
  process.exit(1);
}

try {
  const house = await detectHouse(await readFile(path));
  console.log(JSON.stringify(house, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
