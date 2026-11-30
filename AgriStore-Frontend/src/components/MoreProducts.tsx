import { ResilientImage } from "./ResilientImage";
import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { asset, products } from "../data/catalogue";
import { productCollections } from "../data/product-collections";
import type { Product } from "../types";
import { ProductCard } from "./ui";
import { useLanguage } from "../context/Language";

const promotions = [
  { title: "Seasonal Offers", image: "carousel-promo-seasonal", to: "/offers" },
  {
    title: "Explore Crop Kits",
    image: "carousel-promo-kits",
    to: "/crop-kits",
  },
  { title: "Shop by Brand", image: "carousel-promo-brands", to: "/brands" },
];

const shoppingBenefits = [
  ["brand", "Trusted Brands", "Agricultural supplies"],
  ["authenticity", "Genuine Products", "Original branded products"],
  ["delivery", "Pan-India Delivery"],
];

export function ProductRow({
  id,
  title,
  to,
  items,
}: {
  id: string;
  title: string;
  to: string;
  items: Product[];
}) {
  const { t } = useLanguage();
  return (
    <section
      className={`more-products-group more-products-${id}`}
      aria-labelledby={`products-${id}`}
    >
      <div className="section-heading">
        <h2 id={`products-${id}`}>{t(title)}</h2>
        <Link to={to} aria-label={`${t("View all")} ${t(title)} ${t("products")}`}>
          {t("View All")}
        </Link>
      </div>
      <div className="more-products-row">
        {items.slice(0, 5).map((product) => (
          <ProductCard key={product.id} product={product} compact selectPack />
        ))}
      </div>
    </section>
  );
}

export function ProductCollectionRows({
  currentProductId,
  includeSeeds = false,
  beforeTrending,
  afterTrending,
}: {
  currentProductId?: string;
  includeSeeds?: boolean;
  beforeTrending?: ReactNode;
  afterTrending?: ReactNode;
}) {
  const { t } = useLanguage();
  const bestSelling = productCollections["best-selling"];
  const trending = productCollections.trending;

  return (
    <>
      <ProductRow
        id="best-selling"
        title={bestSelling.title}
        to="/shop?collection=best-selling#shop-results"
        items={bestSelling.products.filter(
          (product) => product.id !== currentProductId,
        )}
      />
      {beforeTrending}
      <ProductRow
        id="trending"
        title={trending.title}
        to="/shop?collection=trending#shop-results"
        items={trending.products.filter(
          (product) => product.id !== currentProductId,
        )}
      />
      {afterTrending}
      {includeSeeds && (
        <ProductRow
          id="seeds"
          title={t("Seeds")}
          to="/shop?category=Seeds#shop-results"
          items={products.filter(
            (product) =>
              product.category === "Seeds" &&
              !product.demo &&
              (product.stock == null || product.stock > 0),
          )}
        />
      )}
    </>
  );
}

export function MoreProductsGrid({
  currentProductId,
}: {
  currentProductId?: string;
}) {
  const { t } = useLanguage();
  const moreProducts = products.filter(
    (product) =>
      product.id !== currentProductId &&
      !product.demo &&
      (product.stock == null || product.stock > 0),
  );

  return (
    <section className="more-products-group" aria-labelledby="products-more">
      <div className="section-heading">
        <h2 id="products-more">{t("More Products")}</h2>
        <Link to="/shop">{t("View All")}</Link>
      </div>
      <div className="more-products-grid">
        {promotions.map(({ title, image, to }, index) => {
          const items = moreProducts.slice(index * 4, (index + 1) * 4);
          if (!items.length) return null;
          return (
            <div className="more-products-row more-products-list" key={to}>
              {items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  compact
                  selectPack
                />
              ))}
              <Link className="more-products-promo" to={to}>
                <ResilientImage src={asset(image)} alt="" loading="lazy" />
                <strong>{t(title)}</strong>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function MoreProducts({
  currentProductId,
  afterTrending,
}: {
  currentProductId: string;
  afterTrending?: ReactNode;
}) {
  const { t } = useLanguage();
  return (
    <section
      className="more-products"
      id="more-products-heading"
      aria-label={t("More Products")}
    >
      <ProductCollectionRows
        currentProductId={currentProductId}
        beforeTrending={
          <ul
            className="shopping-benefits-banner"
            aria-label={t("Shopping benefits")}
          >
            {shoppingBenefits.map(([image, title, description]) => (
              <li key={image}>
                <ResilientImage
                  src={asset(`shopping-benefit-${image}`)}
                  alt=""
                  loading="lazy"
                />
                <div>
                  <strong>{t(title)}</strong>
                  {description && <span>{t(description)}</span>}
                </div>
              </li>
            ))}
          </ul>
        }
      />
      {afterTrending}
      <MoreProductsGrid currentProductId={currentProductId} />
    </section>
  );
}
