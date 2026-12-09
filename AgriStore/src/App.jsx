import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  Truck,
  ShieldCheck,
  LockKeyhole,
  RotateCw,
  Headphones,
  Phone,
  MapPin,
  Search,
  Heart,
  ShoppingCart,
  UserRound,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Sprout,
  Leaf,
  Grid2X2,
  List,
  SlidersHorizontal,
  X,
  Plus,
  Minus,
  Trash2,
  Star,
  Check,
  Tag,
  Gift,
  Home as HomeIcon,
  Package,
  CreditCard,
  Award,
  Menu,
  Sun,
  MessageCircle,
  CircleHelp,
  CheckCircle2,
  LogOut,
} from "lucide-react";
import HeroCarousel from "./components/HeroCarousel";
import PestExplorer from "./components/PestExplorer";
import CropKitExplorer from "./components/CropKitExplorer";
import FarmingAdviceBanner from "./components/FarmingAdviceBanner";
import photoCredits from "../public/assets/pests/sources.json";
import {
  asset,
  categories,
  homeCategories,
  brands,
  crops,
  products,
  money,
  byId,
  sectionProducts,
} from "./data";

const Store = createContext(null);
const useStore = () => useContext(Store);
function useSaved(key, initial) {
  const [v, setV] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(v)), [key, v]);
  return [v, setV];
}
function StoreProvider({ children }) {
  const [cart, setCart] = useSaved("agristore-cart", [
    { id: "npk", qty: 1 },
    { id: "maize", qty: 2 },
    { id: "mancozeb", qty: 1 },
  ]);
  const [wishlist, setWishlist] = useSaved("agristore-wishlist", []);
  const [address, setAddress] = useSaved("agristore-address", {
    name: "Vamshi N M",
    phone: "9886120119",
    street: "51/8, Hanumanthnagar, Banashankari Stage I",
    city: "Bengaluru",
    pin: "560001",
  });
  const [user, setUser] = useSaved("agristore-user", null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 3200);
      return () => clearTimeout(t);
    }
  }, [toast]);
  function add(id, qty = 1) {
    setCart((c) =>
      c.some((i) => i.id === id)
        ? c.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i))
        : [...c, { id, qty }],
    );
    setToast(`${byId(id).name} added to your cart`);
  }
  function quantity(id, delta) {
    setCart((c) =>
      c.map((i) =>
        i.id === id
          ? { ...i, qty: Math.max(1, Math.min(99, i.qty + delta)) }
          : i,
      ),
    );
  }
  function toggleWish(id) {
    setWishlist((w) =>
      w.includes(id) ? w.filter((x) => x !== id) : [...w, id],
    );
  }
  return (
    <Store.Provider
      value={{
        cart,
        setCart,
        wishlist,
        toggleWish,
        address,
        setAddress,
        user,
        setUser,
        modal,
        setModal,
        toast,
        setToast,
        add,
        quantity,
      }}
    >
      {children}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={20} />
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <Modal />
    </Store.Provider>
  );
}
function Logo({ footer = false }) {
  return (
    <Link className="logo" to="/" aria-label="AgriStore home">
      <img src={asset(footer ? "footer-leaf" : "logo-leaf")} alt="" />
      <span>
        Agri<span className="logo-store">Store</span>
        <small>Better Inputs. Higher Yields.</small>
      </span>
    </Link>
  );
}
function Header() {
  const { cart, wishlist, address, user, setModal } = useStore();
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => setMenu(false), [location]);
  function search(e) {
    e.preventDefault();
    navigate(`/products?q=${encodeURIComponent(query.trim())}`);
  }
  return (
    <header className="site-header">
      <div className="topbar">
        <div className="top-promises">
          <span>
            <Truck />
            Pan-India Delivery
          </span>
          <span>
            <ShieldCheck />
            Genuine & Branded Products
          </span>
          <span>
            <LockKeyhole />
            Secure Payments
          </span>
        </div>
        <div className="top-advice">
          <Sprout />
          <span>Need Crop Advice?</span>
          <button onClick={() => setModal("expert")}>
            Talk to Our Agri Expert
          </button>
          <a href="tel:+918951841657">
            <Phone /> +91 8951841657
          </a>
        </div>
      </div>
      <div className="main-header">
        <button
          className="mobile-menu icon-button"
          aria-label="Toggle categories"
          onClick={() => setMenu(!menu)}
        >
          <Menu />
        </button>
        <Logo />
        <button
          className="delivery-select"
          onClick={() => setModal("location")}
        >
          <MapPin />
          <span>
            <small>Deliver to</small>
            <strong>
              {address.city} – {address.pin}
            </strong>
          </span>
          <ChevronDown size={14} />
        </button>
        <form className="search-box" onSubmit={search}>
          <Search size={21} />
          <input
            aria-label="Search products"
            placeholder="Search for fertilizers, seeds, pesticides, brands, crops..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="orange-button" type="submit">
            Search
          </button>
        </form>
        <button className="weather" onClick={() => setModal("weather")}>
          <Sun />
          <span>
            <strong>{address.city}</strong>
            <small>
              <b>24°C</b> Partly Cloudy
            </small>
          </span>
          <ChevronDown size={14} />
        </button>
        <div className="header-actions">
          <Link to="/wishlist" className="header-action" aria-label="Wishlist">
            <span className="action-icon">
              <Heart />
              {wishlist.length > 0 && <i>{wishlist.length}</i>}
            </span>
            <span>Wishlist</span>
          </Link>
          <Link
            to="/cart"
            className="header-action"
            aria-label={`Cart, ${cart.length} products`}
          >
            <span className="action-icon">
              <ShoppingCart />
              <i>{cart.length}</i>
            </span>
            <span>Cart</span>
          </Link>
          <button className="header-action" onClick={() => setModal("signin")}>
            <UserRound />
            <span>{user ? user.name.split(" ")[0] : "Sign In / Register"}</span>
          </button>
        </div>
      </div>
      <nav
        className={`category-nav ${menu ? "is-open" : ""}`}
        aria-label="Shop categories"
      >
        {homeCategories.map((c) => (
          <Link key={c.slug} to={c.to}>
            <img src={c.navIcon} alt="" />
            <span>{c.name}</span>
          </Link>
        ))}
        <Link to="/products" className="more-nav">
          More <ChevronDown size={14} />
        </Link>
      </nav>
    </header>
  );
}
function Breadcrumb({ items = [] }) {
  return (
    <div className="breadcrumb">
      <Link to="/">
        <HomeIcon size={15} />
        Home
      </Link>
      {items.map((item, i) => (
        <React.Fragment key={i}>
          <ChevronRight size={13} />
          {item.to ? (
            <Link to={item.to}>{item.name}</Link>
          ) : (
            <span>{item.name || item}</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
function SectionTitle({
  children,
  to = "/products",
  link = "View All Products",
  icon = true,
}) {
  return (
    <div className="section-title">
      <h2>
        {icon && <img src={asset("logo-leaf")} alt="" />}
        {children}
      </h2>
      {to && (
        <Link to={to}>
          {link}
          <ArrowRight size={17} />
        </Link>
      )}
    </div>
  );
}
function WishButton({ id }) {
  const { wishlist, toggleWish } = useStore();
  return (
    <button
      className={`wish-button ${wishlist.includes(id) ? "saved" : ""}`}
      aria-label={
        wishlist.includes(id) ? "Remove from wishlist" : "Save to wishlist"
      }
      aria-pressed={wishlist.includes(id)}
      onClick={() => toggleWish(id)}
    >
      <Heart size={20} />
    </button>
  );
}
function ProductCard({ product: p, vertical = false, promotion }) {
  const { add } = useStore();
  const family = p.id.replace(/-\d+$/, "");
  const variants = products.filter(
    (item) => item.id.replace(/-\d+$/, "") === family,
  );
  const [selectedId, setSelectedId] = useState(p.id);
  useEffect(() => setSelectedId(p.id), [p.id]);
  const selected = variants.find((item) => item.id === selectedId) || p;
  return (
    <article
      className={`product-card reference-product-card ${vertical ? "vertical" : ""}`}
    >
      <span className="discount-badge">{selected.discount}% OFF</span>
      <WishButton id={selected.id} />
      <Link
        className={`reference-card-media ${promotion ? "has-promotion" : ""}`}
        to={`/product/${selected.id}`}
      >
        <img
          loading="lazy"
          src={asset(`tall-${selected.image}`)}
          alt={selected.name}
        />
        <span
          className="reference-card-rating"
          aria-label={`Rated ${selected.rating} out of 5 from ${selected.reviews} ratings`}
        >
          {selected.rating}
          <Star size={11} fill="currentColor" />
          <i />
          {selected.reviews.toLocaleString("en-IN")}
        </span>
        {promotion && (
          <span className="reference-card-promotion">
            {promotion}
            <Star size={11} fill="currentColor" />
          </span>
        )}
      </Link>
      <div className="reference-card-details">
        <Link
          className="reference-card-name"
          to={`/product/${selected.id}`}
          title={selected.name}
        >
          {selected.name}
        </Link>
        <p className="reference-card-brand">{selected.brand}</p>
        <div className="reference-card-price">
          <strong>{money(selected.price)}</strong>
          <del>{money(selected.mrp)}</del>
        </div>
        <label className="reference-card-size">
          <span>Size</span>
          <span className="reference-card-select">
            <select
              aria-label={`Size for ${p.name}`}
              value={selected.id}
              onChange={(event) => setSelectedId(event.target.value)}
            >
              {variants.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.size}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </span>
        </label>
        <button
          className="add-button reference-card-add"
          onClick={() => add(selected.id)}
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}

function ProductSection({ title, items = sectionProducts[title], to }) {
  let category =
    title === "Deals of the Day"
      ? ""
      : categories.find((c) => c.name === title)?.slug;
  return (
    <section className="product-section">
      <SectionTitle
        to={
          to ||
          (category
            ? `/category/${category}`
            : `/products?collection=${encodeURIComponent(title)}`)
        }
      >
        {title}
      </SectionTitle>
      <div className="six-products">
        {items.map((id, i) => (
          <ProductCard
            key={id + i}
            product={byId(id)}
            promotion={
              title === "Deals of the Day" && i === 1
                ? "Limited Time Sale"
                : undefined
            }
          />
        ))}
      </div>
    </section>
  );
}
function BrandSection({ title = "Top Agricultural Brands", compact = false }) {
  return (
    <section className={`brand-section ${compact ? "compact" : ""}`}>
      <SectionTitle to="/brands" link="View All Brands">
        {title}
      </SectionTitle>
      <div className={`brand-grid ${compact ? "seven-brands" : ""}`}>
        {(compact ? brands.slice(0, 7) : brands).map((b) => (
          <Link
            key={b.slug}
            to={`/products?brand=${encodeURIComponent(b.name)}`}
            title={`Shop ${b.name}`}
          >
            <img loading="lazy" src={b.logo} alt={b.name} />
          </Link>
        ))}
      </div>
    </section>
  );
}
function TrustStrip() {
  return (
    <div className="trust-strip">
      {[
        [
          ShieldCheck,
          <>
            100% Genuine<small>& Branded Products</small>
          </>,
        ],
        [
          Truck,
          <>
            Pan-India<small>Delivery</small>
          </>,
        ],
        [
          CreditCard,
          <>
            Secure<small>Payments</small>
          </>,
        ],
        [
          Award,
          <>
            Trusted by<small>Lakhs of Farmers</small>
          </>,
        ],
        [
          Sprout,
          <>
            Farmer<small>Friendly Platform</small>
          </>,
        ],
      ].map(([Icon, text], i) => (
        <div key={i}>
          <Icon />
          <strong>{text}</strong>
        </div>
      ))}
    </div>
  );
}
function AdviceBanners() {
  const { setModal } = useStore();
  return (
    <div className="advice-banners">
      <button
        onClick={() => setModal("expert")}
        aria-label="Get expert crop advice"
      >
        <img
          src={asset("expert-banner")}
          alt="Get Expert Crop Advice. Personalized guidance on fertilizers, crop protection, and nutrient management. Talk to an Expert."
        />
      </button>
      <button
        onClick={() => setModal("app")}
        aria-label="Get the AgriStore app"
      >
        <img
          src={asset("app-banner")}
          alt="Get the AgriStore App. Shop farm inputs, track orders, get crop alerts and expert tips on the go."
        />
      </button>
    </div>
  );
}
function Footer() {
  const { setModal, setToast } = useStore();
  const columns = [
    [
      "Shop",
      "All Products",
      "Seeds",
      "Fertilizers",
      "Pesticides",
      "Fungicides",
      "Herbicides",
    ],
    [
      "Solutions",
      "Crop Kits",
      "By Crop",
      "By Season",
      "Crop Nutrition",
      "Farm Tools",
      "Irrigation",
    ],
    [
      "Support",
      "Help Center / FAQs",
      "Order Tracking",
      "Returns & Refunds",
      "Shipping & Delivery",
      "Contact Us",
    ],
    [
      "Company",
      "About Us",
      "Our Promise",
      "Partner With Us",
      "Careers",
      "Blogs & Farming Tips",
    ],
  ];
  return (
    <footer>
      <div className="footer-main">
        <div className="footer-brand">
          <Logo footer />
          <p>
            A trusted online platform for fertilizers, seeds,
            <br />
            pesticides, crop nutrition and complete farm inputs.
            <br />
            Grow better, with AgriStore.
          </p>
        </div>
        {columns.map((col) => (
          <div className="footer-column" key={col[0]}>
            <h3>{col[0]}</h3>
            {col.slice(1).map((t) => {
              const c = categories.find((c) => c.name === t);
              return (
                <Link
                  key={t}
                  to={
                    c
                      ? `/category/${c.slug}`
                      : t === "All Products"
                        ? "/products"
                        : t === "By Crop"
                          ? "/crops"
                          : `/information/${t.toLowerCase().replaceAll(" ", "-").replaceAll("/", "")}`
                  }
                >
                  {t}
                </Link>
              );
            })}
          </div>
        ))}
        <div className="footer-social">
          <h3>Stay Connected</h3>
          <div>
            {[
              ["Facebook", "facebook"],
              ["Instagram", "instagram"],
              ["YouTube", "youtube"],
            ].map(([name, slug]) => (
              <button
                key={slug}
                onClick={() =>
                  setToast("AgriStore social channels are coming soon")
                }
                aria-label={name}
              >
                <img src={`/assets/social/${slug}.svg`} alt="" />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        © 2026 AgriStore. All Rights Reserved.<span>|</span>
        <Link to="/information/privacy-policy">Privacy Policy</Link>
        <span>|</span>
        <Link to="/information/terms-&-conditions">Terms & Conditions</Link>
        <span>|</span>
        <Link to="/information/refund-policy">Refund Policy</Link>
        <span>|</span>
        <Link to="/information/image-credits">Image credits</Link>
      </div>
      <div className="footer-wave" />
    </footer>
  );
}
function HomePage() {
  return (
    <main className="page-container home-page">
      <HeroCarousel />
      <section className="category-section">
        <SectionTitle to="/products" link="View All Categories">
          Shop by Category
        </SectionTitle>
        <div className="shop-category-grid">
          {homeCategories.map((c) => (
            <Link key={c.slug} to={c.to}>
              <img
                src={c.image}
                alt={c.slug === "seeds" ? "Cotton and chilli seed packets" : ""}
              />
              <strong>{c.name}</strong>
            </Link>
          ))}
        </div>
      </section>
      <ProductSection title="Deals of the Day" />
      <PestBanner />
      <CropKitBanner />
      <CropSection />
      <ProductSection title="Seeds" />
      <BrandSection title="Seeds Brands" compact />
      <ProductSection title="Organic and Natural Farming Kit" />
      <ProductSection title="Pesticides" />
      <BrandSection title="Pesticides Brands" compact />
      {[
        "Fertilizers",
        "Crop Nutrition",
        "Disease Control",
        "Growth Promoters",
        "Crop Kits",
      ].map((t) => (
        <React.Fragment key={t}>
          {t === "Growth Promoters" && <GrowthPromoterBanner />}
          <ProductSection title={t} />
        </React.Fragment>
      ))}
      <BrandSection />
      <TrustStrip />
      <section className="product-section more-products">
        <SectionTitle to="/products" link="Browse All Products">
          More Products
        </SectionTitle>
        <div className="six-products">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      <AdviceBanners />
    </main>
  );
}
function GrowthPromoterBanner() {
  return (
    <Link
      className="growth-promoter-banner"
      to="/products?collection=Growth%20Promoters"
      aria-label="Shop Growth Promoters"
    >
      <div className="growth-promoter-banner-copy">
        <h2>
          Healthy growth.
          <br />
          Stronger crops.
        </h2>
        <p>Explore growth promoters and nutrition for your crop.</p>
        <span className="orange-button">
          Shop Growth Promoters <ArrowRight size={17} />
        </span>
      </div>
      <img
        src="/assets/growth-promoters-category-hd.png"
        alt="Healthy green seedling growing in rich soil"
        loading="lazy"
      />
    </Link>
  );
}
function PestBanner() {
  return (
    <section className="pest-section">
      <Link
        to="/pest-control"
        aria-label="Open Pest Control"
        className="desktop-pest-banner"
      >
        <img
          src={asset("pest-banner")}
          alt="Pest Control for your crops. Choose a crop to compare signs of pests and disease in the field. Cotton pests, Chilli pests and Paddy pests."
        />
      </Link>
      <div className="mobile-pest-banner">
        <div className="pest-banner-copy">
          <h2>
            Pest Control
            <br />
            for your crops
          </h2>
          <p>
            Choose a crop to compare signs of pests and disease in the field.
          </p>
          <Link className="orange-button" to="/pest-control">
            Open Pest Control <ArrowRight size={13} />
          </Link>
        </div>
        <div className="pest-banner-photos">
          {["Cotton", "Chilli", "Paddy"].map((c) => (
            <Link key={c} to={`/pest-control?crop=${c}`}>
              <img src={asset(c.toLowerCase() + "-crop")} alt={`${c} crop`} />
              <span>
                {c} pests <ArrowRight size={11} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
function CropKitBanner() {
  return (
    <section className="crop-kit-feature">
      <Link
        className="crop-kit-promo"
        to="/crop-kit"
        aria-label="Open Crop Kit"
      >
        <div className="crop-kit-promo-copy">
          <h2>CROP KIT</h2>
          <p>
            Weekly crop-wise
            <br />
            care recommendations
          </p>
        </div>
        <img
          className="crop-kit-promo-stages"
          src={asset("crop-kit-stages-hd")}
          alt="Six protected tomato growth stages, from seedling to ripe tomatoes and harvest"
          loading="lazy"
        />
      </Link>
    </section>
  );
}

function CropSection({ full = false }) {
  return (
    <section className="crop-section">
      <SectionTitle to={full ? null : "/crops"} link="View All Crops">
        Shop by Crop
      </SectionTitle>
      <div className="crop-grid">
        {crops.map((c) => (
          <Link
            key={c}
            to={`/crop-kit?crop=${encodeURIComponent(c === "Paddy" ? "Rice" : c)}`}
          >
            <img
              loading="lazy"
              src={asset(c.toLowerCase() + "-crop")}
              alt={`${c} crop`}
            />
            <strong>{c}</strong>
          </Link>
        ))}
      </div>
    </section>
  );
}

const CATALOG_BATCH_SIZE = 10;

function CatalogPage() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState([]);
  const [subtype, setSubtype] = useState("All Fertilizers");
  const [brand, setBrand] = useState(
    params.get("brand") ? [params.get("brand")] : [],
  );
  const [maxPrice, setMaxPrice] = useState(50000);
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState("popular");
  const [view, setView] = useState("grid");
  const [brandQuery, setBrandQuery] = useState("");
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(CATALOG_BATCH_SIZE);
  const loadMoreRef = useRef(null);
  const category = categories.find((c) => c.slug === slug);
  const q = params.get("q") || "";
  const crop = params.get("crop");
  const collection = params.get("collection");
  const [expanded, setExpanded] = useState({
    Categories: true,
    Brand: true,
    "Price Range": true,
    "Customer Ratings": true,
    Crop: false,
    Formulation: false,
  });
  useEffect(() => {
    setSelected([]);
    setSubtype("All Fertilizers");
    setBrand(params.get("brand") ? [params.get("brand")] : []);
    setMaxPrice(50000);
    setRating(0);
  }, [slug, params.toString()]);
  const list = useMemo(() => {
    let list = products.filter(
      (p) =>
        (!category ||
          (category.slug === "fertilizers"
            ? ["Fertilizers", "Crop Nutrition", "Organic Inputs"].includes(
                p.category,
              ) || ["nutrition-kit", "growth-kit"].includes(p.id)
            : category.slug === "pesticides"
              ? ["Pesticides", "Fungicides"].includes(p.category)
              : p.category === category.name)) &&
        (!category ||
          category.slug !== "fertilizers" ||
          subtype === "All Fertilizers" ||
          (subtype === "NPK Fertilizers"
            ? p.image === "npk"
            : subtype === "DAP"
              ? p.image === "dap"
              : subtype === "Water Soluble"
                ? ["npk", "zinc"].includes(p.image)
                : subtype === "Micronutrient"
                  ? p.category === "Crop Nutrition"
                  : subtype === "Organic Fertilizers"
                    ? p.category === "Organic Inputs"
                    : false)) &&
        (!selected.length || selected.includes(p.category)) &&
        (!brand.length || brand.includes(p.brand)) &&
        p.price <= maxPrice &&
        p.rating >= rating &&
        (!q ||
          `${p.name} ${p.description} ${p.brand} ${p.category}`
            .toLowerCase()
            .includes(q.toLowerCase())),
    );
    if (collection && sectionProducts[collection])
      list = list.filter((p) => sectionProducts[collection].includes(p.id));
    if (crop)
      list = list.filter((p) =>
        [
          "Fertilizers",
          "Crop Nutrition",
          "Pesticides",
          "Fungicides",
          "Crop Kits",
          "Seeds",
        ].includes(p.category),
      );
    if (!category && !q && !collection) {
      const order = [
        "npk",
        "maize",
        "mancozeb",
        "imidacloprid",
        "bio",
        "paddy",
        "sprayer",
        "shears",
        "drip",
        "tiller",
      ];
      list.sort(
        (a, b) =>
          (order.indexOf(a.id) < 0 ? 100 : order.indexOf(a.id)) -
          (order.indexOf(b.id) < 0 ? 100 : order.indexOf(b.id)),
      );
    }
    return [...list].sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "rating"
            ? b.rating - a.rating
            : sort === "discount"
              ? b.discount - a.discount
              : 0,
    );
  }, [
    category,
    subtype,
    selected,
    brand,
    maxPrice,
    rating,
    q,
    sort,
    collection,
    crop,
  ]);
  const shown = list.slice(0, visibleCount);
  const hasMore = visibleCount < list.length;
  useEffect(() => {
    setVisibleCount(CATALOG_BATCH_SIZE);
  }, [list]);
  useEffect(() => {
    const target = loadMoreRef.current;
    if (!hasMore || !target) return;
    if (!("IntersectionObserver" in window)) {
      setVisibleCount(list.length);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setVisibleCount((count) =>
          Math.min(count + CATALOG_BATCH_SIZE, list.length),
        );
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, visibleCount, list.length]);
  const title =
    category?.name ||
    (q
      ? `Search results for “${q}”`
      : crop
        ? `${crop} Crop Essentials`
        : collection || "All Products");
  function toggle(value, state, set) {
    set(
      state.includes(value)
        ? state.filter((x) => x !== value)
        : [...state, value],
    );
  }
  function clear() {
    setSubtype("All Fertilizers");
    setSelected([]);
    setBrand([]);
    setMaxPrice(50000);
    setRating(0);
    setBrandQuery("");
    setParams({});
  }
  function group(name, children) {
    return (
      <div className="filter-group">
        <button
          className="filter-heading"
          onClick={() => setExpanded((e) => ({ ...e, [name]: !e[name] }))}
        >
          {name}
          <ChevronDown size={16} className={expanded[name] ? "rotated" : ""} />
        </button>
        {expanded[name] && <div className="filter-options">{children}</div>}
      </div>
    );
  }
  return (
    <main
      className={`page-container catalog-page ${category ? "category-catalog" : ""}`}
    >
      {category?.slug === "fertilizers" ? (
        <img
          className="catalog-banner fertilizer-banner"
          src={asset("fertilizer-hero-hd")}
          alt="Fertilizers. Nourish your crops for higher yields."
        />
      ) : category?.slug === "crop-kits" ? (
        <Link to="/crops">
          <img
            className="catalog-banner"
            src={asset("crop-kit-banner")}
            alt="Crop Kit. Weekly crop-wise care recommendations."
          />
        </Link>
      ) : (
        <img
          className="catalog-banner all-products-banner"
          src={asset("catalog-hero-hd")}
          alt="Crop & Farming Inputs. Essential inputs, tools and solutions for healthier crops and higher yields."
        />
      )}
      <Breadcrumb items={[{ name: category?.name || "All Categories" }]} />
      {!category && (
        <div className="catalog-categories">
          <Link className={!selected.length ? "active" : ""} to="/products">
            <Grid2X2 />
            <span>
              All Products<small>({products.length})</small>
            </span>
          </Link>
          {homeCategories.map((c) => (
            <Link key={c.slug} to={c.to}>
              <img src={c.image} alt="" />
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      )}
      {category && (
        <h1 className="category-page-heading">
          <img src={asset("logo-leaf")} alt="" />
          {title}
          <span>({list.length} Products)</span>
        </h1>
      )}
      <div className="catalog-layout">
        <aside className={`filters ${filtersOpen ? "show-filters" : ""}`}>
          <div className="filters-title">
            <strong>
              <SlidersHorizontal size={18} />
              Filter Products
            </strong>
            <button onClick={clear}>Clear All</button>
            <button
              className="close-filters icon-button"
              aria-label="Close filters"
              onClick={() => setFiltersOpen(false)}
            >
              <X />
            </button>
          </div>
          {group(
            "Categories",
            category?.slug === "fertilizers"
              ? [
                  "All Fertilizers",
                  "NPK Fertilizers",
                  "Urea",
                  "DAP",
                  "Potash",
                  "Water Soluble",
                  "Micronutrient",
                  "Organic Fertilizers",
                ].map((type) => (
                  <label key={type}>
                    <input
                      type="checkbox"
                      checked={subtype === type}
                      onChange={() => {
                        setSubtype(type);
                      }}
                    />
                    <span>{type}</span>
                  </label>
                ))
              : categories.map((c) => (
                  <label key={c.slug}>
                    <input
                      type="checkbox"
                      checked={
                        category ? c.slug === slug : selected.includes(c.name)
                      }
                      onChange={() =>
                        category
                          ? navigate(`/category/${c.slug}`)
                          : toggle(c.name, selected, setSelected)
                      }
                    />
                    <span>{c.name}</span>
                    <small>({c.count})</small>
                  </label>
                )),
          )}
          {group(
            "Brand",
            <>
              <div className="brand-search">
                <Search size={15} />
                <input
                  aria-label="Search brands"
                  placeholder="Search brand..."
                  value={brandQuery}
                  onChange={(e) => setBrandQuery(e.target.value)}
                />
              </div>
              {[...new Set(products.map((p) => p.brand))]
                .filter((b) =>
                  b.toLowerCase().includes(brandQuery.toLowerCase()),
                )
                .slice(0, showAllBrands || brandQuery ? 99 : 5)
                .map((b) => (
                  <label key={b}>
                    <input
                      type="checkbox"
                      checked={brand.includes(b)}
                      onChange={() => toggle(b, brand, setBrand)}
                    />
                    <span>{b}</span>
                    <small>
                      ({products.filter((p) => p.brand === b).length})
                    </small>
                  </label>
                ))}
              {!brandQuery && (
                <button
                  className="show-more-brands"
                  onClick={() => setShowAllBrands(!showAllBrands)}
                >
                  {showAllBrands ? "− Show Less" : "+ See More"}
                </button>
              )}
            </>,
          )}
          {group(
            "Price Range",
            <>
              <input
                aria-label="Maximum price"
                className="price-range"
                type="range"
                min="200"
                max="50000"
                step="100"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(+e.target.value);
                }}
              />
              <div className="range-labels">
                <span>₹0</span>
                <span>
                  {money(maxPrice)}
                  {maxPrice === 50000 ? "+" : ""}
                </span>
              </div>
            </>,
          )}
          {!category &&
            group(
              "Customer Ratings",
              [4.7, 4.5, 4, 3].map((r) => (
                <label key={r}>
                  <input
                    type="radio"
                    name="rating"
                    checked={rating === r}
                    onChange={() => {
                      setRating(r);
                    }}
                  />
                  <span className="filter-stars">
                    {"★".repeat(Math.floor(r))}
                  </span>
                  <span>{r} & above</span>
                </label>
              )),
            )}
          {category &&
            group(
              "Crop",
              crops.map((c) => (
                <Link
                  className="crop-filter"
                  key={c}
                  to={`/products?crop=${c}`}
                >
                  {c}
                  <ChevronRight size={13} />
                </Link>
              )),
            )}
          {category &&
            group(
              "Formulation",
              <p className="filter-help">
                Choose a product to view its complete formulation and
                specifications.
              </p>,
            )}
          <button className="outline-button clear-filters" onClick={clear}>
            <RotateCw size={16} />
            Clear All Filters
          </button>
        </aside>
        <div className="catalog-content">
          <div className="catalog-toolbar">
            <div className="catalog-result-heading">
              <h1>{category ? "All " + category.name : title}</h1>
              <span>({list.length} Products)</span>
            </div>
            <button
              className="mobile-filter-button outline-button"
              onClick={() => setFiltersOpen(true)}
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>
            <div className="sort-controls">
              <label htmlFor="sort">Sort by:</label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                }}
              >
                <option value="popular">Popularity</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
                <option value="discount">Best Discount</option>
              </select>
              <div className="view-buttons">
                <button
                  aria-label="Grid view"
                  className={view === "grid" ? "active" : ""}
                  onClick={() => setView("grid")}
                >
                  <Grid2X2 size={18} />
                </button>
                <button
                  aria-label="List view"
                  className={view === "list" ? "active" : ""}
                  onClick={() => setView("list")}
                >
                  <List size={20} />
                </button>
              </div>
            </div>
          </div>
          {(selected.length > 0 ||
            brand.length > 0 ||
            crop ||
            q ||
            rating > 0) && (
            <div className="active-filters">
              {[
                ...selected,
                ...brand,
                crop,
                q,
                rating ? `${rating} stars & above` : null,
              ]
                .filter(Boolean)
                .map((x) => (
                  <span key={x}>{x}</span>
                ))}
              <button onClick={clear}>Clear all</button>
            </div>
          )}
          {shown.length ? (
            <div
              className={`catalog-grid ${category ? "vertical-grid" : ""} ${view === "list" ? "list-view" : ""}`}
            >
              {shown.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  vertical={!!category && view !== "list"}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={42} />
              <h2>No products found</h2>
              <p>
                Try another search or clear your filters to see more farm
                inputs.
              </p>
              <button className="orange-button" onClick={clear}>
                Clear Filters
              </button>
            </div>
          )}
          {list.length > 0 && (
            <div
              className="catalog-scroll-status"
              ref={loadMoreRef}
              role="status"
            >
              {hasMore
                ? `Showing ${shown.length} of ${list.length} products`
                : `All ${list.length} products shown`}
            </div>
          )}

          <ExpertBanner />
        </div>
      </div>
      <TrustStrip />
    </main>
  );
}
function ExpertBanner() {
  const { setModal } = useStore();
  return (
    <button className="wide-advice" onClick={() => setModal("expert")}>
      <img
        src={asset("advice-banner")}
        alt="Get Expert Crop Advice. Personalized guidance on fertilizer, crop protection, nutrient management and more. Talk to an Expert, or chat on WhatsApp."
      />
    </button>
  );
}

function Quantity({ value, onMinus, onPlus }) {
  return (
    <div className="quantity-control">
      <button
        aria-label="Decrease quantity"
        onClick={onMinus}
        disabled={value <= 1}
      >
        <Minus size={15} />
      </button>
      <span>{value}</span>
      <button
        aria-label="Increase quantity"
        onClick={onPlus}
        disabled={value >= 99}
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
function ProductBenefits() {
  return (
    <div className="product-benefits">
      {[
        [Leaf, "Water Soluble & Absorbable"],
        [Sprout, "Balanced Crop Nutrition"],
        [Award, "Enhances Plant Growth"],
        [ShieldCheck, "Suitable for All Crops"],
      ].map(([Icon, text]) => (
        <span key={text}>
          <Icon />
          {text}
        </span>
      ))}
    </div>
  );
}
function ProductPage() {
  const { id } = useParams();
  const p = byId(id);
  const { add, setModal, address } = useStore();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("Specifications");
  const [photo, setPhoto] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    setQty(1);
    setPhoto(0);
    setTab("Specifications");
  }, [id]);
  const isNpk = p.image === "npk";
  const photos = isNpk
    ? [
        "product-hero",
        "npk-back",
        "npk-granules",
        "npk-application",
        "npk-application",
      ]
    : [`tall-${p.image}`, p.image];
  const thumbnails = isNpk
    ? ["npk-front", "npk-back", "npk-granules", "npk-application", "npk-video"]
    : photos;
  const tabs = [
    "Product Description",
    "How to Use",
    "Specifications",
    `Reviews (${p.reviews})`,
    "FAQs",
  ];
  return (
    <main className="page-container product-page">
      <Breadcrumb
        items={[
          {
            name: p.category,
            to: `/category/${categories.find((c) => c.name === p.category)?.slug}`,
          },
          { name: p.name },
        ]}
      />
      <div className="product-detail-layout">
        <div className="product-gallery">
          <div className="thumbnails">
            {thumbnails.map((ph, i) => (
              <button
                className={photo === i ? "active" : ""}
                key={i}
                onClick={() => setPhoto(i)}
                aria-label={`View product image ${i + 1}`}
              >
                <img src={asset(ph)} alt="" />
              </button>
            ))}
          </div>
          <div
            className={`main-product-photo ${photo !== 0 || p.id !== "npk" ? "plain-photo" : ""}`}
          >
            <img
              src={asset(photos[photo])}
              alt={`${p.name} ${photo === 0 ? "front view" : "detail view"}`}
            />
            <WishButton id={p.id} />
            {photo === 0 && !isNpk && (
              <span className="bestseller">Bestseller</span>
            )}
          </div>
        </div>
        <div className={`product-buy-panel ${isNpk ? "has-farmer" : ""}`}>
          {isNpk && (
            <img
              className="product-farmer"
              src={asset("farmer")}
              alt="A smiling farmer giving a thumbs up"
            />
          )}
          <div className="brand-verified">
            <span>{p.brand}</span>
            <small>
              <Check size={13} />
              Verified Brand
            </small>
          </div>
          <h1>
            {p.name}
            <br />
            {p.description} ({p.size})
          </h1>
          <p className="product-intro">
            {isNpk
              ? "Balanced, high-quality NPK fertilizer for all crops. Ensures healthy growth, higher flowering and better yield."
              : `${p.description} for healthier crops and better yields. A trusted ${p.brand} farm input, available in a convenient ${p.size} pack.`}
          </p>
          <ProductBenefits />
          <div className="detail-rating">
            <Star fill="currentColor" />
            <strong>{p.rating}</strong>
            <span>({p.reviews.toLocaleString("en-IN")} Ratings)</span>
            <i /> <MessageCircle size={18} />
            <button onClick={() => setTab(tabs[3])}>
              {Math.round(p.reviews / 7.5)} Reviews
            </button>
          </div>
          <div className="detail-price">
            <strong>{money(p.price)}</strong>
            <del>{money(p.mrp)}</del>
            <span>{p.discount}% OFF</span>
          </div>
          <p className="tax-note">Inclusive of all taxes</p>
          <div className="buy-quantity">
            <strong>Quantity:</strong>
            <Quantity
              value={qty}
              onMinus={() => setQty(Math.max(1, qty - 1))}
              onPlus={() => setQty(Math.min(99, qty + 1))}
            />
            <span>(In Stock: 1,248)</span>
          </div>
          <div className="buy-buttons">
            <button className="outline-button" onClick={() => add(p.id, qty)}>
              <ShoppingCart />
              Add to Cart
            </button>
            <button
              className="orange-button"
              onClick={() => {
                add(p.id, qty);
                navigate("/cart");
              }}
            >
              ϟ Buy Now
            </button>
          </div>
        </div>
        <aside className="product-detail-aside">
          <div className="delivery-panel panel">
            <h2>
              <Truck />
              Delivery Information
            </h2>
            <div>
              <MapPin size={18} />
              Deliver to:{" "}
              <strong>
                {address.city} – {address.pin}
              </strong>
              <button onClick={() => setModal("location")}>Change</button>
            </div>
            <p>
              <Truck />
              <span>
                <strong>Estimated Delivery: 2 – 4 Days</strong>
                <small>Free delivery on orders above ₹999</small>
              </span>
            </p>
          </div>
          <img
            className="why-buy-image"
            src={asset("why-buy-clean")}
            alt="Why buy from AgriStore? Genuine and branded products, Pan-India delivery, and agri expert support."
          />
          <button className="expert-image" onClick={() => setModal("expert")}>
            <img
              src={asset("expert-card")}
              alt="Need Crop Advice? Get personalized guidance on fertilizer usage, dosage and crop care from our agri experts."
            />
          </button>
        </aside>
      </div>
      <section className="product-tabs">
        <div className="tabs" role="tablist">
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={tab === t ? "active" : ""}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="tab-content" role="tabpanel">
          {tab === "Product Description" ? (
            <>
              <div>
                <h2>About the Product</h2>
                <p>
                  {isNpk
                    ? `${p.name} is a high-quality, water-soluble fertilizer that provides a balanced ratio of Nitrogen (N), Phosphorus (P) and Potassium (K) – each at 19%. It supports overall plant growth, improves flowering, fruit setting and enhances the quality and yield of the crop.`
                    : `${p.name} is a trusted ${p.description.toLowerCase()} from ${p.brand}. Made for practical farm use, it supports your crop care routine. Choose the right application for your crop and follow the instructions on the product label.`}
                </p>
              </div>
              <div>
                <h2>Key Highlights</h2>
                {[
                  isNpk
                    ? "NPK ratio: 19% Nitrogen, 19% Phosphorus, 19% Potassium"
                    : `${p.description} in a ${p.size} pack`,
                  "Supports healthy crop development",
                  "Easy to use as part of your crop care routine",
                  "Genuine product from a verified agricultural brand",
                  "Expert support for crop-specific recommendations",
                ].map((t) => (
                  <p className="highlight" key={t}>
                    <CheckCircle2 size={15} />
                    {t}
                  </p>
                ))}
              </div>
              <img
                src={asset("farm-illustration")}
                alt="Illustration of a tractor on a green farm"
              />
            </>
          ) : tab === "How to Use" ? (
            <div className="full-tab">
              <h2>Application guidance</h2>
              <p>
                Read the instructions printed on the product packaging before
                use. Application rate, timing and method depend on your crop,
                its growth stage and field conditions.
              </p>
              <p>
                Use suitable protective equipment and store the product in a
                cool, dry place away from children. Our agri experts can help
                you choose a crop-specific care plan.
              </p>
              <button
                className="outline-button"
                onClick={() => setModal("expert")}
              >
                Ask an Agri Expert
              </button>
            </div>
          ) : tab === "Specifications" ? (
            <div className="specifications">
              {[
                ["Brand", p.brand],
                ["Product", p.name],
                ["Category", p.category],
                ["Pack Size", p.size],
                [
                  "Formulation",
                  isNpk ? "NPK 19:19:19" : "Refer to product label",
                ],
                ["Country of Origin", "India"],
              ].map(([k, v]) => (
                <div key={k}>
                  <strong>{k}</strong>
                  <span>{v}</span>
                </div>
              ))}
            </div>
          ) : tab === "FAQs" ? (
            <div className="full-tab">
              {[
                [
                  "Is this a genuine product?",
                  "AgriStore sources branded agricultural inputs from verified suppliers.",
                ],
                [
                  "Can I get help choosing the right product?",
                  "Yes. Talk to our agri expert for recommendations based on your crop and its stage.",
                ],
                [
                  "When will my order arrive?",
                  "The estimated delivery time is 2–4 days. Actual availability depends on your delivery PIN code.",
                ],
              ].map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          ) : (
            <div className="reviews-tab">
              <Star size={38} fill="currentColor" />
              <div>
                <h2>{p.rating} out of 5</h2>
                <p>
                  Based on {p.reviews.toLocaleString("en-IN")} ratings shown in
                  the reference catalog.
                </p>
                <button
                  className="outline-button"
                  onClick={() => setModal("review")}
                >
                  Write a Review
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
      <section className="related-section">
        <SectionTitle
          to={`/category/${categories.find((c) => c.name === p.category)?.slug}`}
          link="View All"
        >
          Related Products
        </SectionTitle>
        <div className="related-grid">
          {products
            .filter((x) => x.id !== p.id)
            .slice(0, 5)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
      <CropShopSections category="Herbicides" />
    </main>
  );
}

function CartPage() {
  const { cart, setCart, quantity, address, setModal } = useStore();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useSaved("agristore-coupon", false);
  const [couponError, setCouponError] = useState("");
  const navigate = useNavigate();
  const total = cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  const saving = cart.reduce(
    (s, i) => s + (byId(i.id).mrp - byId(i.id).price) * i.qty,
    0,
  );
  const couponDiscount = applied ? Math.round(total * 0.1) : 0;
  const shipping = total >= 999 ? 0 : 49;
  const payable = total - couponDiscount + shipping;
  function apply(e) {
    e.preventDefault();
    if (coupon.trim().toUpperCase() === "AGRI10") {
      setApplied(true);
      setCouponError("");
    } else {
      setCouponError("Enter AGRI10 to get 10% off your order.");
    }
  }
  return (
    <main className="page-container cart-page">
      <div className="cart-hero">
        <img
          src={asset("cart-hero")}
          alt="Your Shopping Cart. Review your items, delivery details and place your order. Quality agri inputs delivered to your farm."
        />
      </div>
      {cart.length ? (
        <div className="cart-layout">
          <div>
            <section className="cart-items panel">
              <h1>
                <img src={asset("logo-leaf")} alt="" />
                Cart Items ({cart.length})
              </h1>
              <div className="cart-product-list">
                {cart.map((i) => {
                  const p = byId(i.id);
                  return (
                    <article className="cart-product" key={p.id}>
                      <Link
                        className="cart-product-image"
                        to={`/product/${p.id}`}
                      >
                        <img src={asset(`tall-${p.image}`)} alt={p.name} />
                      </Link>
                      <div className="cart-product-info">
                        <Link to={`/product/${p.id}`}>
                          <h2>{p.name}</h2>
                        </Link>
                        <p>
                          {p.description}
                          <br />({p.size})
                        </p>
                        <span className="brand-label">{p.brand}</span>
                        <div className="rating">
                          <Star fill="currentColor" size={17} />
                          {p.rating} ({p.reviews.toLocaleString("en-IN")})
                        </div>
                      </div>
                      <div className="cart-price">
                        <strong>{money(p.price)}</strong>
                        <del>{money(p.mrp)}</del>
                        <span>{p.discount}% OFF</span>
                      </div>
                      <Quantity
                        value={i.qty}
                        onMinus={() => quantity(i.id, -1)}
                        onPlus={() => quantity(i.id, 1)}
                      />
                      <strong className="line-total">
                        {money(p.price * i.qty)}
                      </strong>
                      <button
                        className="remove-button"
                        onClick={() =>
                          setCart((c) => c.filter((x) => x.id !== i.id))
                        }
                      >
                        <Trash2 size={21} />
                        <span>Remove</span>
                      </button>
                    </article>
                  );
                })}
              </div>
              <div className="cart-bottom">
                <p>
                  <Gift />
                  {total < 999 ? (
                    <>
                      Add <b>{money(999 - total)}</b> more to get{" "}
                      <strong>Free Shipping!</strong>
                    </>
                  ) : (
                    <>
                      <strong>You’ve unlocked Free Shipping!</strong>
                    </>
                  )}
                </p>
                <Link className="outline-button" to="/products">
                  <ArrowRight className="back-arrow" size={18} />
                  Continue Shopping
                </Link>
              </div>
            </section>
            <img
              className="trust-banner"
              src={asset("trust-banner-clean")}
              alt="Why Farmers Trust AgriStore: Genuine & branded products, Pan-India delivery, expert crop support, secure payments, and a farmer friendly platform."
            />
          </div>
          <aside className="cart-sidebar">
            <section className="panel address-panel">
              <h2>
                <MapPin />
                Delivery Address
                <button onClick={() => setModal("address")}>Change</button>
              </h2>
              <div className="address-box">
                <HomeIcon />
                <div>
                  <strong>
                    Home
                    <br />
                    {address.name}
                  </strong>
                  <p>
                    {address.street},<br />
                    {address.city} – {address.pin}, Karnataka
                    <br />
                    <b>+91 {address.phone}</b>
                  </p>
                </div>
                <CheckCircle2 className="address-check" fill="#65a91b" />
              </div>
            </section>
            <section className="panel coupon-panel">
              <h2>
                <Tag />
                Apply Coupon
              </h2>
              {applied ? (
                <div className="coupon-success">
                  <CheckCircle2 size={18} />
                  <span>AGRI10 applied — 10% off!</span>
                  <button
                    onClick={() => {
                      setApplied(false);
                      setCoupon("");
                    }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={apply}>
                  <input
                    aria-label="Coupon code"
                    placeholder="Enter coupon code"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                  />
                  <button className="outline-button" type="submit">
                    Apply
                  </button>
                </form>
              )}
              {couponError && <p className="field-error">{couponError}</p>}
              {!applied && !couponError && (
                <small className="coupon-hint">
                  Use AGRI10 for 10% off your first order
                </small>
              )}
            </section>
            <section className="panel order-summary">
              <h2>
                <Package />
                Order Summary
              </h2>
              <div>
                <span>
                  Item Total ({cart.reduce((s, i) => s + i.qty, 0)} items)
                </span>
                <span>{money(total)}</span>
              </div>
              <div className="green-text">
                <span>You Save on MRP</span>
                <span>{money(saving)}</span>
              </div>
              {applied && (
                <div className="green-text">
                  <span>Coupon Discount</span>
                  <span>− {money(couponDiscount)}</span>
                </div>
              )}
              <div>
                <span>
                  Shipping Charge <CircleHelp size={14} />
                </span>
                <span className={shipping === 0 ? "green-text" : ""}>
                  {shipping === 0 ? "FREE" : money(shipping)}
                </span>
              </div>
              <div>
                <span>Taxes</span>
                <span>Included</span>
              </div>
              <div className="total-payable">
                <strong>Total Payable</strong>
                <strong>{money(payable)}</strong>
              </div>
              <button
                className="orange-button checkout-button"
                onClick={() => navigate("/checkout")}
              >
                <LockKeyhole />
                Proceed to Checkout
                <ArrowRight />
              </button>
              <div className="checkout-trust">
                {[
                  [ShieldCheck, "100% Secure Payments"],
                  [Truck, "Pan-India Delivery"],
                  [Award, "Genuine Products"],
                ].map(([Icon, t]) => (
                  <span key={t}>
                    <Icon />
                    {t}
                  </span>
                ))}
              </div>
            </section>
          </aside>
        </div>
      ) : (
        <div className="empty-state">
          <ShoppingCart size={52} />
          <h1>Your cart is waiting to grow</h1>
          <p>Find the right farm inputs for your next harvest.</p>
          <Link className="orange-button" to="/products">
            Continue Shopping
          </Link>
        </div>
      )}
    </main>
  );
}

function WishlistPage() {
  const { wishlist } = useStore();
  return (
    <main className="page-container secondary-page">
      <Breadcrumb items={["Wishlist"]} />
      <SectionTitle to="/products" link="Continue Shopping">
        Your Wishlist ({wishlist.length})
      </SectionTitle>
      {wishlist.length ? (
        <div className="six-products">
          {wishlist.map((id) => (
            <ProductCard key={id} product={byId(id)} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Heart size={48} />
          <h1>Save your farm favourites</h1>
          <p>Tap the heart on a product to keep it here for later.</p>
          <Link className="orange-button" to="/products">
            Explore Products
          </Link>
        </div>
      )}
    </main>
  );
}
function PestPage() {
  const { setModal } = useStore();
  return (
    <main className="page-container pest-page pest-explorer-page">
      <Breadcrumb items={["Pest Control"]} />
      <PestExplorer
        onAskExpert={() => setModal("expert")}
        renderProduct={(product) => <ProductCard product={product} vertical />}
      />
      <CropShopSections showFarmingAdvice />
    </main>
  );
}

function CropShopSections({ category = "Seeds", showFarmingAdvice = false }) {
  return (
    <div className="pest-shop-sections">
      <ProductSection
        title="Best Selling"
        items={["npk", "dap", "maize", "paddy", "mancozeb", "imidacloprid"]}
        to="/products"
      />
      <PestShopBanner
        image="home-hero-hd"
        to="/products"
        title="Healthier Crops. Higher Yields."
        description="Quality inputs for every stage of your crop."
        action="Shop Farm Inputs"
      />
      <ProductSection
        title="Trending"
        items={[
          "nutrition-kit",
          "bio",
          "zinc",
          "growth-kit",
          "organic-kit",
          "pest-kit",
        ]}
        to="/products"
      />
      <ProductSection
        title={category}
        items={
          sectionProducts[category] ||
          products.filter((p) => p.category === category).map((p) => p.id)
        }
      />
      {showFarmingAdvice ? (
        <FarmingAdviceBanner />
      ) : (
        <PestShopBanner
          image="fertilizer-hero-hd"
          to="/category/fertilizers"
          title="Nourish Your Crops"
          description="Balanced nutrition for better growth and higher yields."
          action="Shop Fertilizers"
        />
      )}
      <ProductSection
        title="More Products"
        items={products.map((p) => p.id)}
        to="/products"
      />
    </div>
  );
}

function CropKitPage() {
  const { setModal } = useStore();
  return (
    <main className="page-container crop-kit-page">
      <Breadcrumb items={["Crop Kit"]} />
      <CropKitExplorer
        onAskExpert={() => setModal("expert")}
        renderProduct={(product) => <ProductCard product={product} vertical />}
      />
      <CropShopSections category="Fungicides" />
    </main>
  );
}

function PestShopBanner({ image, to, title, description, action }) {
  return (
    <Link className="pest-shop-banner" to={to} aria-label={action}>
      <img src={asset(image)} alt={title} loading="lazy" />
      <div className="pest-shop-banner-copy">
        <h2>{title}</h2>
        <p>{description}</p>
        <span className="orange-button">
          {action} <ArrowRight size={17} />
        </span>
      </div>
    </Link>
  );
}

function ImageCreditsPage() {
  return (
    <main className="page-container secondary-page image-credits-page">
      <Breadcrumb items={["Image credits"]} />
      <section className="information-panel panel">
        <h1>Image credits</h1>
        <p>
          Pest and crop reference photographs from Wikimedia Commons. Images
          have been resized for display; original authors and licences are
          listed below.
        </p>
        <ul>
          {photoCredits.map((c) => (
            <li key={c.id}>
              <a href={c.page} target="_blank" rel="noreferrer">
                {c.title}
              </a>{" "}
              — {c.creator || "Public-domain image"}.{" "}
              <a href={c.licenseUrl} target="_blank" rel="noreferrer">
                {c.licenseLabel}
              </a>
              .
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function CropsPage() {
  return (
    <main className="page-container secondary-page">
      <Breadcrumb items={["Shop by Crop"]} />
      <Link to="/crop-kit">
        <img
          className="catalog-banner"
          src={asset("crop-kit-banner")}
          alt="Crop Kit: Weekly crop-wise care recommendations"
        />
      </Link>
      <CropSection full />
      <ExpertBanner />
    </main>
  );
}
function BrandsPage() {
  return (
    <main className="page-container secondary-page">
      <Breadcrumb items={["Agricultural Brands"]} />
      <BrandSection />
      <section className="brand-directory">
        {brands.map((b) => (
          <Link key={b.slug} to={`/products?brand=${b.name}`}>
            <img src={b.logo} alt={b.name} />
            <h2>{b.name}</h2>
            <span>
              Shop products <ArrowRight size={16} />
            </span>
          </Link>
        ))}
      </section>
      <TrustStrip />
    </main>
  );
}
function CheckoutPage() {
  const { cart, address, setModal } = useStore();
  const [placed, setPlaced] = useState(false);
  const total = cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
  const [applied] = useSaved("agristore-coupon", false);
  const navigate = useNavigate();
  useEffect(() => {
    if (!cart.length && !placed) navigate("/cart");
  }, [cart]);
  return (
    <main className="page-container secondary-page">
      <Breadcrumb
        items={[{ name: "Cart", to: "/cart" }, { name: "Checkout" }]}
      />
      {placed ? (
        <div className="empty-state order-confirmed">
          <CheckCircle2 size={64} />
          <h1>Your demo order is ready!</h1>
          <p>
            This is a frontend preview. No payment was collected and no order
            was sent.
          </p>
          <Link to="/" className="orange-button">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <SectionTitle to="/cart" link="Back to Cart">
            Secure Checkout
          </SectionTitle>
          <div className="checkout-layout">
            <section className="panel checkout-form">
              <h2>
                <MapPin />
                Delivery details
              </h2>
              <div className="checkout-address">
                <strong>{address.name}</strong>
                <p>
                  {address.street}
                  <br />
                  {address.city} – {address.pin}
                  <br />
                  +91 {address.phone}
                </p>
                <button
                  className="outline-button"
                  onClick={() => setModal("address")}
                >
                  Change Address
                </button>
              </div>
              <h2>
                <Truck />
                Delivery method
              </h2>
              <label className="delivery-method">
                <input type="radio" checked readOnly />
                <span>
                  <strong>Standard Delivery</strong>
                  <small>Estimated delivery in 2–4 days</small>
                </span>
                <b>{total >= 999 ? "FREE" : "₹49"}</b>
              </label>
              <h2>
                <CreditCard />
                Payment
              </h2>
              <div className="demo-payment">
                <ShieldCheck />
                <div>
                  <strong>UI preview checkout</strong>
                  <p>
                    Review your cart and delivery details. This demo does not
                    process payments or place real orders.
                  </p>
                </div>
              </div>
            </section>
            <section className="panel checkout-review">
              <h2>Review your order</h2>
              {cart.map((i) => (
                <div className="checkout-item" key={i.id}>
                  <img src={asset(byId(i.id).image)} alt="" />
                  <span>
                    <strong>{byId(i.id).name}</strong>
                    <small>Quantity: {i.qty}</small>
                  </span>
                  <b>{money(byId(i.id).price * i.qty)}</b>
                </div>
              ))}
              <div className="checkout-review-total">
                <strong>Total Payable</strong>
                <strong>
                  {money(
                    total -
                      (applied ? Math.round(total * 0.1) : 0) +
                      (total >= 999 ? 0 : 49),
                  )}
                </strong>
              </div>
              <button
                className="orange-button checkout-button"
                onClick={() => setPlaced(true)}
              >
                <CheckCircle2 size={20} />
                Complete Demo Order
              </button>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
const infoContent = {
  "about-us": [
    "About AgriStore",
    "Better Inputs. Higher Yields.",
    "AgriStore brings seeds, fertilizers, crop protection, farm tools and complete crop care solutions together in one place. Our aim is to help farmers find the inputs they need with clear product information and helpful crop support.",
  ],
  "shipping-&-delivery": [
    "Shipping & Delivery",
    "Farm inputs, delivered to your doorstep.",
    "Browse your cart to see delivery charges. Orders above ₹999 qualify for free standard delivery in this preview. The estimated delivery window is 2–4 days, depending on your location.",
  ],
  "order-tracking": [
    "Track Your Order",
    "Follow your farm inputs.",
    "This frontend preview does not create live shipments. Once connected to an order service, tracking details will appear here.",
  ],
  "help-center--faqs": [
    "Help Center / FAQs",
    "How can we help?",
    "Find product information in the catalog, manage quantities in your cart, or contact an agri expert for crop care guidance.",
  ],
};
function InfoPage() {
  const { page = "page-not-found" } = useParams();
  const { setModal } = useStore();
  if (page === "image-credits") return <ImageCreditsPage />;
  const title = page
    .split("-")
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
  const content = infoContent[page] || [
    title,
    "Here to help you grow.",
    "This AgriStore frontend is a working UI preview. For product, delivery, returns or partnership enquiries, our support and agri expert contact options are available below.",
  ];
  return (
    <main className="page-container secondary-page">
      <Breadcrumb items={[content[0]]} />
      <section className="information-panel panel">
        <Sprout size={48} />
        <h1>{content[0]}</h1>
        <h2>{content[1]}</h2>
        <p>{content[2]}</p>
        <button className="orange-button" onClick={() => setModal("expert")}>
          Contact AgriStore
        </button>
      </section>
      <TrustStrip />
    </main>
  );
}

function Modal() {
  const { modal, setModal, address, setAddress, user, setUser, setToast } =
    useStore();
  const [error, setError] = useState("");
  useEffect(() => {
    setError("");
    if (modal) {
      const previousFocus = document.activeElement;
      const handler = (e) => {
        if (e.key === "Escape") setModal(null);
        if (e.key === "Tab") {
          const focusable = [
            ...document.querySelectorAll(
              ".modal button, .modal a, .modal input, .modal select, .modal textarea",
            ),
          ].filter((el) => !el.disabled);
          const first = focusable[0],
            last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }
      };
      if (!document.querySelector(".modal")?.contains(document.activeElement))
        document.querySelector(".modal button")?.focus();
      document.addEventListener("keydown", handler);
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.removeEventListener("keydown", handler);
        document.body.style.overflow = prev;
        previousFocus?.focus();
      };
    }
  }, [modal]);
  if (!modal) return null;
  function saveAddress(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!/^\d{6}$/.test(d.pin) || !/^\d{10}$/.test(d.phone)) {
      setError("Enter a valid 6-digit PIN code and 10-digit mobile number.");
      return;
    }
    setAddress(d);
    setModal(null);
    setToast("Delivery address updated");
  }
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setModal(null);
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button
          className="modal-close icon-button"
          aria-label="Close dialog"
          onClick={() => setModal(null)}
        >
          <X />
        </button>
        {modal === "location" || modal === "address" ? (
          <>
            <MapPin className="modal-icon" />
            <h2 id="modal-title">
              {modal === "location"
                ? "Choose your delivery location"
                : "Delivery Address"}
            </h2>
            <p>Tell us where your farm inputs should arrive.</p>
            <form className="modal-form" onSubmit={saveAddress}>
              <label>
                Full name
                <input
                  name="name"
                  required
                  defaultValue={address.name}
                  autoFocus
                />
              </label>
              <label>
                Mobile number
                <input
                  name="phone"
                  inputMode="tel"
                  required
                  maxLength={10}
                  defaultValue={address.phone}
                />
              </label>
              <label>
                Address
                <input name="street" required defaultValue={address.street} />
              </label>
              <div className="form-row">
                <label>
                  City
                  <input name="city" required defaultValue={address.city} />
                </label>
                <label>
                  PIN code
                  <input
                    name="pin"
                    inputMode="numeric"
                    required
                    maxLength={6}
                    defaultValue={address.pin}
                  />
                </label>
              </div>
              {error && <p className="field-error">{error}</p>}
              <button className="orange-button" type="submit">
                Save Delivery Address
              </button>
            </form>
          </>
        ) : modal === "signin" ? (
          <>
            <UserRound className="modal-icon" />
            <h2 id="modal-title">
              {user ? `Welcome, ${user.name}` : "Welcome to AgriStore"}
            </h2>
            {user ? (
              <>
                <p>
                  You’re signed in to this local UI preview as {user.phone}.
                </p>
                <button
                  className="outline-button"
                  onClick={() => {
                    setUser(null);
                    setModal(null);
                    setToast("You have signed out");
                  }}
                >
                  <LogOut size={17} />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <p>
                  Save your details for a more convenient shopping experience.
                </p>
                <form
                  className="modal-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const data = Object.fromEntries(new FormData(e.target));
                    if (!/^\d{10}$/.test(data.phone)) {
                      setError("Please enter a valid 10-digit mobile number.");
                      return;
                    }
                    setUser(data);
                    setModal(null);
                    setToast(`Welcome to AgriStore, ${data.name}`);
                  }}
                >
                  <label>
                    Your name
                    <input
                      name="name"
                      required
                      autoFocus
                      placeholder="Enter your full name"
                    />
                  </label>
                  <label>
                    Mobile number
                    <input
                      name="phone"
                      inputMode="tel"
                      maxLength={10}
                      required
                      placeholder="10-digit mobile number"
                    />
                  </label>
                  {error && <p className="field-error">{error}</p>}
                  <small>
                    This UI preview saves your profile on this device.
                  </small>
                  <button className="orange-button">Continue</button>
                </form>
              </>
            )}
          </>
        ) : modal === "expert" ? (
          <>
            <Headphones className="modal-icon" />
            <h2 id="modal-title">Talk to Our Agri Expert</h2>
            <p>
              Get help with crop nutrition, product selection and seasonal crop
              care.
            </p>
            <a className="contact-option" href="tel:+918951841657">
              <Phone />
              <span>
                <strong>Call our agri expert</strong>
                <small>+91 8951841657</small>
              </span>
              <ArrowRight />
            </a>
            <a
              className="contact-option"
              href="https://wa.me/918951841657?text=Hello%20AgriStore%2C%20I%20need%20crop%20advice."
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle />
              <span>
                <strong>Chat on WhatsApp</strong>
                <small>Tell us about your crop</small>
              </span>
              <ArrowRight />
            </a>
            <div className="expert-topics">
              <span>
                <Check />
                Crop & nutrient planning
              </span>
              <span>
                <Check />
                Pest & disease management
              </span>
              <span>
                <Check />
                Product recommendations
              </span>
              <span>
                <Check />
                Seasonal crop guidance
              </span>
            </div>
          </>
        ) : modal === "weather" ? (
          <>
            <Sun className="modal-icon weather-sun" />
            <h2 id="modal-title">{address.city} Weather</h2>
            <div className="weather-detail">
              <strong>24°C</strong>
              <span>Partly Cloudy</span>
            </div>
            <p>
              Sample weather shown for the UI preview. Check your local forecast
              before planning irrigation or applying crop care products.
            </p>
          </>
        ) : modal === "app" ? (
          <>
            <Sprout className="modal-icon" />
            <h2 id="modal-title">AgriStore, wherever you farm</h2>
            <p>
              Shop farm inputs and explore crop care from your phone. The mobile
              app is coming soon; you can use this responsive website in the
              meantime.
            </p>
            <button className="orange-button" onClick={() => setModal(null)}>
              Continue Shopping
            </button>
          </>
        ) : modal === "review" ? (
          <>
            <Star className="modal-icon" />
            <h2 id="modal-title">Share your experience</h2>
            <form
              className="modal-form"
              onSubmit={(e) => {
                e.preventDefault();
                setModal(null);
                setToast("Your demo review has been saved. Thank you!");
              }}
            >
              <label>
                Rating
                <select name="rating">
                  <option>5 — Excellent</option>
                  <option>4 — Good</option>
                  <option>3 — Average</option>
                  <option>2 — Below average</option>
                  <option>1 — Poor</option>
                </select>
              </label>
              <label>
                Your review
                <textarea
                  required
                  rows={4}
                  placeholder="How did this product work for your crop?"
                  autoFocus
                />
              </label>
              <button className="orange-button">Submit Demo Review</button>
            </form>
          </>
        ) : null}
      </div>
    </div>
  );
}
function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}
export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <ScrollToTop />
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<CatalogPage />} />
          <Route path="/category/:slug" element={<CatalogPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/pest-control" element={<PestPage />} />
          <Route path="/crop-kit" element={<CropKitPage />} />
          <Route path="/crops" element={<CropsPage />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/information/:page" element={<InfoPage />} />
          <Route path="*" element={<InfoPage />} />
        </Routes>
        <Footer />
      </StoreProvider>
    </BrowserRouter>
  );
}
