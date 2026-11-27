import { products, asset } from "./src/data/catalogue.ts";
import { writeFileSync } from "node:fs";

const slug = (label) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const rows = products.filter((product) => !product.demo);
const categories = [...new Set(rows.map((product) => product.category))].map(
  (name, sortOrder) => ({
    id: slug(name),
    slug: slug(name),
    name,
    active: true,
    sortOrder,
    description: "",
  }),
);
const section = (product) => {
  if (product.category === "Seeds") return "store-seeds";
  if (product.category === "Crop Kits") return "kits";
  if (product.organic) return "organic";
  return "store";
};
const catalogue = rows.map((product) => ({
  id: product.id,
  sku: product.id,
  slug: product.id,
  name: product.name,
  description: product.subtitle,
  brand: product.brand,
  pricePaise: Math.round(product.price * 100),
  availableStock: product.stock,
  currency: "INR",
  active: true,
  categoryIds: [slug(product.category)],
  cropTags: product.crop,
  imageUrls: [asset(product.image)],
  classification: product.organic ? "Organic" : "",
  mainSection: section(product),
  variants: (product.packOptions ?? [product])
    .filter((pack) => !pack.sample)
    .map((pack, index) => ({
      sku: product.id + "-" + (index + 1),
      packSize: pack.pack,
      mrpPaise: Math.round(Math.max(pack.mrp ?? pack.price, pack.price) * 100),
      pricePaise: Math.round(pack.price * 100),
      stock: product.stock,
    })),
}));
writeFileSync(
  new URL(
    "../agristore-backend/src/main/resources/storefront-catalogue.json",
    import.meta.url,
  ),
  JSON.stringify({ categories, products: catalogue }, null, 2) + "\n",
);
