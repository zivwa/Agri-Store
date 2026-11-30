import { products } from "./catalogue";

const inStock = products.filter(
  (product) =>
    !product.demo && (product.stock == null || product.stock > 0),
);
const trendingIds = [
  "spider-500-sc",
  "amistar-top",
  "humic-acid",
  "agriboost-kit",
  "mancozeb",
  "imidacloprid",
];

export const productCollections = {
  "best-selling": {
    title: "Best Selling",
    products: [...inStock].sort((a, b) => b.reviews - a.reviews),
  },
  trending: {
    title: "Trending",
    products: trendingIds.flatMap((id) =>
      inStock.filter((product) => product.id === id),
    ),
  },
};
