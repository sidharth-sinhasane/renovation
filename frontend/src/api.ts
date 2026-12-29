import type { House } from "./house";
import type { Choice, Material } from "./materials";

export type User = { email: string; canAddPhotos: boolean };

/** Prices the user changed. The backend uses its own for anything left out. */
export type RateEdits = Partial<Record<Material, { material?: number; labour?: number }>>;

/** Everything the user can change. Same format as app/design.py. */
export type Design = { house: House; choices: Record<string, Choice>; rates: RateEdits };

export type PartEstimate = {
  id: string;
  widthFt: number;
  heightFt: number;
  netArea: number;
  material: Material | null;
  quantity: number;
  materialCost: number;
  labourCost: number;
  total: number;
};

export type MaterialEstimate = {
  material: Material;
  rate: { unit: string; material: number; labour: number; pack: string | null };
  quantity: number;
  packs: number | null;
  total: number;
};

export type Estimate = { parts: PartEstimate[]; materials: MaterialEstimate[]; grandTotal: number };

export type ProjectCard = { id: string; name: string; photo: string; updatedAt: string; total: number };
export type Project = { id: string; name: string; photo: string; design: Design; estimate: Estimate };
export type Draft = { name: string; design: Design };

/** Calls the backend. On failure it throws the backend's own message, or the given one if there is none. */
async function send(method: string, path: string, body: object | undefined, failure: string) {
  const isForm = body instanceof FormData;
  const response = await fetch(`/api${path}`, {
    method,
    headers: body && !isForm ? { "Content-Type": "application/json" } : {},
    body: isForm ? body : JSON.stringify(body),
  }).catch(() => undefined);
  const reply = await response?.json().catch(() => undefined);
  if (response?.ok) return reply;
  throw new Error(typeof reply?.detail === "string" ? reply.detail : failure);
}

let last: Promise<unknown> = Promise.resolve();

/** Runs requests one after another, so an old save can never overwrite a newer one. */
function inOrder<T>(request: () => Promise<T>): Promise<T> {
  const result = last.then(request, request);
  last = result;
  return result;
}

export const getUser = (): Promise<User> => send("GET", "/me", undefined, "Please log in.");

export const signUp = (email: string, password: string): Promise<User> =>
  send("POST", "/signup", { email, password }, "Signing up failed. Please check your email and try again.");

export const logIn = (email: string, password: string): Promise<User> =>
  send("POST", "/login", { email, password }, "Logging in failed. Please check your email and try again.");

export const logOut = (): Promise<void> => send("POST", "/logout", undefined, "Logging out failed. Please try again.");

export const listProjects = (): Promise<ProjectCard[]> =>
  inOrder(() => send("GET", "/projects", undefined, "Your projects could not be loaded. Please try again."));

export const openProject = (id: string): Promise<Project> =>
  inOrder(() => send("GET", `/projects/${id}`, undefined, "That project could not be opened."));

export const saveProject = (id: string, draft: Draft): Promise<Estimate> =>
  inOrder(() => send("PUT", `/projects/${id}`, draft, "Your last changes are not saved yet. Trying again."));

export const copyProject = (id: string): Promise<void> =>
  inOrder(() => send("POST", `/projects/${id}/copy`, undefined, "Copying failed. Please try again."));

export const deleteProject = (id: string): Promise<void> =>
  inOrder(() => send("DELETE", `/projects/${id}`, undefined, "Deleting failed. Please try again."));

export function createProject(photo: Blob): Promise<Project> {
  const body = new FormData();
  body.append("photo", photo);
  return send("POST", "/projects", body, "Reading the photo failed. Please try a JPG photo, or try again in a minute.");
}
