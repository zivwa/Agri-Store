export function mediaUrl(path: string | null | undefined, apiBase: string, origin: string) {
  const value = path?.trim();
  if (!value) return "";
  try {
    const api = new URL(apiBase, origin);
    const image = new URL(value, origin);
    const path = image.pathname;
    const managed = path.startsWith("/api/v1/media/") || path.startsWith("/media/");
    const sameApp = !/^(?:[a-z]+:|\/\/)/i.test(value) ||
      image.origin === api.origin || image.origin === origin ||
      ["localhost", "127.0.0.1", "[::1]"].includes(image.hostname);
    if (managed && sameApp) {
      const suffix = path.replace(/^\/(?:api\/v1\/)?media\//, "media/");
      return new URL(api.pathname.replace(/\/$/, "") + "/" + suffix + image.search, api.origin).href;
    }
    return ["http:", "https:", "blob:", "data:"].includes(image.protocol) ? image.href : "";
  } catch {
    return "";
  }
}
