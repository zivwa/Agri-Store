import { ResilientImage } from "../components/ResilientImage";
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  PackageCheck,
  RefreshCw,
  CheckCircle,
  FlaskConical,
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
import type { ProductPack } from "../types";
import MoreProducts from "../components/MoreProducts";
const tabs = [
  "Product Overview",
  "Usage & Dosage",
  "Crop Suitability",
  "Reviews",
  "FAQs",
];
export default function Product() {
  const { id } = useParams();
  return <ProductDetails key={id} id={id} />;
}

function ProductDetails({ id }: { id?: string }) {
  const navigate = useNavigate(),
    store = useStore();
  const { products, byId } = useCatalogue();
  const p = products.find((x) => x.id === id);
  const saved = p ? byId.get(p.id) : undefined;
  const details = saved?.details;
  const [pack, setPack] = useState(p?.pack),
    [quantity, setQuantity] = useState(1),
    [tab, setTab] = useState(0),
    [thumb, setThumb] = useState(0),
    [zoom, setZoom] = useState(false),
    [video, setVideo] = useState(false);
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
        <h1>Product not found</h1>
        <Link className="button green" to="/shop">
          Browse Products
        </Link>
      </main>
    );
  if (p.demo)
    return (
      <main className="standard-page demo-kit-preview">
        <Link to="/shop?category=Crop%20Kits&organic=1">
          Organic and Natural Farming Kits
        </Link>
        <section className="panel">
          <ResilientImage src={asset(p.image)} alt={p.name} />
          <div>
            <span className="badge orange">Demo Product</span>
            <h1>{p.name}</h1>
            <p>{p.subtitle}.</p>
            <p className="muted">
              Client preview only. This sample kit is not available for
              purchase.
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
  const stock = selectedPack.stock ?? p.stock;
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
  async function add(buy = false) {
    if (sample || stock < quantity) return;
    const added = await store.add(p!, quantity, packName, price);
    if (buy && added) navigate("/cart?checkout=true");
  }
  const benefits = saved?.benefits ?? [];
  const doses = saved?.dosages ?? [];
  const precautions = saved?.precautions ?? [];
  const sprayTimes = saved?.sprayTimes ?? [];
  const hasDosage = details?.dosageGuidance || !!details?.dosageTable?.length || doses.length > 0;
  const metadata = [
    ["Brand", p.brand],
    ["Technical content", saved?.technicalContent],
    ["Classification", saved?.classification],
    ["Toxicity", saved?.toxicity],
    ...(details?.passport ?? []).map((row) => [row.heading, row.description]),
  ].filter(([, value]) => value?.trim());
  const kits = products
    .filter(
      (product) =>
        product.id !== p.id &&
        !product.demo &&
        product.category === "Crop Kits",
    )
    .slice(0, 3);
  return (
    <main className={"product-page " + (isabion ? "isabion-page" : "")}>
      <div className="breadcrumbs">
        <Link to="/">Home</Link>›
        <Link to={"/shop?category=" + p.category}>{p.category}</Link>›
        <b>
          {p.name} ({p.subtitle})
        </b>
      </div>
      <div className="product-top">
        <section className="product-gallery">
          <div className="thumbnails">
            {gallery.map((url, i) => (
              <button
                key={i}
                aria-label={"View product image " + (i + 1)}
                className={thumb === i ? "active" : ""}
                onClick={() => setThumb(i)}
              >
                <ResilientImage src={url} alt="" />
              </button>
            ))}
          </div>
          <div className="main-product-image">
            <ResilientImage
              src={selectedImage}
              alt={p.name + " product image"}
            />
            <button
              className="zoom-button"
              aria-label="Enlarge product image"
              onClick={() => setZoom(true)}
            >
              <ZoomIn size={24} />
            </button>
            {details?.videoUrl && (
              <button className="watch-video" onClick={() => setVideo(true)}>
                <PlayCircle size={25} /> Watch How to Use (2:36)
              </button>
            )}
          </div>
        </section>
        <section className="product-details">
          <div className="product-meta-top">
            <button onClick={() => store.wish(p.id)}>
              <Heart
                size={19}
                fill={store.wishlist.includes(p.id) ? "currentColor" : "none"}
              />{" "}
              Add to Wishlist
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
          <div className="product-review-line">
            <Link to="#customer-reviews">Customer reviews</Link>
          </div>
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
            Pack Size:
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
            Price per {packName}: {money(price)} &nbsp; | &nbsp; Inclusive of
            all taxes{sample && " · Sample pricing"}
          </p>
          <div className="buy-controls">
            <label>Quantity:</label>
            <div className="quantity-control">
              <button
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Minus size={17} />
              </button>
              <b>{quantity}</b>
              <button
                aria-label="Increase quantity"
                disabled={quantity >= stock}
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus size={19} />
              </button>
            </div>
            <button
              className="button green"
              disabled={sample || stock < quantity}
              onClick={() => add()}
            >
              <ShoppingCart />
              Add to Cart
            </button>
            <button
              className="button orange"
              disabled={sample || stock < quantity}
              onClick={() => add(true)}
            >
              ϟ &nbsp; Buy Now
            </button>
          </div>
          <div className="delivery-benefits">
            {[
              [Truck, "Delivery", "Check serviceable PIN"],
              [PackageCheck, "Free Delivery", "On orders above ₹1,999"],
              [ShieldCheck, "Secure", "Payments"],
              [RefreshCw, "Easy", "Returns (as per policy)"],
            ].map(([Icon, a, b]) => {
              const I = Icon as typeof Truck;
              return (
                <span key={a as string}>
                  <I />
                  <span>
                    <b>{a as string}</b>
                    <small>{b as string}</small>
                  </span>
                </span>
              );
            })}
          </div>
          {isabion && (
            <button
              className="button outline share-button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.href);
                  store.notify("Product link copied.");
                } catch {
                  store.notify("Copy this page address to share the product.");
                }
              }}
            >
              <Share2 size={16} /> Share Product
            </button>
          )}
        </section>
        <aside className="passport-panel">
          <div className="passport-heading">
            <ShieldCheck size={36} />
            <div>
              <h2>Product Trust Passport</h2>
              <p>Product and manufacturer information</p>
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
            {(p.crop.length > 0 || details?.application) && (
              <div className="passport-note">
                <Sprout />
                <div>
                  <h3>Approved Crops &amp; Application</h3>
                  {p.crop.length > 0 && <p>{p.crop.join(", ")}</p>}
                  {details?.application && <p>{details.application}</p>}
                </div>
              </div>
            )}
            {hasDosage && (
              <div className="passport-note">
                <FlaskConical />
                <div>
                  <h3>Dosage Guidance</h3>
                  {details?.dosageGuidance ? (
                    <p>{details.dosageGuidance}</p>
                  ) : (
                    <Link to="#usage-dosage" onClick={() => setTab(1)}>
                      See usage and dosage
                    </Link>
                  )}
                </div>
              </div>
            )}
            {precautions.length > 0 && (
              <div className="passport-note safety">
                <TriangleAlert />
                <div>
                  <h3>Safety Precautions</h3>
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
            {details?.labelUrl && (
              <a
                className="button outline"
                href={details.labelUrl}
                target="_blank"
                rel="noreferrer"
              >
                Official product label
              </a>
            )}
            {!metadata.length &&
              !p.crop.length &&
              !details?.application &&
              !hasDosage &&
              !precautions.length &&
              !details?.labelUrl && (
                <p>Product information has not been provided.</p>
              )}
          </div>
        </aside>
      </div>
      <div className="product-lower">
        <section>
          <div className="detail-tabs">
            {tabs.map((t, i) =>
              i === 3 ? (
                <Link key={t} to="#customer-reviews">
                  {t}
                </Link>
              ) : (
                <button
                  key={t}
                  className={tab === i ? "active" : ""}
                  onClick={() => setTab(i)}
                >
                  {t}
                </button>
              ),
            )}
          </div>
          {tab === 0 ? (
            <>
              {p.subtitle && <p className="product-copy">{p.subtitle}</p>}
              <div className="overview-grid">
                {benefits.length > 0 && (
                  <section className="soft-panel">
                    <h3>
                      <Sprout />
                      Key Benefits
                    </h3>
                    {benefits.map((row, i) => (
                      <div key={i}>
                        <strong>{row.heading}</strong>
                        <p>{row.description}</p>
                      </div>
                    ))}
                  </section>
                )}
                {details?.howItWorks && (
                  <section className="soft-panel how-it-works">
                    <h3>
                      <Sprout />
                      How It Works
                    </h3>
                    <p className="product-copy">{details.howItWorks}</p>
                  </section>
                )}
              </div>
            </>
          ) : tab === 1 ? (
            <section className="tab-content" id="usage-dosage">
              <h2>Usage &amp; Dosage</h2>
              {details?.application && (
                <p className="product-copy">{details.application}</p>
              )}
              {details?.dosageGuidance && (
                <p className="product-copy">{details.dosageGuidance}</p>
              )}
              {!!details?.dosageTable?.length && (
                <div className="table-scroll">
                  <table className="product-dosage-table">
                    <caption>Dosage and tank mixing</caption>
                    <thead>
                      <tr>{details.dosageTable[0].cells.map((heading, index) => (
                        <th key={index} scope="col">{heading}</th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {details.dosageTable.slice(1).map(({ cells }, row) => (
                        <tr key={row}>{cells.map((cell, column) => <td key={column}>{cell}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
                            {label}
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
                  <h3>Best Time to Spray</h3>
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
                  No product-specific usage or dosage has been provided. Follow
                  the official product label.
                </p>
              )}
            </section>
          ) : tab === 2 ? (
            <section className="tab-content">
              <h2>Crop Suitability</h2>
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
                <p>No crops have been listed for this product.</p>
              )}
            </section>
          ) : (
            <section className="tab-content">
              {(details?.faqs ?? []).map((row, i) => (
                <details key={i}>
                  <summary>{row.heading}</summary>
                  <p className="product-copy">{row.description}</p>
                </details>
              ))}
              {!details?.faqs?.length && (
                <p>No product FAQs have been added.</p>
              )}
            </section>
          )}
        </section>
      </div>
      {kits.length > 0 && (
        <>
          <Heading to="/crop-kits" label="View All Crop Kits">
            Recommended Smart Crop Kits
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
        afterTrending={
          <section className="reviews-block soft-panel" id="customer-reviews">
            <h3>Customer Reviews</h3>
            <p>No customer reviews have been published for this product.</p>
          </section>
        }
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
