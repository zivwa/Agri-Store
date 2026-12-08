import type { Product } from "../types";
export function matchesCategory(product: Product, category: string) {
  return (
    category === "All Products" ||
    product.category === category ||
    (["Fertilizers", "Crop Nutrition"].includes(category) && ["Crop Nutrition", "Nutrients", "N.P.K"].includes(product.category)) ||
    (category === "Crop Protection" &&
      ["Pest Management", "Disease Control", "Insecticides", "Herbicides", "Fungicides"].includes(product.category)) ||
    (category === "Pest Management" && ["Insecticides", "Herbicides"].includes(product.category)) ||
    (category === "Disease Control" && product.category === "Fungicides")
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
