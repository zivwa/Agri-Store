import { ResilientImage } from "../components/ResilientImage";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  ShieldCheck,
  CheckCircle,
  TriangleAlert,
  FileText,
  Sprout,
  PlayCircle,
  ZoomIn,
  Share2,
} from "lucide-react";
import { asset, money } from "../data/catalogue";
import { useCatalogue } from "../context/Catalogue";
import { Heading } from "../components/ui";
import { useStore } from "../context/Store";
import { useLanguage } from "../context/Language";
import type { ProductPack } from "../types";
import MoreProducts from "../components/MoreProducts";
const tabs = [
  "Product Overview",
  "Usage & Dosage",
  "Crop Suitability",
];
export default function Product() {
  const { id } = useParams();
  return <ProductDetails key={id} id={id} />;
}

function ProductDetails({ id }: { id?: string }) {
  const navigate = useNavigate(),
    store = useStore();
  const { t } = useLanguage();
  const { products, byId } = useCatalogue();
  const p = products.find((x) => x.id === id);
  const saved = p ? byId.get(p.id) : undefined;
  const details = saved?.details;
  const [pack, setPack] = useState(p?.pack),
    [quantity, setQuantity] = useState(1),
    [tab, setTab] = useState(0),
    [thumb, setThumb] = useState(0),
    [zoom, setZoom] = useState(false),
    [activeFaq, setActiveFaq] = useState<number | null>(null),
    [video, setVideo] = useState(false);
  const imageTrack = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!zoom && !video) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    if (!dialog) return;
    dialog.tabIndex = -1;
    dialog.focus();
    function keydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setZoom(false);
        setVideo(false);
      }
      if (event.key === "Tab") {
        const focusable = Array.from(
          dialog!.querySelectorAll<HTMLElement>(
            'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',
          ),
        );
        const first = focusable[0],
          last = focusable[focusable.length - 1];
        if (!first) {
          event.preventDefault();
          return;
        }
        if (
          event.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === dialog)
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === last || document.activeElement === dialog)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      previous?.focus();
    };
  }, [zoom, video]);
  if (!p)
    return (
      <main className="empty-state">
        <h1>{t("Product not found")}</h1>
        <Link className="button green" to="/shop">
          {t("Browse Products")}
        </Link>
      </main>
    );
  if (p.demo)
    return (
      <main className="standard-page demo-kit-preview">
        <Link to="/shop?category=Crop%20Kits&organic=1">
          {t("Organic and Natural Farming Kits")}
        </Link>
        <section className="panel">
          <ResilientImage src={asset(p.image)} alt={p.name} />
          <div>
            <span className="badge orange">{t("Demo Product")}</span>
            <h1>{p.name}</h1>
            <p>{p.subtitle}.</p>
            <p className="muted">
              {t("Client preview only. This sample kit is not available for purchase.")}
            </p>
          </div>
        </section>
      </main>
    );
  const isabion = p.id === "isabion",
    spider = p.id === "spider-500-sc";
  const packs: ProductPack[] = p.packOptions ?? [p];
  const selectedPack: ProductPack =
    packs.find((option) => option.pack === pack) ?? p;
  const { pack: packName, price, mrp, sample } = selectedPack;
  const stock =
    selectedPack.stock === undefined ? p.stock : selectedPack.stock;
  const showMrp = mrp !== undefined && mrp > price;
  const discount = showMrp ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const referenceGallery = saved
    ? null
    : spider
      ? "spider"
      : isabion
        ? "isabion"
        : null;
  const gallery = p.images?.length
    ? p.images
    : [
        asset(p.image),
        ...(referenceGallery
          ? [1, 2, 3, 4].map((i) => asset(referenceGallery + "-thumb-" + i))
          : []),
      ];
  const selectedImage = gallery[thumb] ?? gallery[0];
  function scrollToImage(index: number) {
    const track = imageTrack.current;
    if (!track) return;
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: "smooth",
    });
  }
  async function add(buy = false) {
    if (sample || (stock != null && stock < quantity)) return;
    const added = await store.add(p!, quantity, packName, price);
    if (buy && added) navigate("/cart?checkout=true");
  }
  const benefits = saved?.benefits ?? [];
  const visibleBenefits = benefits.filter(
    (row) => row.heading.trim() || row.description.trim(),
  );
  const doses = saved?.dosages ?? [];
  const precautions = saved?.precautions ?? [];
  const sprayTimes = saved?.sprayTimes ?? [];
  const faqs = (details?.faqs ?? []).filter((row) => row.heading.trim());
  const hasDosage = details?.dosageGuidance || doses.length > 0;
  const metadata = [
    [t("Brand"), p.brand],
    [t("Technical content"), saved?.technicalContent],
    [t("Classification"), saved?.classification],
    [t("Toxicity"), saved?.toxicity],
  ].filter(([, value]) => value?.trim());
  const kits = products
    .filter(
      (product) =>
        product.id !== p.id &&
        !product.demo &&
        product.category === "Crop Kits",
    )
    .slice(0, 3);
  const productNotes = () => (
    <>
      {precautions.length > 0 && (
        <div className="passport-note safety">
          <TriangleAlert />
          <div>
            <h3>{t("Safety Precautions")}</h3>
            <ul>
              {precautions.map((row, i) => (
                <li key={i}>
                  {[row.heading, row.description]
                    .filter(Boolean)
                    .join(" — ")}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
  return (
    <main className={"product-page " + (isabion ? "isabion-page" : "")}>
      <div className="breadcrumbs">
        <Link to="/">{t("Home")}</Link>›
        <Link to={"/shop?category=" + p.category}>{t(p.category)}</Link>›
        <b>{p.name}</b>
      </div>
      <div className="product-top">
        <section className="product-gallery">
          <div className="product-image-row">
            <div
              className="main-product-image"
              ref={imageTrack}
              onScroll={(event) => {
                const index = Math.round(
                  event.currentTarget.scrollLeft /
                    event.currentTarget.clientWidth,
                );
                setThumb((current) => (current === index ? current : index));
              }}
            >
              {gallery.map((url, i) => (
                <div className="product-image-slide" key={i}>
                  <ResilientImage
                    src={url}
                    alt={p.name + " " + t("product image") + " " + (i + 1)}
                  />
                </div>
              ))}
              <button
                className="zoom-button"
                aria-label="Enlarge product image"
                onClick={() => setZoom(true)}
              >
                <ZoomIn size={24} />
              </button>
              {details?.videoUrl && (
                <button className="watch-video" onClick={() => setVideo(true)}>
                  <PlayCircle size={25} /> {t("Watch How to Use (2:36)")}
                </button>
              )}
            </div>
            {gallery.length > 1 && (
              <div
                className="product-image-indicators"
                role="group"
                aria-label={t("Product images")}
              >
                {gallery.map((_, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-label={t("View product image") + " " + (i + 1)}
                    aria-current={thumb === i ? "true" : undefined}
                    className={thumb === i ? "active" : ""}
                    onClick={() => scrollToImage(i)}
                  />
                ))}
              </div>
            )}
          </div>
          {faqs.length > 0 && (
            <section className="product-faq-strip" aria-label="Product FAQs">
              <div
                className="product-faq-questions"
                role="group"
                aria-label="Frequently asked questions"
              >
                {faqs.map((row, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-expanded={activeFaq === i}
                    onClick={() =>
                      setActiveFaq((current) => (current === i ? null : i))
                    }
                  >
                    {row.heading}
                  </button>
                ))}
              </div>
              {activeFaq !== null && faqs[activeFaq] && (
                <p className="product-faq-answer">
                  {faqs[activeFaq].description}
                </p>
              )}
            </section>
          )}
        </section>
        <section className="product-details">
          <div className="product-meta-top">
            <span className="badge orange">{t(p.badge)}</span>
            <button onClick={() => store.wish(p.id)}>
              <Heart
                size={19}
                fill={store.wishlist.includes(p.id) ? "currentColor" : "none"}
              />{" "}
              {t("Add to Wishlist")}
            </button>
          </div>
          <h1>{p.name}</h1>
          {(details?.tagline || (!saved && p.subtitle)) && (
            <p className="product-tagline">{details?.tagline || p.subtitle}</p>
          )}
          {p.brand && (
            <p className="brand-line">
              Brand: <b>{p.brand}</b>
            </p>
          )}
          {benefits.length > 0 && (
            <div className="benefit-chips">
              {benefits.slice(0, 4).map((benefit, i) => (
                <span key={i}>
                  <Sprout />
                  {benefit.heading || benefit.description}
                </span>
              ))}
            </div>
          )}
          <p className="pack-heading" id="pack-size-heading">
            {t("Pack Size:")}
          </p>
          <div
            className="pack-options"
            role="group"
            aria-labelledby="pack-size-heading"
          >
            {packs.map(({ pack: name, price: amount }) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === packName}
                onClick={() => {
                  if (name === packName) return;
                  setPack(name);
                  setQuantity(1);
                }}
              >
                <b>{name}</b>
                <strong>{money(amount)}</strong>
              </button>
            ))}
          </div>
          <div className="detail-price" aria-live="polite" aria-atomic="true">
            <strong>{money(price)}</strong>
            {showMrp && <del>{money(mrp)}</del>}
            {discount > 0 && (
              <span className="badge orange">{discount}% OFF</span>
            )}
          </div>
          <p className="tax-note">
            {t("Price per")} {packName}: {money(price)} &nbsp; | &nbsp; {t("Inclusive of")}
            {" "}{t("all taxes")}{sample && " · " + t("Sample pricing")}
          </p>
          <div className="buy-controls">
            <label>{t("Quantity:")}</label>
            <div className="quantity-control">
              <button
                disabled={quantity <= 1}
                aria-label={t("Decrease quantity")}
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus size={17} />
              </button>
              <b>{quantity}</b>
              <button
                aria-label={t("Increase quantity")}
                disabled={stock != null && quantity >= stock}
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus size={19} />
              </button>
            </div>
            <button
              className="button green"
              disabled={sample || (stock != null && stock < quantity)}
              onClick={() => add()}
            >
              <ShoppingCart />
              {t("Add to Cart")}
            </button>
            <button
              className="button orange"
              disabled={sample || (stock != null && stock < quantity)}
              onClick={() => add(true)}
            >
              ϟ &nbsp; {t("Buy Now")}
            </button>
          </div>
          <ResilientImage
            className="delivery-benefits-image"
            src="/assets/delivery-benefits-banner.png"
            alt="Delivery with serviceable PIN check, free delivery on orders above ₹1,999, and secure payments."
            width={2172}
            height={724}
          />
          {isabion && (
            <button
              className="button outline share-button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.href);
                  store.notify(t("Product link copied."));
                } catch {
                  store.notify(t("Copy this page address to share the product."));
                }
              }}
            >
              <Share2 size={16} /> {t("Share Product")}
            </button>
          )}
        </section>
        <aside className="passport-panel">
          <div className="passport-heading">
            <ShieldCheck size={36} />
            <div>
              <h2>{t("Product Trust Passport")}</h2>
              <p>{t("Product and manufacturer information")}</p>
            </div>
          </div>
          <div className="passport-body">
            {metadata.length > 0 && (
              <table>
                <tbody>
                  {metadata.map(([key, value], i) => (
                    <tr key={i}>
                      <td>
                        <FileText size={15} />
                        <b>{key}</b>
                      </td>
                      <td>{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {visibleBenefits.length > 0 && (
              <div className="passport-note">
                <Sprout />
                <div>
                  <h3>{t("Key Benefits")}</h3>
                  <ul>
                    {visibleBenefits.map((row, i) => (
                      <li className="product-copy" key={i}>
                        {row.heading.trim() && <strong>{row.heading}</strong>}
                        {row.heading.trim() && row.description.trim() && ": "}
                        {row.description.trim() && row.description}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {details?.howItWorks?.trim() && (
              <div className="passport-note">
                <Sprout />
                <div>
                  <h3>{t("How It Works")}</h3>
                  <p className="product-copy">{details.howItWorks}</p>
                </div>
              </div>
            )}
            {details?.labelUrl && (
              <a
                className="button outline"
                href={details.labelUrl}
                target="_blank"
                rel="noreferrer"
              >
                {t("Official product label")}
              </a>
            )}
            {!metadata.length &&
              !visibleBenefits.length &&
              !details?.howItWorks?.trim() &&
              !details?.labelUrl && (
                <p>{t("Product information has not been provided.")}</p>
              )}
          </div>
        </aside>
      </div>
      <div className="product-lower">
        <section>
          <div className="detail-tabs">
            {tabs.map((tabTitle, i) => (
              <button
                key={tabTitle}
                className={tab === i ? "active" : ""}
                onClick={() => setTab(i)}
              >
                {t(tabTitle)}
              </button>
            ))}
          </div>
          {tab === 0 ? (
            <section className="soft-panel">
              {p.subtitle.trim() && (
                <p className="product-copy">{p.subtitle}</p>
              )}
              {productNotes()}
              {!p.subtitle.trim() && !precautions.length && (
                <p>{t("Product information has not been provided.")}</p>
              )}
            </section>
          ) : tab === 1 ? (
            <section className="tab-content" id="usage-dosage">
              <h2>{t("Usage & Dosage")}</h2>
              {details?.application && (
                <p className="product-copy">{details.application}</p>
              )}
              {details?.dosageGuidance && (
                <p className="product-copy">{details.dosageGuidance}</p>
              )}
              {doses.length > 0 && (
                <div className="table-scroll">
                  <table className="product-dosage-table">
                    <thead>
                      <tr>
                        {[
                          "Crop category",
                          "Target crops",
                          "Target pests or diseases",
                          "Dosage per acre",
                          "Water per acre",
                        ].map((label) => (
                          <th key={label} scope="col">
                            {t(label)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {doses.map((row, i) => (
                        <tr key={i}>
                          {[
                            row.cropCategory,
                            row.majorTargetCrops,
                            row.targetPests,
                            row.dosagePerAcre,
                            row.waterPerAcre,
                          ].map((value, cell) => (
                            <td key={cell}>{value || "—"}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {sprayTimes.length > 0 && (
                <>
                  <h3>{t("Best Time to Spray")}</h3>
                  <ul>
                    {sprayTimes.map((row, i) => (
                      <li key={i}>
                        {[row.heading, row.description]
                          .filter(Boolean)
                          .join(" — ")}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {!details?.application && !hasDosage && !sprayTimes.length && (
                <p>
                  {t("No product-specific usage or dosage has been provided. Follow the official product label.")}
                </p>
              )}
            </section>
          ) : tab === 2 ? (
            <section className="tab-content">
              <h2>{t("Crop Suitability")}</h2>
              {p.crop.length > 0 && (
                <div className="crop-pills">
                  {p.crop.map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>
              )}
              {details?.cropSuitability && (
                <p className="product-copy">{details.cropSuitability}</p>
              )}
              {!p.crop.length && !details?.cropSuitability && (
                <p>{t("No crops have been listed for this product.")}</p>
              )}
            </section>
          ) : null}
        </section>
      </div>
      {kits.length > 0 && (
        <>
          <Heading to="/crop-kits" label="View All Crop Kits">
            {t("Recommended Smart Crop Kits")}
          </Heading>
          <div className="kit-row">
            {kits.map((kit) => (
              <article key={kit.id}>
                <ResilientImage src={asset(kit.image)} alt="" />
                <div>
                  <h3>
                    <Link to={"/product/" + kit.id}>{kit.name}</Link>
                  </h3>
                  <p>{kit.subtitle}</p>
                  <strong>{money(kit.price)}</strong>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      <MoreProducts
        currentProductId={p.id}
      />
      <p className="agri-disclaimer">
        <TriangleAlert size={18} />
        <b>Important:</b> Product usage, dosage and crop suitability must follow
        the official product label and applicable guidelines.
      </p>
      {zoom && (
        <div className="modal-backdrop" onClick={() => setZoom(false)}>
          <div
            className="image-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Product image"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setZoom(false)}>
              Close ✕
            </button>
            <ResilientImage src={selectedImage} alt={p.name} />
          </div>
        </div>
      )}
      {video && (
        <div className="modal-backdrop" onClick={() => setVideo(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Product usage video"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setVideo(false)}>
              Close ✕
            </button>
            <PlayCircle size={48} />
            <h2>Product Usage Guide</h2>
            {details?.videoUrl && (
              <a
                className="button green"
                href={details.videoUrl}
                target="_blank"
                rel="noreferrer"
              >
                Watch product video
              </a>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
