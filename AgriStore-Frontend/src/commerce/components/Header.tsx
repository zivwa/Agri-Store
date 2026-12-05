import { useState } from "react";
import { Link, useMatch, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  UserRound,
  Heart,
  Languages,
} from "lucide-react";
import WeatherWidget from "./home/WeatherWidget";
import DeliveryLocation from "./DeliveryLocation";
import Brand from "./Brand";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../customer/CartContext";
import { storefront } from "../data/storefront";
import { useStorefront } from "./StorefrontUI";
import { useLanguage } from "../i18n/LanguageContext";
import TopAnnouncementBar from "./TopAnnouncementBar";
export default function Header() {
  const { language, setLanguage, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const { user } = useAuth();
  const { cart } = useCart();
  const { saved } = useStorefront();
  const navigate = useNavigate();
  const isLoginPage = useMatch("/login") !== null;
  const search = (value: string) => {
    navigate(
      "/shop" +
        (value.trim() ? "?q=" + encodeURIComponent(value.trim()) : ""),
    );
    setFocused(false);
  };
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <header className="store-header">
      <TopAnnouncementBar className="store-announcement" />
      <div className="container store-header-main">
        <Brand />
        <div className="store-header-discovery">
        <DeliveryLocation />
        <form
          className="store-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            search(query);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setFocused(false);
          }}
        >
          <input
            aria-label="Search products"
            placeholder="Search fertilizers, crops, nutrients…"
            value={query}
            onFocus={() => setFocused(true)}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button aria-label="Search">
            <Search size={21} />
          </button>
          {focused && (
            <div className="store-suggestions">
              <strong>Popular searches</strong>
              {storefront.suggestions
                .filter(
                  (s) =>
                    !query || s.toLowerCase().includes(query.toLowerCase()),
                )
                .map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => {
                      setQuery(s);
                      search(s);
                    }}
                  >
                    <Search size={15} />
                    {s}
                  </button>
                ))}
            </div>
          )}
        </form>
        <WeatherWidget />
        </div>
        <div className="store-header-actions">
          <label className="store-language"><Languages size={17} /><span className="sr-only">Language</span><select aria-label="Language" value={language} onChange={e => setLanguage(e.target.value as "en" | "hi")}><option value="en">English</option><option value="hi">हिन्दी</option></select></label>
          {!isLoginPage && (
            <>
              <Link
                to="/wishlist"
                aria-label={`Saved products, ${saved.length}`}
              >
                <Heart size={22} />
                <span>{t("Saved")}</span>
              </Link>
              <Link to={user ? "/account" : "/login"}>
                <UserRound size={22} />
                <span>{user ? t("Account") : "Sign In / Register"}</span>
              </Link>
              <Link
                to="/cart"
                aria-label={`Cart, ${count} items`}
                className="store-cart-link"
              >
                <ShoppingCart size={23} />
                <b>{count}</b>
                <span>{t("Cart")}</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
