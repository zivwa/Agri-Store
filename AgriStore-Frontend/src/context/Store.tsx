import { useCatalogue } from "./Catalogue";
import { useAuth } from "../commerce/auth/AuthContext";
import { api } from "../commerce/services/api";
import { messageFor } from "../commerce/services/commerce";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { CartItem, Product, FarmProfile } from "../types";
import { readStore, writeStore } from "../services/storage";
import { addToCart, setCartQuantity } from "../lib/cart";
interface State {
  cart: CartItem[];
  wishlist: string[];
  compare: string[];
  farm: FarmProfile;
  toast: string;
  add: (
    p: Product,
    quantity?: number,
    pack?: string,
    price?: number,
  ) => Promise<boolean>;
  quantity: (id: string, pack: string, n: number) => void;
  wish: (id: string) => void;
  comparison: (id: string) => void;
  updateFarm: (f: FarmProfile) => void;
  notify: (s: string) => void;
}
const Context = createContext<State | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { ready, byId } = useCatalogue();
  const [cart, setCart] = useState(() => readStore<CartItem[]>("cart", []));
  const [wishlist, setWishlist] = useState(() =>
    readStore<string[]>("wishlist", []),
  );
  const [compare, setCompare] = useState(() =>
    readStore<string[]>("compare", []),
  );
  const [farm, setFarm] = useState(() =>
    readStore<FarmProfile>("farm", {
      crop: "Rice (Paddy)",
      location: "Bengaluru, Karnataka",
      sowingDate: "2026-10-10",
      acreage: "5 Acres",
      stage: "Vegetative",
    }),
  );
  const [toast, setToast] = useState("");
  function notify(s: string) {
    setToast(s);
    window.setTimeout(() => setToast(""), 3200);
  }
  async function add(p: Product, n = 1, pack = p.pack, price = p.price) {
    if (user) {
      const product = byId.get(p.id);
      const variant = product?.variants?.find(
        ({ packSize }) => packSize === pack,
      );
      if (!product || (product.variants?.length && !variant)) {
        notify(
          ready
            ? "This product or pack is unavailable."
            : "The live catalogue is unavailable. Please try again.",
        );
        return false;
      }
      try {
        await api.post("/cart/items", {
          productId: product.id,
          variantSku: variant?.sku,
          quantity: n,
        });
      } catch (error) {
        notify(messageFor(error));
        return false;
      }
      notify(p.name + " added to cart");
      return true;
    }
    setCart((prev) => {
      const next = addToCart(prev, p, n, pack, price);
      writeStore("cart", next);
      return next;
    });
    notify(p.name + " added to cart");
    return true;
  }
  function quantity(id: string, pack: string, n: number) {
    setCart((prev) => {
      const next = setCartQuantity(prev, id, pack, n);
      writeStore("cart", next);
      return next;
    });
  }
  function wish(id: string) {
    setWishlist((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      writeStore("wishlist", next);
      return next;
    });
  }
  function comparison(id: string) {
    setCompare((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((x) => x !== id);
        writeStore("compare", next);
        return next;
      }
      if (prev.length >= 3) {
        notify("You can compare up to 3 products.");
        return prev;
      }
      const next = [...prev, id];
      writeStore("compare", next);
      return next;
    });
  }
  function updateFarm(f: FarmProfile) {
    setFarm(f);
    writeStore("farm", f);
    notify("Your farm profile has been updated.");
  }
  return (
    <Context.Provider
      value={{
        cart,
        wishlist,
        compare,
        farm,
        toast,
        add,
        quantity,
        wish,
        comparison,
        updateFarm,
        notify,
      }}
    >
      {children}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error("StoreProvider is required");
  return value;
}
