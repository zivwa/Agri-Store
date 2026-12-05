import { asset } from "../../data/catalogue";
import { resolveMediaUrl } from "./api";

export const cropClips = [
  ["cotton", "Cotton field"],
  ["groundnut", "Groundnut plants"],
  ["chilli", "Chilli plants"],
  ["flower", "Flower close-up"],
] as const;

export type DealSlide = { imageUrl: string; posterUrl: string };
export type DealSlides = Record<string, DealSlide>;

export function dealSlideSources(slides: DealSlides | null, index: number) {
  const saved = slides?.[index + 1];
  const defaultAsset = "home-clip-" + cropClips[index][0];
  return {
    image: saved ? resolveMediaUrl(saved.imageUrl) : asset(defaultAsset),
    poster: saved ? resolveMediaUrl(saved.posterUrl) : asset(defaultAsset + "-poster"),
  };
}

export const featureData = [
  [
    "deals",
    "Deals of the Day",
    "Big savings on top farm inputs.",
    "Shop Now",
    "/offers",
    "Farmer favourites",
    "deals-promo-hd",
  ],
  [
    "seasonal",
    "Seasonal Offers",
    "Special prices for the current crop season.",
    "Explore Offers",
    "/offers?season=current",
    "Grow with the season",
    "seasonal-promo-hd",
  ],
  [
    "kits",
    "Crop Kits",
    "Complete, value-packed crop solutions.",
    "Shop Crop Kits",
    "/crop-kits",
    "From sowing to harvest",
    "kits-promo-hd",
  ],
  [
    "brands",
    "Top Brands",
    "Trusted agricultural inputs in one place.",
    "Explore Brands",
    "/brands",
    "Grower-trusted names",
    "brands-promo-hd",
  ],
];
