import { ResilientImage } from "../components/ResilientImage";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, Scale, ShieldCheck } from "lucide-react";
import { asset, money } from "../data/catalogue";
import { useStore } from "../context/Store";
import { cartTotals } from "../lib/cart";
import { EmptyState, Heading } from "../components/ui";
import { useCatalogue } from "../context/Catalogue";
import { useLanguage } from "../context/Language";
export function Cart() {
  const store = useStore();
  const { t } = useLanguage();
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
                  <p>{t("This item is no longer available.")}</p>
                  <button onClick={() => store.quantity(item.id, item.pack, 0)}>
                    {t("Remove")}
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
                  <p>{t("Pack")}: {item.pack}</p>
                  {p.stock != null && (
                    <span className="stock">{t("In stock")}</span>
                  )}
                  <strong>{money(item.price)}</strong>
                </div>
                <div className="quantity-control">
                  <button
                    aria-label={t("Decrease") + " " + p.name}
                    onClick={() =>
                      store.quantity(item.id, item.pack, item.quantity - 1)
                    }
                  >
                    <Minus size={16} />
                  </button>
                  <b>{item.quantity}</b>
                  <button
                    disabled={p.stock != null && item.quantity >= p.stock}
                    aria-label={t("Increase") + " " + p.name}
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
                  aria-label={t("Remove") + " " + p.name}
                  onClick={() => store.quantity(item.id, item.pack, 0)}
                >
                  <Trash2 size={18} />
                </button>
              </article>
            );
          })}
          <Link to="/shop" className="button outline">
            {t("Continue Shopping")}
          </Link>
        </section>
        <aside className="order-summary panel">
          <h2>{t("Order Summary")}</h2>
          <div>
            <span>{t("Subtotal")}</span>
            <b>{money(subtotal)}</b>
          </div>
          <div>
            <span>{t("Delivery")}</span>
            <b>{shipping ? money(shipping) : t("FREE")}</b>
          </div>
          <div className="order-total">
            <span>{t("Total")}</span>
            <strong>{money(subtotal + shipping)}</strong>
          </div>
          <p>{t("Inclusive of all taxes. Delivery charges are illustrative.")}</p>
          <Link className="button green" to="/login" state={{ from: "/cart" }}>
            <ShieldCheck size={18} /> {t("Sign in to checkout")}
          </Link>
        </aside>
      </div>
    </main>
  );
}
