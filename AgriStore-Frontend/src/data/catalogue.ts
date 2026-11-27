import type { Product } from "../types";
export const asset = (name: string) =>
  !name || /^(?:\/|https?:|data:|blob:)/i.test(name) ? name : "/assets/" + name + ".webp";
export const products: Product[] = [];
export const crops = [
  { name: "Paddy", image: "paddy" },
  { name: "Maize", image: "maize" },
  { name: "Cotton", image: "cotton" },
  { name: "Chilli", image: "chilli" },
  { name: "Tomato", image: "tomato" },
  { name: "Groundnut", image: "groundnut" },
  { name: "Sugarcane", image: "sugarcane" },
];
export const categories = [
  "Seeds",
  "Fertilizers",
  "Crop Nutrition",
  "Pest Management",
  "Disease Control",
  "Growth Promoters",
  "Irrigation",
  "Farm Tools",
  "Crop Kits",
];
export const stages = [
  "Sowing",
  "Germination",
  "Vegetative",
  "Flowering",
  "Fruiting",
  "Maturity",
  "Harvest",
];
export const stageArtwork: Record<string, string> = {
  Sowing: "stage-1",
  Germination: "stage-2",
  Vegetative: "growth-2",
  Flowering: "stage-3",
  Fruiting: "growth-4",
  Maturity: "crop-paddy",
  Harvest: "stage-5",
};
export const kitStageArtwork: Record<string, string> = {
  Sowing: "growth-stage-sowing",
  Germination: "growth-stage-germination",
  Vegetative: "growth-stage-vegetative",
  Flowering: "growth-stage-flowering",
  Fruiting: "kit-stage-fruiting",
  Maturity: "kit-stage-maturity",
  Harvest: "growth-stage-harvest",
};
export const money = (n: number) => "₹ " + n.toLocaleString("en-IN");
