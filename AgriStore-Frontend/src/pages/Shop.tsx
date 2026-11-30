import { PlacementFields } from "../components/PlacementFields";
import { matchesPlacement } from "../lib/placement";
import { ResilientImage } from "../components/ResilientImage";
import { useMemo, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  SlidersHorizontal,
  ChevronDown,
  ShieldCheck,
  Truck,
  Headphones,
  CreditCard,
  Grid2X2,
  List,
  Search,
} from "lucide-react";
import { categories, asset } from "../data/catalogue";
import { useCatalogue } from "../context/Catalogue";
import { farmingInputs } from "../data/farming-inputs";
import { brandLogos, seedBrands } from "../data/brands";
import { productCollections } from "../data/product-collections";
import { BenefitsBanner, Hero, ProductCard } from "../components/ui";
import { matchesCategory, matchesCrop, matchesStage } from "../lib/catalogue";
import { useLanguage } from "../context/Language";
export default function Shop({
  kits = false,
  offers = false,
}: {
  kits?: boolean;
  offers?: boolean;
}) {
  const { t, language } = useLanguage();
  const { products, byId, crops, pests } = useCatalogue();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [selectedCrops, setCrops] = useState<string[]>([]),
    [selectedCategories, setCategories] = useState<string[]>([]),
    [selectedPacks, setPacks] = useState<string[]>([]),
    [selectedPests, setPests] = useState<string[]>([]),
    [maxPrice, setMax] = useState(10000),
    [sort, setSort] = useState("relevance"),
    [filters, setFilters] = useState(false),
    [list, setList] = useState(false),
    [cropSearch, setCropSearch] = useState("");
  const section = params.get("section") ?? (kits ? "kits" : "");
  const type = params.get("type") ?? "";
  const placementCrop = params.get("placementCrop") ?? "";
  const pest = params.get("pest") ?? "";
  const organic = params.get("organic") === "1";
  const collectionKey = params.get("collection");
  const collection =
    collectionKey === "best-selling" || collectionKey === "trending"
      ? productCollections[collectionKey]
      : undefined;
  const farmingInput = farmingInputs.find(
    ({ id }) => id === params.get("farmingInput"),
  );
  const category = kits
    ? "Crop Kits"
    : params.get("category") || "All Products";
  const query = params.get("q") || "",
    brand = params.get("brand") || "",
    queryCrop = params.get("crop") || "",
    queryStage = params.get("stage") || "";
  const filterBrands =
    category === "Seeds"
      ? [{ id: "nuziveedu", name: "Nuziveedu" }, ...seedBrands]
      : category === "Crop Protection"
        ? [...brandLogos, { id: "agristore", name: "AgriStore" }]
        : ["Bayer", "Syngenta", "IFFCO", "AgriStore", "BioGrow"].map(
            (name) => ({
              id: name,
              name,
            }),
          );
  const filtered = useMemo(
    () =>
      (collection
        ? collection.products.flatMap((product) => {
            const live = products.find(({ id }) => id === product.id);
            return live ? [live] : [];
          })
        : products
      )
        .filter(
          (p) =>
            (!p.demo || organic || !!farmingInput) &&
            ((!section && !type && !placementCrop && !pest) ||
              (() => {
                const saved = byId.get(p.id);
                return (
                  !!saved &&
                  matchesPlacement(saved, {
                    section,
                    type,
                    crop: placementCrop,
                    pest,
                  })
                );
              })()) &&
            (!farmingInput || p.farmingInput === farmingInput.id) &&
            (section ? true : matchesCategory(p, category)) &&
            matchesCrop(p, queryCrop) &&
            matchesStage(p, queryStage) &&
            (!selectedCategories.length ||
              selectedCategories.some((c) => matchesCategory(p, c))) &&
            (!selectedCrops.length ||
              p.crop.some((c) => selectedCrops.includes(c))) &&
            (!selectedPacks.length ||
              (p.packOptions?.some((option) =>
                selectedPacks.includes(option.pack),
              ) ?? selectedPacks.includes(p.pack))) &&
            (!selectedPests.length ||
              selectedPests.some((pestName) => {
                const pestIds = byId.get(p.id)?.pestIds ?? [];
                const pest = pests.find(
                  ({ id, name }) => id === pestName || name === pestName,
                );
                return !!pest && pestIds.includes(pest.id);
              })) &&
            p.price <= maxPrice &&
            (!organic || p.organic) &&
            (!offers ||
              p.mrp > p.price ||
              !!byId.get(p.id)?.offerSections?.length) &&
            (!brand || p.brand.toLowerCase().includes(brand.toLowerCase())) &&
            (!query ||
              (
                p.name +
                " " +
                p.subtitle +
                " " +
                p.category +
                " " +
                p.brand +
                " " +
                p.crop.join(" ")
              )
                .toLowerCase()
                .includes(query.toLowerCase())),
        )
        .sort((a, b) =>
          sort === "low"
            ? a.price - b.price
            : sort === "high"
              ? b.price - a.price
              : sort === "rating"
                ? b.rating - a.rating
                : 0,
        ),
    [
      category,
      section,
      type,
      placementCrop,
      pest,
      query,
      brand,
      queryCrop,
      queryStage,
      selectedCrops,
      selectedCategories,
      selectedPacks,
      selectedPests,
      maxPrice,
      sort,
      organic,
      farmingInput,
      collection,
      products,
      byId,
      pests,
      offers,
    ],
  );
  const toggle = (s: string, values: string[], setter: (v: string[]) => void) =>
    setter(values.includes(s) ? values.filter((x) => x !== s) : [...values, s]);
  const cropCounts = useMemo(
    () =>
      Object.fromEntries(
        [
          "Paddy",
          "Maize",
          "Cotton",
          "Chilli",
          "Tomato",
          "Groundnut",
          "Sugarcane",
        ].map((crop) => [
          crop,
          products.filter((product) =>
            matchesCrop(product, crop),
          ).length,
        ]),
      ),
    [products],
  );
  const categoryCounts = useMemo(
    () =>
      Object.fromEntries(
        categories.map((categoryName) => [
          categoryName,
          products.filter((product) =>
            matchesCategory(product, categoryName),
          ).length,
        ]),
      ),
    [products],
  );
  function clear() {
    setCrops([]);
    setCategories([]);
    setPacks([]);
    setPests([]);
    setMax(10000);
    setParams({});
  }
  function selectFarmingInput(id: string) {
    const next = new URLSearchParams(params);
    if (id) next.set("farmingInput", id);
    else next.delete("farmingInput");
    navigate({ search: next.toString(), hash });
  }
  return (
    <>
      <Hero
        image="shop-hero"
        label={t("Shop Agricultural Products — Shop by Farming Goal")}
        to="/crop-solutions"
      />
      {kits && <BenefitsBanner />}
      <main className="shop-layout">
        <aside className={"filters " + (filters ? "open" : "")}>
          <div className="filter-title">
            <h2>{t("Refine Results")}</h2>
            <button onClick={clear}>{t("Clear All")}</button>
          </div>
          <details open={!!farmingInput}>
            <summary>
              {t("Farming Input")} <ChevronDown size={16} />
            </summary>
            <label>
              <input
                type="radio"
                name="farming-input"
                checked={!farmingInput}
                onChange={() => selectFarmingInput("")}
              />
              {t("All farming inputs")}
            </label>
            {farmingInputs.map(({ id, label }) => (
              <label key={id}>
                <input
                  type="radio"
                  name="farming-input"
                  checked={farmingInput?.id === id}
                  onChange={() => selectFarmingInput(id)}
                />
                {t(label)}
              </label>
            ))}
          </details>
          <details open>
            <summary>
              {t("Crop")} <ChevronDown size={16} />
            </summary>
            <div className="filter-search">
              <Search size={14} />
              <input
                aria-label={t("Search crops")}
                placeholder={t("Search crop...")}
                value={cropSearch}
                onChange={(e) => setCropSearch(e.target.value)}
              />
            </div>
            {[
              "Paddy",
              "Maize",
              "Cotton",
              "Chilli",
              "Tomato",
              "Groundnut",
              "Sugarcane",
            ]
              .filter((c) => c.toLowerCase().includes(cropSearch.toLowerCase()))
              .map((c) => (
                <label key={c}>
                  <input
                    type="checkbox"
                    checked={selectedCrops.includes(c)}
                    onChange={() => toggle(c, selectedCrops, setCrops)}
                  />
                  {t(c)}
                  <span>({cropCounts[c] ?? 0})</span>
                </label>
              ))}
          </details>
          <details open>
            <summary>
              {t("Category")} <ChevronDown size={16} />
            </summary>
            {categories
              .filter((c) => c !== "Irrigation" && c !== "Farm Tools")
              .map((c) => (
              <label key={c}>
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(c)}
                  onChange={() => toggle(c, selectedCategories, setCategories)}
                />
                {t(c)}
                <span>({categoryCounts[c] ?? 0})</span>
              </label>
            ))}
          </details>
          <details>
            <summary>
              {t("Pest / Disease")} <ChevronDown size={16} />
            </summary>
            {["Mites", "Stem Borer", "Leaf Spot", "Powdery Mildew"].map((c) => (
              <Link
                className="filter-link"
                to={
                  "/shop?q=" +
                  encodeURIComponent(
                    c === "Mites"
                      ? "Spider"
                      : c === "Leaf Spot"
                        ? "Fungicide"
                        : c,
                  )
                }
                key={c}
              >
                {t(c)}
              </Link>
            ))}
          </details>
          <details open={!!brand}>
            <summary>
              {t("Brand")} <ChevronDown size={16} />
            </summary>
            {filterBrands.map(({ id, name }) => (
              <label key={id}>
                <input
                  type="radio"
                  name="brand"
                  checked={brand.toLowerCase() === id.toLowerCase()}
                  onChange={() => {
                    const next = new URLSearchParams(params);
                    next.set("brand", id);
                    navigate({ search: next.toString(), hash });
                  }}
                />
                {name}
              </label>
            ))}
          </details>
          <details open>
            <summary>
              {t("Price Range")} <ChevronDown size={16} />
            </summary>
            <input
              className="price-range"
              type="range"
              aria-label={t("Maximum product price")}
              min="100"
              max="10000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMax(+e.target.value)}
            />
            <div className="range-values">
              <span>₹100</span>—<span>₹{maxPrice.toLocaleString("en-IN")}</span>
            </div>
          </details>
          <details>
            <summary>
              {t("Pack Size")} <ChevronDown size={16} />
            </summary>
            {["1 Kg", "250 ml", "500 ml", "1 Kit"].map((pack) => (
              <Link
                className="filter-link"
                key={pack}
                to={
                  "/shop?q=" +
                  encodeURIComponent(
                    pack === "1 Kit"
                      ? "Kit"
                      : pack === "500 ml"
                        ? "Confidor"
                        : pack === "250 ml"
                          ? "Amistar"
                          : "NPK",
                  )
                }
              >
                {pack}
              </Link>
            ))}
          </details>
          <label>
            <input
              type="checkbox"
              checked={organic}
              onChange={(e) => {
                const next = new URLSearchParams(params);
                if (e.target.checked) next.set("organic", "1");
                else next.delete("organic");
                setParams(next);
              }}
            />
            {t("Organic products only")}
          </label>
        </aside>
        <section className="shop-results" id="shop-results">
          <PlacementFields
            value={{ section, type, crop: placementCrop, pest }}
            crops={crops}
            pests={pests}
            filter
            fixedSection={kits}
            onChange={(selection) => {
              const next = new URLSearchParams(params);
              for (const [key, value] of Object.entries({
                section: selection.section,
                type: selection.type,
                placementCrop: selection.crop,
                pest: selection.pest,
              })) {
                if (value) next.set(key, value);
                else next.delete(key);
              }
              setParams(next);
            }}
          />

          <div className="category-tabs">
            {[
              "All Products",
              ...categories.filter(
                (c) =>
                  ![
                    "Disease Control",
                    "Growth Promoters",
                    "Irrigation",
                    "Farm Tools",
                  ].includes(c),
              ),
            ].map((c) => (
              <button
                key={c}
                className={category === c ? "active" : ""}
                onClick={() =>
                  kits
                    ? navigate(
                        c === "All Products"
                          ? "/shop"
                          : "/shop?category=" + encodeURIComponent(c),
                      )
                    : setParams(c === "All Products" ? {} : { category: c })
                }
              >
                {t(c === "Pest Management" ? "Pesticides" : c)}
                {c === "All Products" ? " (2,584)" : ""}
              </button>
            ))}
          </div>
          <div className="results-toolbar">
            <button
              className="mobile-filter button outline"
              onClick={() => setFilters(!filters)}
            >
              <SlidersHorizontal size={15} />
              {t("Filters")}
            </button>
            <span>
              {collection && (
                <>
                  <strong>{t(collection.title)}</strong>
                  {" · "}
                </>
              )}
              {farmingInput && (
                <>
                  <strong>{t(farmingInput.label)}</strong>
                  {" · "}
                </>
              )}
              {queryStage && (
                <>
                  <strong>{t(queryStage)}</strong>
                  {" · "}
                </>
              )}
              {offers ? t("Special offers") + " · " : ""}
              {query ? t("Search") + ": “" + query + "” · " : ""}
              {language === "hi"
                ? `${filtered.length ? 1 : 0}–${filtered.length} में से ${filtered.length} उत्पाद दिखाए जा रहे हैं`
                : `Showing ${filtered.length ? 1 : 0}–${filtered.length} of ${filtered.length} products`}
            </span>
            <select
              aria-label={t("Sort products")}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="relevance">{t("Sort by: Relevance")}</option>
              <option value="low">{t("Price: Low to High")}</option>
              <option value="high">{t("Price: High to Low")}</option>
              <option value="rating">{t("Top Rated")}</option>
            </select>
            <button
              className={!list ? "view-button active" : "view-button"}
              aria-label={t("Grid view")}
              onClick={() => setList(false)}
            >
              <Grid2X2 size={17} />
            </button>
            <button
              className={list ? "view-button active" : "view-button"}
              aria-label={t("List view")}
              onClick={() => setList(true)}
            >
              <List size={17} />
            </button>
          </div>
          {filtered.length ? (
            <div
              className={"product-grid shop-grid " + (list ? "list-view" : "")}
            >
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={40} />
              <h2>{t("No products match these filters")}</h2>
              <p>
                {t("Try another farming input, crop, brand, category or price range.")}
              </p>
              <button className="button green" onClick={clear}>
                {t("Clear filters")}
              </button>
            </div>
          )}
        </section>
        <aside className="shop-sidebar">
          <section className="why-buy">
            <h2>{t("Why Buy from AgriStore?")}</h2>
            {[
              [
                ShieldCheck,
                "100% Genuine & Verified",
                "Original products with manufacturer details",
              ],
              [
                Headphones,
                "Expert Guidance",
                "Crop & stage wise recommendations",
              ],
              [
                Truck,
                "Pan-India Delivery",
                "Safe & timely delivery to your farm",
              ],
              [CreditCard, "Secure Payments", "UPI, cards, net banking & more"],
            ].map(([Icon, title, desc]) => {
              const I = Icon as typeof ShieldCheck;
              return (
                <div key={title as string}>
                  <I />
                  <span>
                    <b>{t(title as string)}</b>
                    <small>{t(desc as string)}</small>
                  </span>
                </div>
              );
            })}
          </section>
          <section className="expert-help">
            <div>
              <h3>
                <Headphones size={23} />
                {t("Need Help Choosing?")}
              </h3>
              <p>{t("Talk to our Agri Expert")}</p>
              <a
                className="button green small"
                href="https://wa.me/918074790269"
                target="_blank"
                rel="noreferrer"
              >
                {t("Chat on WhatsApp")}
              </a>
            </div>
            <ResilientImage src={asset("expert")} alt={t("Agri expert")} />
          </section>
        </aside>
      </main>
    </>
  );
}
