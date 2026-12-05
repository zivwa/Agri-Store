import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import type { Product } from "../types/catalog";
const Context = createContext<{
  saved: Product[];
  toggle: (p: Product) => void;
  notify: (s: string) => void;
}>({ saved: [], toggle: () => {}, notify: () => {} });
export const useStorefront = () => useContext(Context);
export function StorefrontProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Product[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem("agristore-saved") || "[]");
      return Array.isArray(v)
        ? v.filter(
            (p) =>
              p &&
              typeof p.id === "string" &&
              !p.id.startsWith("demo-") &&
              !p.id.startsWith("sample-") &&
              !(typeof p.sku === "string" && /^(DEMO|SAMPLE)-/.test(p.sku)) &&
              typeof p.name === "string" &&
              Array.isArray(p.imageUrls),
          )
        : [];
    } catch {
      return [];
    }
  });
  const [message, notify] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem("agristore-saved", JSON.stringify(saved));
    } catch {}
  }, [saved]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => notify(""), 4000);
    return () => clearTimeout(timer);
  }, [message]);
  const toggle = (p: Product) => {
    const exists = saved.some((item) => item.id === p.id);
    setSaved((previous) =>
      exists ? previous.filter((item) => item.id !== p.id) : [...previous, p],
    );
    notify(
      exists ? "Removed from saved products" : "Product saved on this device",
    );
  };
  return (
    <Context.Provider value={{ saved, toggle, notify }}>
      {children}
      {message && (
        <div className="store-toast" role="status">
          {message}
          <button aria-label="Dismiss notification" onClick={() => notify("")}>
            <X size={18} />
          </button>
        </div>
      )}
    </Context.Provider>
  );
}
