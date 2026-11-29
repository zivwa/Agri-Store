import { mediaUrl } from "../../lib/media";
import axios from "axios";
import { auth } from "./firebase";
export const localAuth =
  (import.meta.env.VITE_AUTH_MODE ?? "local") === "local";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api/v1",
  timeout: 15000,
});
export function resolveMediaUrl(path: string | null | undefined) {
  return mediaUrl(path, api.defaults.baseURL ?? "/api/v1", window.location.origin);
}
api.interceptors.request.use(async (config) => {
  if (localAuth) {
    const token = sessionStorage.getItem("agristore-session");
    if (token) config.headers.set("Authorization", `Bearer ${token}`);
    return config;
  }
  const user = auth?.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});
api.interceptors.response.use(
  (response) => {
    if (
      typeof window !== "undefined" &&
      response.config.url?.startsWith("/cart/items") &&
      response.config.method !== "get"
    )
      window.dispatchEvent(new Event("agristore:cart-updated"));
    if (
      typeof window !== "undefined" &&
      response.config.url?.startsWith("/admin/products") &&
      response.config.method !== "get"
    )
      window.dispatchEvent(new Event("agristore:catalogue-updated"));
    return response;
  },
  (error) => {
    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      error.config?.headers?.Authorization
    )
      window.dispatchEvent(new Event("agristore:unauthorized"));
    return Promise.reject(error);
  },
);
