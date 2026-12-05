/**
 * Backend integration boundary. Demo pages currently read src/data/catalogue.ts.
 * Replace their data source with calls through apiRequest when the backend is ready.
 * Firebase ID tokens should be supplied by the authentication SDK, never hard-coded.
 */
const baseUrl = import.meta.env.VITE_API_BASE_URL || "/api/v1";
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const response = await fetch(baseUrl + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    throw new Error("API request failed (" + response.status + ").");
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
