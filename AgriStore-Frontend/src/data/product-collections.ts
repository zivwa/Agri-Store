import type { Product as CatalogProduct } from "../commerce/types/catalog";
import type { Product } from "../types";

export const productCollections = {
  "best-selling": "Best Selling",
  trending: "Trending",
} as const;

export function collectionProducts(
  collection: keyof typeof productCollections,
  products: Product[],
  byId: ReadonlyMap<string, CatalogProduct>,
) {
  return products.filter((product) => {
    const saved = byId.get(product.id);
    return saved?.active && saved.offerSections?.includes(collection) && product.stock > 0;
  });
}
