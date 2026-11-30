import type { Product } from "../types";
export function matchesCategoryId(
  product: { categoryIds?: string[] } | undefined,
  categoryId: string,
) {
  return Boolean(categoryId && product?.categoryIds?.includes(categoryId));
}
export function matchesCategory(product: Product, category: string) {
  const productCategories = [product.category, ...(product.categories ?? [])];
  return (
    category === "All Products" ||
    productCategories.includes(category) ||
    (category === "Fertilizers" &&
      productCategories.includes("Crop Nutrition")) ||
    (category === "Crop Protection" &&
      productCategories.some((value) =>
        ["Pest Management", "Disease Control"].includes(value),
      ))
  );
}
export function matchesCrop(product: Product, crop: string) {
  const normalized = crop === "Rice" ? "Paddy" : crop;
  return (
    !crop || product.crop.includes(normalized) || product.crop.includes(crop)
  );
}
export function matchesStage(product: Product, stage: string) {
  if (!stage) return true;
  if (product.stages) return product.stages.includes(stage);
  if (stage === "Harvest") return false;
  if (stage === "Land Preparation") {
    return ["Crop Nutrition", "Crop Kits"].includes(product.category);
  }
  if (stage === "Pest & Disease Management") {
    return matchesCategory(product, "Crop Protection");
  }
  return stage === "Sowing" || stage === "Germination"
    ? ["Seeds", "Crop Nutrition", "Crop Kits"].includes(product.category)
    : stage === "Vegetative"
      ? ["Crop Nutrition", "Growth Promoters", "Crop Kits"].includes(
          product.category,
        )
      : stage === "Flowering" || stage === "Fruiting" || stage === "Maturity"
        ? [
            "Crop Nutrition",
            "Growth Promoters",
            "Pest Management",
            "Disease Control",
            "Crop Kits",
          ].includes(product.category)
        : true;
}
