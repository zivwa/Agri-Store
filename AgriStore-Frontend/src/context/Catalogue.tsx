import { useLocation } from "react-router-dom";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  categories as fallbackCategories,
  products as storefrontProducts,
} from "../data/catalogue";
import type { Product } from "../types";
import { api, resolveMediaUrl } from "../commerce/services/api";
import type {
  Crop,
  Pest,
  Product as ApiProduct,
} from "../commerce/types/catalog";

type Category = { id: string; name: string; slug: string; sortOrder: number };
const Catalogue = createContext({
  products: storefrontProducts,
  categories: fallbackCategories.map((name, sortOrder) => ({
    id: name,
    name,
    slug: name,
    sortOrder,
  })),
  categoriesReady: false,
  byId: new Map<string, ApiProduct>(),
  crops: [] as Crop[],
  pests: [] as Pest[],
  careReady: false,
  ready: false,
});

export function CatalogueProvider({ children }: { children: ReactNode }) {
  const [catalogue, setCatalogue] = useState(() => ({
    products: storefrontProducts,
    categories: fallbackCategories.map((name, sortOrder) => ({
      id: name,
      name,
      slug: name,
      sortOrder,
    })),
    categoriesReady: false,
    byId: new Map<string, ApiProduct>(),
    crops: [] as Crop[],
    pests: [] as Pest[],
    careReady: false,
    ready: false,
  }));
  const { pathname } = useLocation();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const options = { signal: controller.signal };
      const [{ data: categories }, cropRecords, pestRecords] =
        await Promise.all([
          api.get<Category[]>("/categories", options),
          api
            .get<Crop[]>("/crops", options)
            .then((response) => response.data)
            .catch(() => null),
          api
            .get<Pest[]>("/pests", options)
            .then((response) => response.data)
            .catch(() => null),
        ]);
      const crops = cropRecords ?? [];
      const pests = pestRecords ?? [];
      if (!controller.signal.aborted)
        setCatalogue((previous) => ({
          ...previous,
          categories,
          categoriesReady: true,
          crops,
          pests,
          careReady: cropRecords !== null && pestRecords !== null,
        }));
      const cropNames = new Map(crops.map(({ slug, name }) => [slug, name]));
      const names = new Map(categories.map(({ id, name }) => [id, name]));
      const byId = new Map<string, ApiProduct>();
      let cursor: string | null = null;
      do {
        const {
          data,
        }: { data: { items: ApiProduct[]; nextCursor: string | null } } =
          await api.get("/products", {
            params: { limit: 50, cursor },
            signal: controller.signal,
          });
        for (const product of data.items) byId.set(product.id, product);
        cursor = data.nextCursor;
      } while (cursor !== null);
      const products: Product[] = [];
      function append(row: ApiProduct, original?: Product) {
        const images = (row.imageUrls ?? [])
          .map(resolveMediaUrl)
          .filter(Boolean);
        const category =
          row.mainSection === "pest"
            ? "Pest Management"
            : row.mainSection === "kits"
              ? "Crop Kits"
              : row.mainSection === "nutrients"
                ? "Crop Nutrition"
                : (names.get(row.categoryIds[0]) ?? "");
        const variants = row.variants ?? [];
        const packOptions = variants.map((variant) => ({
          pack: variant.packSize,
          price: variant.pricePaise / 100,
          mrp: variant.mrpPaise / 100,
          stock: variant.stock,
        }));
        const first = packOptions[0];
        const price = first?.price ?? row.pricePaise / 100;
        products.push({
          ...original,
          id: row.id,
          name: row.name,
          subtitle: row.description ?? "",
          brand: row.brand ?? "",
          category,
          categories: row.categoryIds.map((id) => names.get(id) ?? id),
          crop: (row.cropTags ?? []).map((tag) => cropNames.get(tag) ?? tag),
          price,
          mrp: first?.mrp ?? price,
          pack: first?.pack ?? original?.pack ?? "Standard",
          packOptions: packOptions.length ? packOptions : undefined,
          stock: row.availableStock,
          image: images[0] ?? "",
          images,
          rating: original?.rating ?? 0,
          reviews: original?.reviews ?? 0,
          badge: original?.badge ?? "",
          organic:
            row.classification === "Organic" || row.classification === "Bio",
        });
      }
      for (const original of storefrontProducts) {
        const row = byId.get(original.id);
        if (row) append(row, original);
        else if (original.demo) products.push(original);
      }
      for (const row of byId.values()) {
        if (!storefrontProducts.some(({ id }) => id === row.id)) append(row);
      }
      if (!controller.signal.aborted)
        setCatalogue({
          products,
          categories,
          categoriesReady: true,
          byId,
          crops,
          pests,
          ready: true,
          careReady: cropRecords !== null && pestRecords !== null,
        });
    }
    const refresh = () => void load().catch(() => {});
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("agristore:catalogue-updated", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("agristore:catalogue-updated", refresh);
    };
  }, [isAdmin]);
  return <Catalogue.Provider value={catalogue}>{children}</Catalogue.Provider>;
}

export function useCatalogue() {
  return useContext(Catalogue);
}
