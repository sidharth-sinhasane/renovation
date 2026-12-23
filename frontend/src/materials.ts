import type { Part } from "./house";

/** Names must match app/rates.py. */
export type Material = "paint" | "texture" | "stone-cladding" | "tiles" | "panels" | "glass-railing" | "metal-railing";

/** What the user picked for one part. */
export type Choice = { material: Material; color: string };

export const MATERIALS: Record<Material, { label: string; colors: Record<string, string> }> = {
  paint: {
    label: "Paint",
    colors: { Cream: "#f3e3c3", White: "#ffffff", Sage: "#a9bba4", Sky: "#a9c4d6", Terracotta: "#c4674a", Slate: "#5b6770" },
  },
  texture: { label: "Texture finish", colors: { Sand: "#dcc6a0", Ivory: "#f4ecdc", Clay: "#b98368", Grey: "#a8a6a1" } },
  "stone-cladding": { label: "Stone cladding", colors: { Sandstone: "#d2b48c", Granite: "#8d8f91", Slate: "#5f676b", Rust: "#a5694a" } },
  tiles: { label: "Tiles", colors: { Beige: "#e2d3b8", White: "#f7f7f5", Brick: "#b5533c", Charcoal: "#54585b" } },
  panels: { label: "Panels", colors: { Teak: "#a8703f", Walnut: "#6e4a32", Grey: "#8c9196", Black: "#3a3c3e" } },
  "glass-railing": { label: "Glass railing", colors: { Clear: "#cfe6ee", Green: "#a9d3c0", Smoked: "#6f7b80" } },
  "metal-railing": { label: "Metal railing", colors: { Black: "#2b2d2f", Steel: "#b4babd", Bronze: "#7a5a3a" } },
};

const SURFACE: Material[] = ["paint", "texture", "stone-cladding", "tiles", "panels"];

/** Which materials each type of part can have. */
export const OPTIONS: Record<Part["type"], Material[]> = {
  wall: SURFACE,
  pillar: SURFACE,
  parapet: SURFACE,
  balcony: SURFACE,
  roof_edge: SURFACE,
  door: ["paint"],
  gate: ["paint"],
  railing: ["glass-railing", "metal-railing"],
  window: [],
};

export function colorName({ material, color }: Choice) {
  return Object.entries(MATERIALS[material].colors).find(([, value]) => value === color)?.[0];
}
