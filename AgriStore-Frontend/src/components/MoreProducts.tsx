import { ResilientImage } from "./ResilientImage";
import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { asset, products } from "../data/catalogue";
import { useCatalogue } from "../context/Catalogue";
import { collectionProducts, productCollections } from "../data/product-collections";
import type { Product } from "../types";
import { ProductCard } from "./ui";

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
  return (
    <section
      className={`more-products-group more-products-${id}`}
      aria-labelledby={`products-${id}`}
    >
      <div className="section-heading">
        <h2 id={`products-${id}`}>{title}</h2>
        <Link to={to} aria-label={`View all ${title} products`}>
          View All
        </Link>
      </div>
      <div className="more-products-row">
        {items.length === 0 && <p>No products available in this collection yet.</p>}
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
  const { products: liveProducts, byId } = useCatalogue();

  return (
    <>
      <ProductRow
        id="best-selling"
        title={productCollections["best-selling"]}
        to="/shop?collection=best-selling#shop-results"
        items={collectionProducts("best-selling", liveProducts, byId).filter(
          (product) => product.id !== currentProductId,
        )}
      />
      {beforeTrending}
      <ProductRow
        id="trending"
        title={productCollections["trending"]}
        to="/shop?collection=trending#shop-results"
        items={collectionProducts("trending", liveProducts, byId).filter(
          (product) => product.id !== currentProductId,
        )}
      />
      {afterTrending}
      {includeSeeds && (
        <ProductRow
          id="seeds"
          title="Seeds"
          to="/shop?category=Seeds#shop-results"
          items={liveProducts.filter(
            (product) =>
              product.category === "Seeds" &&
              !product.demo &&
              product.stock > 0,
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
  const moreProducts = products.filter(
    (product) =>
      product.id !== currentProductId && !product.demo && product.stock > 0,
  );

  return (
    <section className="more-products-group" aria-labelledby="products-more">
      <div className="section-heading">
        <h2 id="products-more">More Products</h2>
        <Link to="/shop">View All</Link>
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
                <strong>{title}</strong>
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
  afterTrending: ReactNode;
}) {
  return (
    <section
      className="more-products"
      id="more-products-heading"
      aria-label="More Products"
    >
      <ProductCollectionRows
        currentProductId={currentProductId}
        beforeTrending={
          <ul
            className="shopping-benefits-banner"
            aria-label="Shopping benefits"
          >
            {shoppingBenefits.map(([image, title, description]) => (
              <li key={image}>
                <ResilientImage
                  src={asset(`shopping-benefit-${image}`)}
                  alt=""
                  loading="lazy"
                />
                <div>
                  <strong>{title}</strong>
                  {description && <span>{description}</span>}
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
