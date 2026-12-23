import type { House } from "./house";
import type { Choice, Material } from "./materials";

export async function detectHouse(photo: File): Promise<House> {
  const body = new FormData();
  body.append("photo", photo);

  const response = await fetch("/detect", { method: "POST", body });
  if (response.status === 400) throw new Error((await response.json()).detail);
  if (!response.ok) throw new Error("Reading the photo failed. Please try again.");
  return response.json();
}

/** Prices the user changed. The backend uses its own for anything left out. */
export type RateEdits = Partial<Record<Material, { material?: number; labour?: number }>>;

export type PartEstimate = {
  id: string;
  widthFt: number;
  heightFt: number;
  netArea: number;
  material: Material | null;
  rate: { unit: string; material: number; labour: number } | null;
  quantity: number;
  materialCost: number;
  labourCost: number;
  total: number;
};

export type Estimate = { parts: PartEstimate[]; grandTotal: number };

export async function estimateCost(house: House, choices: Record<string, Choice>, rates: RateEdits): Promise<Estimate> {
  const materials = Object.fromEntries(Object.entries(choices).map(([id, choice]) => [id, choice.material]));

  const response = await fetch("/estimate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ house, choices: materials, rates }),
  });
  if (!response.ok) throw new Error("Working out the cost failed. Please try again.");
  return response.json();
}
