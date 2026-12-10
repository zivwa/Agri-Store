export const farmingInputs = [
  {
    id: "organic-manure",
    label: "Organic Manure",
    description: "Explore organic matter for soil care.",
  },
  {
    id: "nano-fertiliser",
    label: "Nano Fertiliser",
    description: "Discover nano plant-nutrition options.",
  },
  {
    id: "bio-fertiliser",
    label: "Bio-Fertiliser",
    description: "Explore beneficial microbes for crop care.",
  },
  {
    id: "natural-decoction",
    label: "Natural Decoction",
    description: "Discover traditional, plant-based crop care.",
  },
] as const;

export type FarmingInputId = (typeof farmingInputs)[number]["id"];
