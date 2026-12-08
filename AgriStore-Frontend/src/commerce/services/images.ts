import { resolveMediaUrl } from "./api";

export async function verifyImage(url: string, label = "Image") {
  const src = resolveMediaUrl(url);
  const image = new Image();
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    if (!src) throw new Error("Invalid URL");
    image.src = src;
    await Promise.race([
      image.decode(),
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error("Image timed out")), 10000);
      }),
    ]);
  } catch {
    throw new Error(label + " could not be loaded. Use an accessible image URL or upload the image again.");
  } finally {
    clearTimeout(timeout);
  }
}
