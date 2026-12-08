import { useLocation } from "react-router-dom";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { products as storefrontProducts } from "../data/catalogue";
import type { Product } from "../types";
import { farmingInputs } from "../data/farming-inputs";
import { api, resolveMediaUrl } from "../commerce/services/api";
import { storefrontCategory } from "../lib/placement";
import type {
  Crop,
  Pest,
  Product as ApiProduct,
} from "../commerce/types/catalog";

type Category = { id: string; name: string };
const Catalogue = createContext({
  products: storefrontProducts,
  byId: new Map<string, ApiProduct>(),
  crops: [] as Crop[],
  pests: [] as Pest[],
  careReady: false,
  ready: false,
});

export function CatalogueProvider({ children }: { children: ReactNode }) {
  const [catalogue, setCatalogue] = useState(() => ({
    products: storefrontProducts,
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
          category: storefrontCategory(row, names),
          farmingInput: row.mainSection === "organic"
            ? farmingInputs.find(({ id }) => id === row.subCategory?.replace("fertilizer", "fertiliser"))?.id
            : original?.farmingInput,
          crop: (row.cropTags ?? []).map((tag) => cropNames.get(tag) ?? tag),
          price,
          mrp: first?.mrp ?? price,
          pack: first?.pack ?? original?.pack ?? "Standard",
          packOptions: packOptions.length ? packOptions : undefined,
          stock: row.availableStock,
          image: images[0] ?? "",
          images,
          rating: 0,
          reviews: 0,
          badge: "",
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
          byId,
          crops,
          pests,
          ready: true,
          careReady: cropRecords !== null && pestRecords !== null,
        });
    }
    let refreshing = false;
    const refresh = () => {
      if (refreshing || controller.signal.aborted) return;
      refreshing = true;
      void load().catch(() => {}).finally(() => {
        refreshing = false;
      });
    };
    refresh();
    window.addEventListener("focus", refresh);
    const interval = window.setInterval(() => {
      if (!isAdmin && document.visibilityState === "visible") refresh();
    }, 30_000);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
      window.clearInterval(interval);
    };
  }, [isAdmin]);
  return <Catalogue.Provider value={catalogue}>{children}</Catalogue.Provider>;
}

export function useCatalogue() {
  return useContext(Catalogue);
}
