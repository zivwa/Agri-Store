import type { Crop, Pest, Product } from "../commerce/types/catalog";

export const sections: Record<string, { title: string; categoryId?: string }> =
  {
    pest: { title: "Pest Control", categoryId: "pest-control" },
    kits: { title: "Complete Crop Kit", categoryId: "crop-kits" },
    store: { title: "Store", categoryId: "products" },
    seeds: { title: "Seeds", categoryId: "seeds" },
    insecticides: { title: "Insecticides", categoryId: "insecticides" },
    fungicides: { title: "Fungicides", categoryId: "fungicides" },
    herbicides: { title: "Herbicides", categoryId: "herbicides" },
    "growth-promoters": {
      title: "Growth Promoters",
      categoryId: "growth-promoters",
    },
    nutrients: { title: "Nutrients", categoryId: "nutrients" },
    "npk-micronutrients": {
      title: "NPK & Micronutrients",
      categoryId: "npk",
    },
    organic: {
      title: "Organic and Natural Farming",
      categoryId: "organic-natural",
    },
  };
export const subcategories = [
  "Seeds",
  "Insecticides",
  "Fungicides",
  "Herbicides",
  "Growth Promoters",
  "Nutrients",
  "N.P.K",
].map((name, i) => ({
  name,
  id: [
    "seeds",
    "insecticides",
    "fungicides",
    "herbicides",
    "growth-promoters",
    "nutrients",
    "npk",
  ][i],
}));
const organicTypes = [
  { name: "Organic Manure", id: "organic-manure" },
  { name: "Nano Fertilizer", id: "nano-fertilizer" },
  { name: "Bio-Fertilizer", id: "bio-fertilizer" },
  { name: "Natural Decoction", id: "natural-decoction" },
];
const nutrientTypes = [
  "Boron",
  "Magnesium",
  "Zinc",
  "Calcium",
  "Iron",
  "Sulphur",
].map((name) => ({ name, id: name.toLowerCase() }));

export type Placement = {
  section: string;
  type: string;
  crop: string;
  pest: string;
};
export const emptyPlacement: Placement = {
  section: "store",
  type: "",
  crop: "",
  pest: "",
};

export function typesFor(section: string) {
  if (section === "categories") return subcategories;
  if (section === "organic") return organicTypes;
  if (section === "nutrients") return nutrientTypes;
  return [];
}

export const usesCrop = (section: string) =>
  section === "pest" || section === "kits";

export function cropKey(value: string) {
  const key = value.trim().toLowerCase();
  if (
    ["paddy", "rice", "rice (paddy)", "paddy / rice", "paddy-rice"].includes(
      key,
    )
  )
    return "rice";
  if (["chilly", "chilli", "chili"].includes(key)) return "chilly";
  return key;
}

export function pestsFor(crop: string, pests: Pest[]) {
  return crop
    ? pests.filter((pest) =>
        pest.cropIds.some((id) => cropKey(id) === cropKey(crop)),
      )
    : [];
}

export function placementOf(product: Product): Placement {
  const section =
    (sections[product.mainSection ?? ""] ? product.mainSection : "") ||
    Object.entries(sections).find(
      ([, value]) =>
        value.categoryId &&
        value.categoryId !== "products" &&
        product.categoryIds.includes(value.categoryId),
    )?.[0] ||
    "store";
  return {
    section,
    type:
      product.subCategory ||
      (section === "categories"
        ? product.categoryIds.find((id) =>
            subcategories.some((c) => c.id === id),
          )
        : "") ||
      "",
    crop: usesCrop(section) ? cropKey(product.cropTags?.[0] ?? "") : "",
    pest: section === "pest" ? (product.pestIds?.[0] ?? "") : "",
  };
}

export function matchesPlacement(product: Product, filter: Placement) {
  const placement = placementOf(product);
  return (
    (!filter.section || placement.section === filter.section) &&
    (!filter.type || placement.type === filter.type) &&
    (!filter.crop ||
      Boolean(
        product.cropTags?.some(
          (crop) => cropKey(crop) === cropKey(filter.crop),
        ),
      )) &&
    (!filter.pest || Boolean(product.pestIds?.includes(filter.pest)))
  );
}

export function completePlacement(value: Placement, pests: Pest[]) {
  return (
    (!typesFor(value.section).length ||
      typesFor(value.section).some((type) => type.id === value.type)) &&
    (!usesCrop(value.section) || !!value.crop) &&
    (value.section !== "pest" ||
      pestsFor(value.crop, pests).some((pest) => pest.slug === value.pest))
  );
}

export function cropOptions(crops: Crop[], selected: string) {
  return selected && !crops.some((crop) => crop.slug === selected)
    ? [
        ...crops,
        {
          id: selected,
          slug: selected,
          name: selected,
          imageUrl: "",
          description: "",
        },
      ]
    : crops;
}
