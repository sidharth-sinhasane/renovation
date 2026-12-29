import type { House } from "./house";
import type { Choice, Material } from "./materials";

/** Calls the backend. On failure it throws the backend's own message, or the given one if there is none. */
async function send(path: string, init: RequestInit, failure: string) {
  const response = await fetch(`/api${path}`, init).catch(() => undefined);
  const body = await response?.json().catch(() => undefined);
  if (response?.ok) return body;
  throw new Error(typeof body?.detail === "string" ? body.detail : failure);
}

function post(body: object): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export type User = { email: string };

export const getUser = (): Promise<User> => send("/me", {}, "Please log in.");

export const signUp = (email: string, password: string): Promise<User> =>
  send("/signup", post({ email, password }), "Signing up failed. Please check your email and try again.");

export const logIn = (email: string, password: string): Promise<User> =>
  send("/login", post({ email, password }), "Logging in failed. Please check your email and try again.");

export const logOut = (): Promise<void> => send("/logout", { method: "POST" }, "Logging out failed. Please try again.");

export function detectHouse(photo: File): Promise<House> {
  const body = new FormData();
  body.append("photo", photo);
  return send("/detect", { method: "POST", body }, "Reading the photo failed. Please try again.");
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

export function estimateCost(house: House, choices: Record<string, Choice>, rates: RateEdits): Promise<Estimate> {
  const materials = Object.fromEntries(Object.entries(choices).map(([id, choice]) => [id, choice.material]));
  return send("/estimate", post({ house, choices: materials, rates }), "Working out the cost failed. Please try again.");
}
