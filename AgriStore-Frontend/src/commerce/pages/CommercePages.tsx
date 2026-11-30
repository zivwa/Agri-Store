import { ResilientImage } from "../../components/ResilientImage";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Link, NavLink, useNavigate, useParams } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  MapPin,
  UserRound,
  LayoutDashboard,
  ArrowRight,
  LogOut,
  ImageOff,
  CreditCard,
  Banknote,
  ShieldCheck,
} from "lucide-react";
import { api, resolveMediaUrl } from "../services/api";
import { useAuth } from "../auth/AuthContext";
import {
  guestCart,
  setGuestCart,
  money,
  messageFor,
  type Address,
  type Cart,
  type Order,
  type Profile,
  type StoreSettings,
} from "../services/commerce";
import type { Product } from "../types/catalog";
import "./commerce.css";
import "./commerce-enhancements.css";
import { useLanguage } from "../../context/Language";

export function useResource<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let active = true;
    setError("");
    setData(null);
    setLoading(true);
    if (!path) {
      setLoading(false);
      return;
    }
    api
      .get<T>(path)
      .then((r) => {
        if (active) setData(r.data);
      })
      .catch((e) => {
        if (active) setError(messageFor(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path, version]);
  return { data, loading, error, reload };
}
export function Feedback({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) {
  return (
    <>
      {error && (
        <p className="commerce-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="commerce-success" role="status">
          {message}
        </p>
      )}
    </>
  );
}
export function Pending({
  loading,
  error,
  retry,
}: {
  loading: boolean;
  error: string;
  retry: () => void;
}) {
  return loading ? (
    <p role="status">Loading…</p>
  ) : error ? (
    <div>
      <Feedback error={error} />
      <button onClick={retry}>Try again</button>
    </div>
  ) : null;
}
export function CustomerArea({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [logoutError, setLogoutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    setSigningOut(true);
    setLogoutError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(messageFor(error));
      setSigningOut(false);
    }
  }
  return (
    <section className="container commerce-page account-area">
      <div className="page-heading account-page-heading">
        <h1>{t(title)}</h1>
        <Link className="account-shop-link" to="/shop">
          {t("Continue shopping")} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="customer-workspace">
        <nav className="account-nav" aria-label={t("Your account")}>
          {(
            [
              ["/account", "Dashboard", LayoutDashboard],
              ["/profile", "My profile", UserRound],
              ["/my-orders", "My orders", Package],
              ["/addresses", "My addresses", MapPin],
              ["/cart", "Cart", ShoppingBag],
            ] as const
          ).map(([to, label, Icon]) => (
            <NavLink to={to} key={to} end={to !== "/my-orders"}>
              <Icon size={19} aria-hidden="true" />
              <span>{t(label)}</span>
            </NavLink>
          ))}
          <button
            type="button"
            className="account-sign-out"
            disabled={signingOut}
            onClick={() => void signOut()}
          >
            <LogOut size={19} aria-hidden="true" />
            <span>{t(signingOut ? "Signing out…" : "Log out")}</span>
          </button>
          {logoutError && (
            <p className="account-nav-error" role="alert">
              {logoutError}
            </p>
          )}
        </nav>
        <div className="workspace-main">{children}</div>
      </div>
    </section>
  );
}
export function DashboardPage() {
  const { user, role } = useAuth();
  const { t } = useLanguage();
  const orders = useResource<Order[]>("/orders");
  const addresses = useResource<Address[]>("/addresses");
  const recent = [...(orders.data ?? [])].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
  const inProgress = recent.filter(
    (order) => !["DELIVERED", "CANCELLED"].includes(order.status),
  ).length;
  return (
    <CustomerArea title="My account">
      <section className="account-welcome">
        <div>
          <h2>{t("Welcome")}{user?.displayName ? ", " + user.displayName : ""}</h2>
          {user?.email && <p>{user.email}</p>}
        </div>
        {role === "ADMIN" && (
          <Link className="primary-button" to="/admin">
            {t("Open admin dashboard")}
          </Link>
        )}
      </section>
      <div className="account-shortcuts">
        <Link to="/my-orders">
          <Package size={24} aria-hidden="true" />
          <div>
            <h3>{t("My orders")}</h3>
            <p>
              {orders.data
                ? `${recent.length} ${t("total")} · ${inProgress} ${t("in progress")}`
                : t("View purchases and delivery status")}
            </p>
          </div>
        </Link>
        <Link to="/addresses">
          <MapPin size={24} aria-hidden="true" />
          <div>
            <h3>{t("Delivery addresses")}</h3>
            <p>
              {addresses.data
                ? `${addresses.data.length} ${t("saved")}`
                : t("Manage saved delivery locations")}
            </p>
          </div>
        </Link>
        <Link to="/profile">
          <UserRound size={24} aria-hidden="true" />
          <div>
            <h3>{t("My profile")}</h3>
            <p>{t("Update your name and phone")}</p>
          </div>
        </Link>
        <Link to="/cart">
          <ShoppingBag size={24} aria-hidden="true" />
          <div>
            <h3>{t("Shopping cart")}</h3>
            <p>{t("Review items before checkout")}</p>
          </div>
        </Link>
      </div>
      <section aria-labelledby="account-recent-orders">
        <div className="account-section-heading">
          <h2 id="account-recent-orders">{t("Recent orders")}</h2>
          {recent.length > 0 && <Link to="/my-orders">{t("View all orders")}</Link>}
        </div>
        <Pending {...orders} retry={orders.reload} />
        {orders.data && <OrderList orders={recent.slice(0, 3)} />}
      </section>
    </CustomerArea>
  );
}

export function ProfilePage() {
  const { t } = useLanguage();
  const resource = useResource<Profile>("/profile");
  const [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api.put("/profile", Object.fromEntries(form));
      resource.reload();
      setMessage(t("Profile saved."));
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <CustomerArea title="My profile">
      <Pending {...resource} retry={resource.reload} />
      {resource.data && (
        <>
          <form className="commerce-form profile-form" onSubmit={submit}>
            <div className="profile-identity">
              <div className="profile-avatar" aria-hidden="true">
                {(resource.data.name || resource.data.email)
                  .slice(0, 1)
                  .toUpperCase()}
              </div>
              <div>
                <h2>{resource.data.name || t("Your profile")}</h2>
                <p>{resource.data.email}</p>
                <span>{t("Account details")}</span>
              </div>
            </div>
            <div className="profile-form-heading">
              <h3>{t("Personal information")}</h3>
              <p>
                {t(
                  "Keep your contact details current for order updates and delivery.",
                )}
              </p>
            </div>
            <label>
              {t("Full name")}
              <input
                name="name"
                defaultValue={resource.data.name}
                autoComplete="name"
                required
                maxLength={120}
              />
            </label>
            <label>
              {t("Phone")}
              <input
                name="phone"
                defaultValue={resource.data.phone}
                autoComplete="tel"
                maxLength={25}
              />
            </label>
            <button className="primary-button" disabled={busy}>
              {busy ? t("Saving…") : t("Save profile")}
            </button>
            <Feedback error={error} message={message} />
          </form>
          <div className="profile-shortcuts">
            <Link to="/my-orders">
              <Package size={22} />
              <strong>{t("My orders")}</strong>
              <span>{t("View purchases and track progress")}</span>
            </Link>
            <Link to="/addresses">
              <MapPin size={22} />
              <strong>{t("My addresses")}</strong>
              <span>{t("Manage delivery locations")}</span>
            </Link>
          </div>
        </>
      )}
    </CustomerArea>
  );
}
export function AddressesPage() {
  const { t } = useLanguage();
  const resource = useResource<Address[]>("/addresses");
  const [editing, setEditing] = useState<Address | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const input = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError("");
    try {
      if (editing) await api.put(`/addresses/${editing.id}`, input);
      else await api.post("/addresses", input);
      setEditing(null);
      form.reset();
      resource.reload();
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    if (!confirm(t("Delete this delivery address?"))) return;
    setBusy(true);
    try {
      await api.delete(`/addresses/${id}`);
      resource.reload();
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <CustomerArea title="My addresses">
      <Pending {...resource} retry={resource.reload} />
      <div className="address-list">
        {resource.data?.map((a) => (
          <article key={a.id}>
            <h3>{a.name}</h3>
            <p>
              {a.line1}
              <br />
              {a.city}, {a.state} {a.postalCode}
              <br />
              {a.phone}
            </p>
            <div className="button-row">
              <button disabled={busy} onClick={() => setEditing(a)}>
                {t("Edit address")}
              </button>
              <button disabled={busy} onClick={() => remove(a.id)}>
                {t("Delete")}
              </button>
            </div>
          </article>
        ))}
        {resource.data?.length === 0 && (
          <p>{t("No addresses yet. Add your first delivery address below.")}</p>
        )}
      </div>
      <h2>{editing ? t("Edit address") : t("Add delivery address")}</h2>
      <form
        key={editing?.id ?? "new"}
        className="commerce-form form-columns account-address-form"
        onSubmit={save}
      >
        {(
          [
            ["name", "Recipient name", "name"],
            ["line1", "Street address", "street-address"],
            ["city", "City", "address-level2"],
            ["state", "State", "address-level1"],
            ["postalCode", "Postal code", "postal-code"],
            ["phone", "Phone", "tel"],
          ] as const
        ).map(([name, label, complete]) => (
          <label key={name}>
            {t(label)}
            <input
              name={name}
              defaultValue={editing?.[name] ?? ""}
              autoComplete={complete}
              required
              maxLength={name === "line1" ? 300 : name === "phone" ? 25 : 120}
              pattern={
                name === "postalCode"
                  ? "[0-9]{6}"
                  : name === "phone"
                    ? "[+0-9 ()-]{7,25}"
                    : undefined
              }
            />
          </label>
        ))}
        <div className="button-row">
          <button className="primary-button" disabled={busy}>
            {busy ? t("Saving…") : t("Save address")}
          </button>
          {editing && (
            <button type="button" onClick={() => setEditing(null)}>
              {t("Cancel edit")}
            </button>
          )}
        </div>
        <Feedback error={error} />
      </form>
    </CustomerArea>
  );
}
export function ProductDetailPage() {
  const { t } = useLanguage();
  const { slug } = useParams();
  const resource = useResource<Product>(
    `/products/${encodeURIComponent(slug ?? "")}`,
  );
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function add() {
    if (!resource.data) return;
    setBusy(true);
    setError("");
    try {
      const p = resource.data;
      if (user) {
        const { data } = await api.get<Cart>("/cart");
        const existing =
          data.items.find((i) => i.product.id === p.id)?.quantity ?? 0;
        await api.put("/cart/items", {
          productId: p.id,
          quantity: existing + quantity,
        });
      } else {
        const lines = guestCart(),
          current = lines.find((i) => i.product.id === p.id);
        const total = (current?.quantity ?? 0) + quantity;
        if (
          (p.availableStock != null && total > p.availableStock) ||
          total > 99
        )
          throw new Error("Requested quantity exceeds available stock.");
        if (current) current.quantity = total;
        else lines.push({ product: p, quantity });
        setGuestCart(lines);
      }
      navigate("/cart");
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }
  const p = resource.data;
  return (
    <section className="container commerce-page">
      <Link to="/shop">← {t("All products")}</Link>
      <Pending {...resource} retry={resource.reload} />
      {p && (
        <div className="product-detail">
          <div className="product-detail-image">
            {p.imageUrls[0] ? (
              <ResilientImage
                src={resolveMediaUrl(p.imageUrls[0])}
                alt={p.name}
              />
            ) : (
              <ImageOff size={72} aria-label={t("Product image unavailable")} />
            )}
          </div>
          <div>
            <h1>{p.name}</h1>
            <p>
              {p.sku} · {p.brand}
            </p>
            <p className="detail-price">{money(p.pricePaise)}</p>
            <p>{p.description}</p>
            <p>
              {!p.active || p.availableStock === 0
                ? t("Out of stock")
                : p.availableStock == null
                  ? t("Available")
                  : `${p.availableStock} ${t("available")}`}
            </p>
            <label className="quantity-label">
              {t("Quantity")}
              <input
                type="number"
                min={1}
                max={Math.min(p.availableStock ?? 99, 99)}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </label>
            <button
              className="primary-button"
              disabled={
                busy ||
                !p.active ||
                quantity < 1 ||
                !Number.isInteger(quantity) ||
                (p.availableStock != null &&
                  quantity > Math.min(p.availableStock, 99))
              }
              onClick={add}
            >
              {busy ? t("Adding…") : t("Add to cart")}
            </button>
            <Feedback error={error} />
          </div>
        </div>
      )}
    </section>
  );
}
let mergeInFlight: Promise<void> | null = null;
async function mergeGuest() {
  if (mergeInFlight) return mergeInFlight;
  mergeInFlight = (async () => {
    const lines = guestCart();
    if (!lines.length) return;
    const { data } = await api.get<Cart>("/cart");
    for (const line of lines) {
      await api.put("/cart/items", {
        productId: line.product.id,
        quantity: Math.max(
          line.quantity,
          data.items.find((i) => i.product.id === line.product.id)?.quantity ??
            0,
        ),
      });
      setGuestCart(guestCart().filter((i) => i.product.id !== line.product.id));
    }
  })();
  try {
    await mergeInFlight;
  } finally {
    mergeInFlight = null;
  }
}
export function CartPage() {
  const { t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (user) {
        await mergeGuest();
        setCart((await api.get<Cart>("/cart")).data);
      } else {
        const items = guestCart().map((l) => ({
          ...l,
          lineTotalPaise: l.quantity * l.product.pricePaise,
        }));
        setCart({
          items,
          totalPaise: items.reduce((v, l) => v + l.lineTotalPaise, 0),
        });
      }
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setLoading(false);
    }
  }, [user]);
  useEffect(() => {
    if (!authLoading) void load();
  }, [authLoading, load]);
  async function update(id: string, quantity: number) {
    setBusy(true);
    setError("");
    try {
      if (user) await api.put("/cart/items", { productId: id, quantity });
      else
        setGuestCart(
          guestCart()
            .map((l) => (l.product.id === id ? { ...l, quantity } : l))
            .filter((l) => l.quantity > 0),
        );
      await load();
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <CustomerArea title="Your cart">
      <Pending loading={loading} error={error} retry={load} />
      {cart && (
        <>
          {cart.items.length === 0 ? (
            <div className="empty-state">
              <ShoppingBag size={40} />
              <h2>{t("Your cart is ready for a fresh start")}</h2>
              <p>{t("Explore seeds, nutrients and farm essentials.")}</p>
              <Link className="primary-button" to="/shop">
                {t("Browse products")}
              </Link>
            </div>
          ) : (
            <div className="commerce-cart-layout">
              <div className="cart-lines">
                {cart.items.map((l) => (
                  <article key={l.product.id}>
                    <Link
                      className="commerce-product-image"
                      to={`/product/${l.product.id.split("::")[0]}`}
                      aria-label={`${t("View")} ${l.product.name}`}
                    >
                      {l.product.imageUrls?.[0] ? (
                        <ResilientImage
                          src={resolveMediaUrl(l.product.imageUrls[0])}
                          alt={l.product.name}
                          loading="lazy"
                        />
                      ) : (
                        <ImageOff size={30} aria-label={t("Image unavailable")} />
                      )}
                    </Link>
                    <div className="cart-line-info">
                      <Link to={`/product/${l.product.id.split("::")[0]}`}>
                        <h2>{l.product.name}</h2>
                      </Link>
                      <p>
                        {money(l.product.pricePaise)} each
                        {l.product.availableStock != null &&
                          ` · ${l.product.availableStock} ${t("in stock")}`}
                      </p>
                    </div>
                    <div className="quantity-controls">
                      <button
                        aria-label={`${t("Decrease")} ${l.product.name}`}
                        disabled={busy}
                        onClick={() => update(l.product.id, l.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{l.quantity}</span>
                      <button
                        aria-label={`${t("Increase")} ${l.product.name}`}
                        disabled={
                          busy ||
                          (l.product.availableStock != null &&
                            l.quantity >=
                              Math.min(l.product.availableStock, 99))
                        }
                        onClick={() => update(l.product.id, l.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <strong>{money(l.lineTotalPaise)}</strong>
                    <button
                      disabled={busy}
                      onClick={() => update(l.product.id, 0)}
                    >
                      {t("Remove")}
                    </button>
                  </article>
                ))}
              </div>
              <aside className="cart-summary">
                <h2>{t("Order summary")}</h2>
                <div className="summary-row">
                  <span>
                    {t("Items")} (
                    {cart.items.reduce(
                      (count, line) => count + line.quantity,
                      0,
                    )}
                    )
                  </span>
                  <strong>{money(cart.totalPaise)}</strong>
                </div>
                <div className="summary-row">
                  <span>{t("Delivery")}</span>
                  <strong>{t("Included")}</strong>
                </div>
                <div className="summary-total">
                  <span>{t("Total")}</span>
                  <strong>{money(cart.totalPaise)}</strong>
                </div>
                <p>{t("Final availability is confirmed at checkout.")}</p>
                {user ? (
                  <Link className="primary-button" to="/checkout">
                    {t("Proceed to checkout")}
                  </Link>
                ) : (
                  <Link
                    className="primary-button"
                    to="/login"
                    state={{ from: "/cart" }}
                  >
                    {t("Log in to checkout")}
                  </Link>
                )}
              </aside>
            </div>
          )}
        </>
      )}
    </CustomerArea>
  );
}
export function CheckoutPage() {
  const { t } = useLanguage();
  const addresses = useResource<Address[]>("/addresses"),
    cart = useResource<Cart>("/cart"),
    store = useResource<{ settings: StoreSettings; testPayments: boolean }>(
      "/store",
    );
  type Quote = {
    couponCode: string;
    subtotalPaise: number;
    discountPaise: number;
    totalPaise: number;
  };
  const [coupon, setCoupon] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [address, setAddress] = useState(""),
    [method, setMethod] = useState("COD"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function applyCoupon() {
    setError("");
    setQuoting(true);
    try {
      const { data } = await api.post<Quote>("/checkout/quote", {
        couponCode: coupon,
      });
      setQuote(data);
    } catch (error) {
      setQuote(null);
      setError(messageFor(error));
    } finally {
      setQuoting(false);
    }
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const key =
        sessionStorage.getItem("agristore-checkout-key") ?? crypto.randomUUID();
      sessionStorage.setItem("agristore-checkout-key", key);
      const { data } = await api.post<Order>(
        "/orders",
        {
          addressId: address || addresses.data?.[0]?.id,
          paymentMethod: method,
          couponCode: quote?.couponCode,
        },
        { headers: { "Idempotency-Key": key } },
      );
      sessionStorage.removeItem("agristore-checkout-key");
      window.dispatchEvent(new Event("agristore:cart-updated"));
      navigate(
        data.status === "PAYMENT_PENDING"
          ? `/payment/${data.id}`
          : `/order-success/${data.id}`,
      );
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <CustomerArea title="Checkout">
      <Pending {...cart} retry={cart.reload} />
      <Pending {...addresses} retry={addresses.reload} />
      <Pending {...store} retry={store.reload} />
      {cart.data && addresses.data && store.data && (
        <>
          {!cart.data.items.length ? (
            <p>
              {t("Your cart is empty.")} <Link to="/shop">{t("Browse products")}</Link>
            </p>
          ) : !addresses.data.length ? (
            <p>
              {t("Add a delivery address before placing your order.")}{" "}
              <Link className="primary-button" to="/addresses">
                {t("Add address")}
              </Link>
            </p>
          ) : (
            <form className="commerce-form checkout-form" onSubmit={submit}>
              <h2>{t("Delivery address")}</h2>
              <label>
                {t("Choose address")}
                <select
                  value={address || addresses.data[0].id}
                  onChange={(e) => setAddress(e.target.value)}
                >
                  {addresses.data.map((a) => (
                    <option value={a.id} key={a.id}>
                      {a.name} — {a.line1}, {a.city} {a.postalCode}
                    </option>
                  ))}
                </select>
              </label>
              <Link to="/addresses">{t("Manage addresses")}</Link>
              <h2>{t("Payment")}</h2>
              <div
                className="payment-methods"
                role="radiogroup"
                aria-label={t("Payment method")}
              >
                <label className={method === "COD" ? "selected" : ""}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={method === "COD"}
                    onChange={() => setMethod("COD")}
                  />
                  <Banknote size={23} />
                  <span>
                    <strong>{t("Cash on delivery")}</strong>
                    <small>{t("Pay when your order arrives")}</small>
                  </span>
                </label>
                <label className={method === "ONLINE" ? "selected" : ""}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="ONLINE"
                    disabled
                    checked={false}
                  />
                  <CreditCard size={23} />
                  <span>
                    <strong>Online payment</strong>
                    <small>
                      Unavailable until a payment provider is configured
                    </small>
                  </span>
                </label>
                {store.data.testPayments && (
                  <label className={method === "TEST" ? "selected" : ""}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="TEST"
                      checked={method === "TEST"}
                      onChange={() => setMethod("TEST")}
                    />
                    <CreditCard size={23} />
                    <span>
                      <strong>Test payment</strong>
                      <small>Simulation only · no charge</small>
                    </span>
                  </label>
                )}
              </div>
              <h2>{t("Review your items")}</h2>
              <div className="checkout-lines">
                {cart.data.items.map((l) => (
                  <div className="checkout-line" key={l.product.id}>
                    <div className="commerce-product-image">
                      {l.product.imageUrls?.[0] ? (
                        <ResilientImage
                          src={resolveMediaUrl(l.product.imageUrls[0])}
                          alt={l.product.name}
                        />
                      ) : (
                        <ImageOff size={28} aria-label={t("Image unavailable")} />
                      )}
                    </div>
                    <div>
                      <strong>{l.product.name}</strong>
                      <small>
                        {t("Qty")} {l.quantity} · {money(l.product.pricePaise)} {t("each")}
                      </small>
                    </div>
                    <strong>{money(l.lineTotalPaise)}</strong>
                  </div>
                ))}
              </div>
              <label>
                {t("Coupon code")}
                <input
                  value={coupon}
                  onChange={(event) => {
                    setCoupon(event.target.value);
                    setQuote(null);
                  }}
                  disabled={quoting || busy}
                />
              </label>
              <button
                type="button"
                className="primary-button"
                disabled={!coupon.trim() || quoting || busy}
                onClick={() => void applyCoupon()}
              >
                {quoting ? t("Applying…") : t("Apply coupon")}
              </button>
              <div className="checkout-totals">
                <div>
                  <span>{t("Subtotal")}</span>
                  <strong>{money(cart.data.totalPaise)}</strong>
                </div>
                {quote && (
                  <div>
                    <span>{t("Discount")} ({quote.couponCode})</span>
                    <strong>−{money(quote.discountPaise)}</strong>
                  </div>
                )}
                <div className="grand-total">
                  <span>{t("Total to pay")}</span>
                  <strong>
                    {money(quote?.totalPaise ?? cart.data.totalPaise)}
                  </strong>
                </div>
              </div>
              <p className="checkout-assurance">
                <ShieldCheck size={18} />{" "}
                {t("Your order details are reviewed before placement.")}
              </p>
              <button
                className="primary-button"
                disabled={busy || quoting || (!!coupon.trim() && !quote)}
              >
                {busy
                  ? t("Placing order…")
                  : method === "TEST"
                    ? t("Continue to test payment")
                    : t("Place order")}
              </button>
              <Feedback error={error} />
            </form>
          )}
        </>
      )}
    </CustomerArea>
  );
}
export function OrderList({ orders }: { orders: Order[] }) {
  const { language, t } = useLanguage();
  return orders.length ? (
    <div className="order-list">
      {orders.map((o) => (
        <Link to={`/my-orders/${o.id}`} key={o.id}>
          <span className="commerce-product-image order-preview">
            {o.items[0]?.imageUrl ? (
              <ResilientImage
                src={resolveMediaUrl(o.items[0].imageUrl)}
                alt={o.items[0].name}
                loading="lazy"
              />
            ) : (
              <ImageOff size={26} aria-label={t("Image unavailable")} />
            )}
          </span>
          <div>
            <strong>{t("Order")} {o.id.slice(0, 8)}</strong>
            <p>
              {new Date(o.createdAt).toLocaleDateString(
                language === "hi" ? "hi-IN" : "en-IN",
              )} · {o.items.length} {t("item types")}
            </p>
          </div>
          <span className="status-badge">{t(o.status.replaceAll("_", " "))}</span>
          <strong>{money(o.totalPaise)}</strong>
        </Link>
      ))}
    </div>
  ) : (
    <div className="empty-state">
      <h3>{t("No orders yet")}</h3>
      <p>{t("Your order history will appear here after checkout.")}</p>
      <Link to="/shop">{t("Explore products")}</Link>
    </div>
  );
}
export function OrdersPage() {
  const resource = useResource<Order[]>("/orders");
  return (
    <CustomerArea title="My orders">
      <Pending {...resource} retry={resource.reload} />
      {resource.data && <OrderList orders={resource.data} />}
    </CustomerArea>
  );
}
export function OrderDetailPage({
  payment = false,
  confirmation = false,
}: {
  payment?: boolean;
  confirmation?: boolean;
}) {
  const { t } = useLanguage();
  const { id, orderId } = useParams();
  const resource = useResource<Order>(`/orders/${id ?? orderId}`);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const o = resource.data;
  async function pay(success: boolean) {
    if (!o) return;
    setBusy(true);
    setError("");
    try {
      await api.post(`/orders/${o.id}/test-payment`, { success });
      navigate(success ? `/order-success/${o.id}` : `/my-orders/${o.id}`, {
        replace: true,
      });
      resource.reload();
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <CustomerArea
      title={
        payment
          ? "Test payment"
          : confirmation
            ? "Order confirmation"
            : "Order details"
      }
    >
      <Pending {...resource} retry={resource.reload} />
      {o && (
        <>
          <h2>
            {confirmation
              ? t("Your order has been placed")
              : `${t("Order")} ${o.id.slice(0, 8)}`}
          </h2>
          <p className="order-reference">{t("Reference")}: {o.id}</p>
          <p>
            <span className="status-badge">
              {o.status.replaceAll("_", " ")}
            </span>{" "}
            · {t("Payment")}: {t(o.paymentStatus.replaceAll("_", " "))}
          </p>
          <div className="checkout-lines">
            {o.items.map((l) => (
              <div className="checkout-line" key={l.productId}>
                <div className="commerce-product-image">
                  {l.imageUrl ? (
                    <ResilientImage
                      src={resolveMediaUrl(l.imageUrl)}
                      alt={l.name}
                      loading="lazy"
                    />
                  ) : (
                    <ImageOff size={28} aria-label={t("Image unavailable")} />
                  )}
                </div>
                <div>
                  <strong>{l.name}</strong>
                  <small>
                    {t("Qty")} {l.quantity} · {money(l.unitPricePaise)} {t("each")}
                  </small>
                </div>
                <strong>{money(l.unitPricePaise * l.quantity)}</strong>
              </div>
            ))}
          </div>
          {!!o.discountPaise && (
            <p className="order-discount">
              {t("Coupon")} {o.couponCode}: −{money(o.discountPaise)}
            </p>
          )}
          <h3>{t("Total")} {money(o.totalPaise)}</h3>
          <h3>{t("Deliver to")}</h3>
          <p>
            {o.address.name}
            <br />
            {o.address.line1}
            <br />
            {o.address.city}, {o.address.state} {o.address.postalCode}
            <br />
            {o.address.phone}
          </p>
          {o.status === "PAYMENT_PENDING" && (
            <div className="payment-actions">
              <p className="environment-note">
                {t("This is a payment simulation. No card details or money are collected.")}
              </p>
              <div className="button-row">
                <button
                  className="primary-button"
                  disabled={busy}
                  onClick={() => pay(true)}
                >
                  {t("Complete test payment")}
                </button>
                <button disabled={busy} onClick={() => pay(false)}>
                  {t("Simulate declined payment")}
                </button>
              </div>
            </div>
          )}
          {o.status === "PAYMENT_FAILED" && (
            <p role="alert">
              {t("The test payment was declined. Stock was released. You can place a new order from the catalogue.")}
            </p>
          )}
          <Feedback error={error} />
          <Link to="/my-orders">{t("View all orders")}</Link>
        </>
      )}
    </CustomerArea>
  );
}
export function AboutPage() {
  const { t } = useLanguage();
  return (
    <section className="container commerce-page prose-page">
      <h1>{t("About AgroCare")}</h1>
      <p>
        {t("AgroCare brings seeds, crop care and farm essentials into one shopping experience.")}
      </p>
      <h2>{t("Find what your farm needs")}</h2>
      <p>
        {t("Browse products by category, keep your delivery addresses together and follow your orders from your account.")}
      </p>
      <p>
        {t("This development store uses sample inventory. No real purchases or deliveries are processed.")}
      </p>
      <Link className="primary-button" to="/shop">
        {t("Explore the catalogue")}
      </Link>
    </section>
  );
}
export function ContactPage() {
  const { t } = useLanguage();
  const store = useResource<{ settings: StoreSettings }>("/store");
  const [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api.post("/contact", Object.fromEntries(new FormData(form)));
      setMessage(
        t("Your message was saved. The store team can view it in the admin inbox."),
      );
      form.reset();
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="container commerce-page prose-page">
      <h1>{t("Contact us")}</h1>
      <p>{t("Ask about products, your account or an order.")}</p>
      {store.data &&
        store.data.settings.contactEmail !== "support@example.com" && (
          <p>
            {t("Email")}: {store.data.settings.contactEmail}
            <br />
            {store.data.settings.supportPhone}
          </p>
        )}
      <form className="commerce-form" onSubmit={submit}>
        <label>
          {t("Name")}
          <input name="name" required autoComplete="name" maxLength={120} />
        </label>
        <label>
          {t("Email")}
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={254}
          />
        </label>
        <label>
          {t("Message")}
          <textarea name="message" required maxLength={4000} rows={6} />
        </label>
        <button className="primary-button" disabled={busy}>
          {busy ? t("Sending…") : t("Send message")}
        </button>
        <Feedback error={error} message={message} />
      </form>
    </section>
  );
}
