export function readStore<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem("agristore:" + key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
export function writeStore(key: string, value: unknown) {
  try {
    localStorage.setItem("agristore:" + key, JSON.stringify(value));
  } catch {
    /* Continue in memory if browser storage is unavailable. */
  }
}
