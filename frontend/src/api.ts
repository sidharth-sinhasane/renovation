import type { House } from "./house";

export async function detectHouse(photo: File): Promise<House> {
  const body = new FormData();
  body.append("photo", photo);

  const response = await fetch("/detect", { method: "POST", body });
  if (response.status === 400) throw new Error((await response.json()).detail);
  if (!response.ok) throw new Error("Reading the photo failed. Please try again.");
  return response.json();
}
