const MAX_SIDE = 1536;

export type Photo = { image: string; width: number; height: number };

/** Shrinks a photo in the browser so uploads stay small and pixel positions match what the model sees. */
export async function readPhoto(file: File): Promise<Photo> {
  const bitmap = await createImageBitmap(file);
  const ratio = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return { image: canvas.toDataURL("image/jpeg", 0.9), width: canvas.width, height: canvas.height };
}
