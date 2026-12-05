import { ResilientImage } from "../components/ResilientImage";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, Scale, ShieldCheck } from "lucide-react";
import { asset, money } from "../data/catalogue";
import { useStore } from "../context/Store";
import { cartTotals } from "../lib/cart";
import { EmptyState, Heading } from "../components/ui";
import { useCatalogue } from "../context/Catalogue";
export function Cart() {
  const store = useStore();
  const { products } = useCatalogue();
  const { subtotal, shipping } = cartTotals(store.cart);
  if (!store.cart.length)
    return (
      <main className="standard-page">
        <EmptyState title="Your cart is empty">
          Add products for your farm to get started.
        </EmptyState>
      </main>
    );
  return (
    <main className="standard-page">
      <Heading>Your Shopping Cart</Heading>
      <div className="cart-layout">
        <section className="cart-items">
          {store.cart.map((item) => {
            const p = products.find((p) => p.id === item.id);
            if (!p)
              return (
                <article key={item.id + item.pack} className="cart-item">
                  <p>This item is no longer available.</p>
                  <button onClick={() => store.quantity(item.id, item.pack, 0)}>
                    Remove
                  </button>
                </article>
              );
            return (
              <article key={item.id + item.pack} className="cart-item">
                <Link to={"/product/" + p.id}>
                  <ResilientImage src={asset(p.image)} alt={p.name} />
                </Link>
                <div>
                  <Link to={"/product/" + p.id}>
                    <h3>{p.name}</h3>
                  </Link>
                  <p>Pack: {item.pack}</p>
                  <span className="stock">In stock</span>
                  <strong>{money(item.price)}</strong>
                </div>
                <div className="quantity-control">
                  <button
                    aria-label={"Decrease " + p.name}
                    onClick={() =>
                      store.quantity(item.id, item.pack, item.quantity - 1)
                    }
                  >
                    <Minus size={16} />
                  </button>
                  <b>{item.quantity}</b>
                  <button
                    disabled={item.quantity >= p.stock}
                    aria-label={"Increase " + p.name}
                    onClick={() =>
                      store.quantity(item.id, item.pack, item.quantity + 1)
                    }
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <b>{money(item.price * item.quantity)}</b>
                <button
                  className="remove-item"
                  aria-label={"Remove " + p.name}
                  onClick={() => store.quantity(item.id, item.pack, 0)}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            );
          })}
          <Link to="/shop" className="button outline">
            Continue Shopping
          </Link>
        </section>
        <aside className="order-summary panel">
          <h2>Order Summary</h2>
          <div>
            <span>Subtotal</span>
            <b>{money(subtotal)}</b>
          </div>
          <div>
            <span>Delivery</span>
            <b>{shipping ? money(shipping) : "FREE"}</b>
          </div>
          <div className="order-total">
            <span>Total</span>
            <strong>{money(subtotal + shipping)}</strong>
          </div>
          <p>Inclusive of all taxes. Delivery charges are illustrative.</p>
          <Link className="button green" to="/login" state={{ from: "/cart" }}>
            <ShieldCheck size={18} /> Sign in to checkout
          </Link>
        </aside>
      </div>
    </main>
  );
}
