import { ResilientImage } from "./ResilientImage";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Sprout,
  ArrowRight,
  ShieldCheck,
  Truck,
  PackageCheck,
  Headphones,
  Heart,
  ShoppingCart,
  CheckCircle,
  Star,
} from "lucide-react";
import { asset, money } from "../data/catalogue";
import { useStore } from "../context/Store";
import type { Product, ProductPack } from "../types";
import { useLanguage } from "../context/Language";
export function Heading({
  children,
  to,
  label = "View All",
  id,
}: {
  children: ReactNode;
  to?: string;
  label?: string;
  id?: string;
}) {
  const { t } = useLanguage();
  return (
    <div className="section-heading" id={id}>
      <h2>
        <Sprout />
        {typeof children === "string" ? t(children) : children}
      </h2>
      {to && (
        <Link to={to}>
          {t(label)} <ArrowRight size={17} />
        </Link>
      )}
    </div>
  );
}
export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={"panel " + className}>{children}</section>;
}
export function Hero({
  image,
  label,
  to,
  secondary,
}: {
  image: string;
  label: string;
  to: string;
  secondary?: string;
}) {
  const { language, t } = useLanguage();
  return (
    <div className={"raster-hero " + image}>
      <ResilientImage src={asset(image)} alt={t(label)} />
      <Link className="hero-hotspot" to={to} aria-label={t(label)} />
      {language === "hi" && /^(home|classic|companion)-hero$/.test(image) && (
        <div className="hero-localized">
          <h1>
            बुवाई से कटाई तक,
            <br />
            स्मार्ट खेती अपनाएं
          </h1>
          <p>सही उत्पाद · सही समय · बेहतर उपज</p>
          <Link to={to}>अभी खरीदें</Link>
        </div>
      )}
      {image === "shop-hero" && (
        <div className="farming-goal-links">
          {[
            ["Higher Yield", "Crop Nutrition"],
            ["Pest Control", "Pest Management"],
            ["Better Nutrition", "Crop Nutrition"],
            ["Water Efficiency", "Irrigation"],
            ["Healthy Soils", "Crop Nutrition"],
          ].map(([goal, category], i) => (
            <Link
              key={goal}
              aria-label={"Shop for " + goal}
              to={"/shop?category=" + encodeURIComponent(category)}
              style={{ left: 60.2 + i * 6.45 + "%" }}
            />
          ))}
        </div>
      )}
      {secondary && (
        <Link
          className="hero-secondary-hotspot"
          to={secondary}
          aria-label={t("Explore smart farming")}
        />
      )}
    </div>
  );
}
export function TrustStrip({ featured = false }: { featured?: boolean }) {
  const { t } = useLanguage();
  const entries = [
    [ShieldCheck, "100% Genuine", "& Branded Products"],
    [Truck, "Pan-India", "Delivery"],
    [PackageCheck, "Secure", "Payments"],
    [Headphones, "Expert", "Agri Support"],
  ] as const;
  const benefits = featured
    ? entries
    : [...entries, [Sprout, "Farmer", "Trusted Platform"] as const];
  return (
    <div
      className={featured ? "trust-strip trust-strip-featured" : "trust-strip"}
    >
      {benefits.map(([Icon, a, b]) => (
        <div key={a}>
          <Icon />
          <span>
            <b>{t(a)}</b>
            <br />
            {t(b)}
          </span>
        </div>
      ))}
    </div>
  );
}
export function BenefitsBanner() {
  return (
    <div className="benefits-banner">
      <ResilientImage
        src={asset("home-benefits-banner")}
        alt="100% genuine and branded products, Pan-India delivery, secure payments, and expert agri support."
        lang="en"
        width={2138}
        height={314}
        loading="lazy"
      />
      <TrustStrip featured />
    </div>
  );
}
export function Stars({
  rating,
  reviews,
}: {
  rating: number;
  reviews?: number;
}) {
  return (
    <span className="stars">
      <span aria-label="Rating">★★★★★</span> <b>{rating}</b>
      {reviews !== undefined && (
        <small> ({reviews.toLocaleString("en-IN")})</small>
      )}
    </span>
  );
}
export function ProductCard({
  product: p,
  compact = false,
  selectPack = false,
}: {
  product: Product;
  compact?: boolean;
  selectPack?: boolean;
}) {
  const store = useStore();
  const { t } = useLanguage();
  const productUrl = "/product/" + p.id;
  const [pack, setPack] = useState(p.pack);
  const options: ProductPack[] = selectPack ? (p.packOptions ?? [p]) : [p];
  const selected = options.find((option) => option.pack === pack) ?? p;
  const { price, mrp } = selected;
  const discount =
    mrp !== undefined && mrp > price ? Math.round((1 - price / mrp) * 100) : 0;
  return (
    <article
      className={`product-card${compact ? " compact" : ""}${p.demo ? " demo-product-card" : ""}`}
    >
      <div className="product-picture">
        <Link to={productUrl}>
          <ResilientImage src={asset(p.image)} alt={p.name} loading="lazy" />
        </Link>
        <span
          className={
            "badge " +
            ((selectPack && discount > 0) ||
            p.demo ||
            /New|Recommended|Popular|Combo/.test(p.badge)
              ? "orange"
              : "")
          }
        >
          {selectPack && discount > 0 ? `${discount}% OFF` : t(p.badge)}
        </span>
        <button
          className={
            "heart " + (store.wishlist.includes(p.id) ? "selected" : "")
          }
          aria-label={
            t(
              store.wishlist.includes(p.id)
                ? "Remove from wishlist"
                : "Save to wishlist",
            ) +
            ": " +
            p.name
          }
          onClick={() => store.wish(p.id)}
        >
          <Heart
            size={19}
            fill={store.wishlist.includes(p.id) ? "currentColor" : "none"}
          />
        </button>
      </div>
      <div className="product-content">
        <Link className="product-title" to={productUrl}>
          {p.name}
        </Link>
        {!p.demo && (
          <div className="rating-row">
            <Stars rating={p.rating} reviews={p.reviews} />
            {!compact && (
              <span className="verified">
                <CheckCircle size={12} /> {t("Verified Product")}
              </span>
            )}
          </div>
        )}
        {!compact && (
          <p className="muted product-desc">
            {p.demo
              ? p.subtitle
              : p.id === "paddy-seeds"
                ? "High yielding · Medium duration · Disease tolerant"
                : p.subtitle + " · Better growth · Multiple crops"}
          </p>
        )}
        {selectPack && <p className="more-product-brand">{p.brand}</p>}
        {!selectPack && (
          <div className="pack-label">
            {t("Pack")}: {p.pack}
          </div>
        )}
        {!p.demo && (
          <div className="price-row">
            <strong>{money(price)}</strong>
            {mrp !== undefined && mrp > price && <del>{money(mrp)}</del>}
            {discount > 0 && <span className="discount">{discount}% OFF</span>}
          </div>
        )}
        {selectPack && (
          <label className="more-product-size">
            {t("Pack")}
            <select
              aria-label={`${t("Pack")} – ${p.name}`}
              value={selected.pack}
              onChange={(event) => setPack(event.target.value)}
              disabled={options.length === 1}
            >
              {options.map((option) => (
                <option key={option.pack} value={option.pack}>
                  {option.pack}
                  {option.sample ? " (sample)" : ""}
                </option>
              ))}
            </select>
          </label>
        )}
        {!compact && (
          <span className="stock">
            {p.demo ? t("Preview only") : `● ${t("In Stock")} (${p.stock}+)`}
          </span>
        )}
        <div className="product-actions">
          {p.demo ? (
            <Link className="button green small" to={productUrl}>
              {t("View in Store")} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          ) : (
            <button
              className="button green small"
              disabled={
                ("sample" in selected && selected.sample) || p.stock < 1
              }
              onClick={() => store.add(p, 1, selected.pack, price)}
            >
              <ShoppingCart size={14} /> {t("Add to Cart")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
export function CropPhoto({
  name,
  image,
  selected,
  onClick,
}: {
  name: string;
  image: string;
  selected?: boolean;
  onClick: () => void;
}) {
  const { t } = useLanguage();
  return (
    <button
      className={"crop-tile " + (selected ? "active" : "")}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
    >
      <ResilientImage src={asset(image)} alt="" />
      <b>{t(name)}</b>
      {selected && (
        <CheckCircle className="crop-check" size={22} aria-hidden="true" />
      )}
    </button>
  );
}
export function EmptyState({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  return (
    <div className="empty-state">
      <ShoppingCart size={48} />
      <h2>{t(title)}</h2>
      <p>
        {typeof children === "string" ? t(children) : children}
      </p>
      <Link to="/shop" className="button green">
        {t("Explore Products")}
      </Link>
    </div>
  );
}
