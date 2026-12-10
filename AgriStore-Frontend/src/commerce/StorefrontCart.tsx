import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { CartPage, CustomerArea } from "./pages/CommercePages";
import { api } from "./services/api";
import { messageFor, type Cart as ServerCart } from "./services/commerce";
import { useCatalogue } from "../context/Catalogue";
import { useStore } from "../context/Store";
import { Cart } from "../pages/Cart";

export function StorefrontCart() {
  const { user, loading } = useAuth();
  if (loading)
    return <main className="standard-page">Checking your session…</main>;
  if (!user) return <Cart />;
  return <CustomerCart key={user.uid} />;
}

function CustomerCart() {
  const { cart, quantity } = useStore();
  const { byId, ready } = useCatalogue();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);

  async function transferCart() {
    setStarted(true);
    setBusy(true);
    setError("");
    try {
      const { data } = await api.get<ServerCart>("/cart");
      for (const line of cart) {
        const product = byId.get(line.id);
        const variant = product?.variants?.find(
          ({ packSize }) => packSize === line.pack,
        );
        if (!product || (product.variants?.length && !variant)) continue;
        const productId = variant
          ? product.id + "::" + variant.sku
          : product.id;
        const existing =
          data.items.find((item) => item.product.id === productId)?.quantity ??
          0;
        await api.put("/cart/items", {
          productId,
          quantity: Math.max(existing, line.quantity),
        });
        quantity(line.id, line.pack, 0);
      }
    } catch (failure) {
      setError(messageFor(failure));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (ready && cart.length && !started) void transferCart();
  }, [ready, cart, started]);

  if (cart.length || busy) {
    return (
      <CustomerArea title="Your cart">
        {busy ? (
          <p role="status">Updating your cart…</p>
        ) : (
          <>
            <p role="alert">
              {error ||
                (ready
                  ? "Some items or packs are no longer available."
                  : "The live catalogue is unavailable. Refresh the page to try again.")}
            </p>
            <ul>
              {cart.map((line) => (
                <li key={line.id + line.pack}>
                  {byId.get(line.id)?.name ?? line.id} ({line.pack}, qty{" "}
                  {line.quantity}){" "}
                  <button
                    type="button"
                    onClick={() => quantity(line.id, line.pack, 0)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            {ready && error && (
              <button type="button" onClick={() => void transferCart()}>
                Retry
              </button>
            )}
            <Link to="/shop">Continue shopping</Link>
          </>
        )}
      </CustomerArea>
    );
  }
  return <CartPage />;
}
