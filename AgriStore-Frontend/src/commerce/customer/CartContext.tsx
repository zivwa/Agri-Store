import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";
import { useAuth } from "../auth/AuthContext";
import { customerApi, customerError } from "./api";
import type { Cart } from "./types";
import { guestCart } from "../services/commerce";
const empty: Cart = { items: [], itemsSubtotalPaise: 0, currency: "INR" };
function guestSummary(): Cart { const items=guestCart().map(line=>({productId:line.product.id,quantity:line.quantity,name:line.product.name,unitPricePaise:line.product.pricePaise,lineTotalPaise:line.product.pricePaise*line.quantity,availableStock:line.product.availableStock,active:line.product.active,imageUrl:line.product.imageUrls[0]||null}));return {items,itemsSubtotalPaise:items.reduce((sum,item)=>sum+item.lineTotalPaise,0),currency:"INR"}; }
type CartState = {
  cart: Cart;
  loading: boolean;
  busy: boolean;
  error: string;
  reload: () => Promise<void>;
  add: (id: string) => Promise<void>;
  update: (id: string, quantity: number) => Promise<void>;
  remove: (id: string) => Promise<void>;
};
export const CartContext = createContext<CartState | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return <CustomerCart key={user?.uid || "guest"}>{children}</CustomerCart>;
}
function CustomerCart({ children }: { children: ReactNode }) {
  const { user, role, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<Cart>(empty),
    [loading, setLoading] = useState(!!user),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const locked = useRef(false);
  const version = useRef(0);
  useEffect(() => {
    if (authLoading) return;
    if (!user || !role) {
      setCart(guestSummary());
      setLoading(false);
      return;
    }
    const abort = new AbortController();
    const request = ++version.current;
    setLoading(true);
    customerApi
      .cart(abort.signal)
      .then((data) => {
        if (!abort.signal.aborted && request === version.current) {
          setCart(data);
          setError("");
        }
      })
      .catch((e) => {
        if (!abort.signal.aborted && request === version.current)
          setError(customerError(e));
      })
      .finally(() => {
        if (!abort.signal.aborted && request === version.current)
          setLoading(false);
      });
    return () => abort.abort();
  }, [user, role, authLoading]);
  useEffect(() => {
    const changed=()=>{if(user)void customerApi.cart().then(setCart).catch(()=>{});else setCart(guestSummary());};
    window.addEventListener("agristore:cart-updated",changed);
    return ()=>window.removeEventListener("agristore:cart-updated",changed);
  },[user]);
  const reload = async () => {
    if (locked.current) return;
    const request = ++version.current;
    setLoading(true);
    try {
      const data = await customerApi.cart();
      if (request === version.current) {
        setCart(data);
        setError("");
      }
    } catch (e) {
      if (request === version.current) setError(customerError(e));
    } finally {
      if (request === version.current) setLoading(false);
    }
  };
  const mutate = async (action: () => Promise<Cart>) => {
    if (!user) throw Error("Please log in to add products to your cart.");
    if (locked.current || loading)
      throw Error("Please wait for the current cart request to finish.");
    locked.current = true;
    ++version.current;
    setBusy(true);
    try {
      setCart(await action());
      setError("");
    } catch (e) {
      const message = customerError(e);
      setError(message);
      throw Error(message);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        busy,
        error,
        reload,
        add: (id) => mutate(() => customerApi.add(id)),
        update: (id, quantity) =>
          mutate(() => customerApi.quantity(id, quantity)),
        remove: (id) => mutate(() => customerApi.remove(id)),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw Error("CartProvider is missing");
  return context;
}
