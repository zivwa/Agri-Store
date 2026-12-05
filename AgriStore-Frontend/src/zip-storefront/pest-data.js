import { asset } from "./data";

const photo = (id) => `/storefront-assets/pests/${id}.jpg`;
export const growthStages = [
  "All stages",
  "Seedling",
  "Vegetative",
  "Flowering",
  "Fruiting",
];

// Observation guides, not treatment recommendations. Product suitability must be
// checked against the crop/pest combination on the manufacturer's current label.
export const pestGuides = {
  aphids: {
    name: "Aphids",
    image: photo("aphids"),
    part: "Tender shoots & leaves",
    symptoms:
      "Look for small insects clustered on new growth, curled leaves and sticky honeydew.",
    check:
      "Turn over young leaves and compare several plants across the field.",
    stages: ["Seedling", "Vegetative", "Flowering"],
    products: ["imidacloprid", "pest-kit", "sprayer"],
  },
  thrips: {
    name: "Thrips",
    image: photo("thrips"),
    part: "Young leaves & growing tips",
    symptoms:
      "Watch for curled young leaves and silvery feeding marks. The insects are very small and slender.",
    check:
      "Inspect new growth closely and compare the leaf damage with nearby healthy plants.",
    stages: ["Seedling", "Vegetative", "Flowering"],
    products: ["pest-kit", "sprayer"],
  },
  mealybugs: {
    name: "Mealybugs",
    image: photo("mealybugs"),
    part: "Shoots, stems & leaf joints",
    symptoms:
      "White, waxy clusters may collect on shoots and stems, with sticky deposits on the plant.",
    check:
      "Check stem joints and the undersides of leaves for cotton-like insect colonies.",
    stages: ["Vegetative", "Flowering", "Fruiting"],
    products: ["pest-kit", "sprayer"],
  },
  "pink-bollworm": {
    name: "Pink bollworm",
    image: photo("pink-bollworm"),
    part: "Flowers & cotton bolls",
    symptoms:
      "Look for flowers that fail to open normally and feeding damage inside cotton bolls.",
    check:
      "Inspect affected flowers and bolls; ask an expert to confirm the larva before choosing a product.",
    stages: ["Flowering", "Fruiting"],
    products: ["pest-kit", "sprayer"],
  },
  whitefly: {
    name: "Whitefly",
    image: photo("whitefly"),
    part: "Undersides of leaves",
    symptoms:
      "Tiny white adults and immature insects may appear beneath leaves, along with yellowing or sticky deposits.",
    check:
      "Gently turn over leaves and look for adults moving away from the leaf surface.",
    stages: ["Vegetative", "Flowering", "Fruiting"],
    products: ["imidacloprid", "pest-kit", "sprayer"],
  },
  "stem-borer": {
    name: "Yellow stem borer",
    image: photo("stem-borer"),
    part: "Rice stems & tillers",
    symptoms:
      "A dried central shoot or an empty, whitish panicle can be a sign of stem damage.",
    check: "Inspect damaged tillers and stems for feeding holes or larvae.",
    stages: ["Vegetative", "Flowering", "Fruiting"],
    products: ["pest-kit", "sprayer"],
  },
  "leaf-folder": {
    name: "Leaf folder",
    image: photo("leaf-folder"),
    part: "Rice leaves",
    symptoms:
      "Leaves may be folded lengthways, with pale scraped areas from feeding inside the fold.",
    check:
      "Unfold a damaged leaf carefully and look for a small caterpillar inside.",
    stages: ["Vegetative", "Flowering"],
    products: ["pest-kit", "sprayer"],
  },
  planthopper: {
    name: "Brown planthopper",
    image: photo("planthopper"),
    part: "Lower stems & plant base",
    symptoms:
      "Watch for insects near the plant base and patches of yellowing or drying rice.",
    check:
      "Part the tillers near the soil surface and check several plant bases.",
    stages: ["Vegetative", "Flowering", "Fruiting"],
    products: ["pest-kit", "sprayer"],
  },
  "wheat-aphid": {
    name: "Aphids",
    image: photo("wheat-aphid"),
    part: "Leaves, shoots & ears",
    symptoms:
      "Look closely for groups of small sap-feeding insects on the crop.",
    check:
      "Compare affected and healthy plants, and photograph the insects for identification.",
    stages: ["Seedling", "Vegetative", "Flowering", "Fruiting"],
    products: ["pest-kit", "sprayer"],
  },
  "maize-aphid": {
    name: "Corn leaf aphids",
    image: photo("maize-aphid"),
    part: "Leaves & tassels",
    symptoms:
      "Small insects may gather in colonies, leaving sticky deposits on the plant.",
    check: "Examine young leaves and tassels for clusters of insects.",
    stages: ["Vegetative", "Flowering"],
    products: ["pest-kit", "sprayer"],
  },
  "maize-borer": {
    name: "Spotted stem borer",
    image: photo("maize-borer"),
    part: "Whorl leaves & stems",
    symptoms:
      "Rows of holes in unfolding leaves or a dried central shoot can indicate stem feeding.",
    check: "Check the whorl and damaged stems for holes and larvae.",
    stages: ["Seedling", "Vegetative"],
    products: ["pest-kit", "sprayer"],
  },
  "rice-blast": {
    name: "Rice blast",
    image: photo("rice-blast"),
    part: "Leaves & panicle neck",
    symptoms:
      "Look for spindle-shaped leaf spots with darker borders and pale centres.",
    check:
      "Compare fresh spots on several leaves and share clear photographs with an expert.",
    stages: ["Seedling", "Vegetative", "Flowering", "Fruiting"],
    products: ["sprayer"],
    source:
      "https://www.agritech.tnau.ac.in/crop_protection/rice_diseases/rice_1.html",
    disease: true,
  },
};

export const pestCrops = [
  {
    name: "Paddy",
    label: "Paddy / Rice",
    image: asset("paddy-crop"),
    pests: ["stem-borer", "leaf-folder", "planthopper"],
    diseases: ["rice-blast"],
    source: "https://agritech.tnau.ac.in/expert_system/paddy/faqs.html",
  },
  {
    name: "Wheat",
    label: "Wheat",
    image: photo("wheat"),
    pests: ["wheat-aphid"],
    diseases: [],
    source:
      "https://agritech.tnau.ac.in/crop_protection/pdf/Pesticide%20list_crop%20wise.pdf",
  },
  {
    name: "Maize",
    label: "Maize",
    image: asset("maize-crop"),
    pests: ["maize-borer", "maize-aphid"],
    diseases: [],
    source:
      "https://agritech.tnau.ac.in/crop_protection/crop_prot_crop_insectpest%20_cereals_maizemain.html",
  },
  {
    name: "Cotton",
    label: "Cotton",
    image: asset("cotton-crop"),
    pests: ["aphids", "thrips", "mealybugs", "pink-bollworm", "whitefly"],
    diseases: [],
    source:
      "https://agritech.tnau.ac.in/crop_protection/crop_prot_crop_insectpest%20_cotton.html",
  },
  {
    name: "Chilli",
    label: "Chilli",
    image: asset("chilli-crop"),
    pests: ["thrips", "aphids", "whitefly"],
    diseases: [],
    source:
      "https://agritech.tnau.ac.in/crop_protection/crop_prot_crop_insect-veg_chillies_pest%26disease.html",
  },
  {
    name: "Tomato",
    label: "Tomato",
    image: asset("tomato-crop"),
    pests: ["whitefly", "aphids", "thrips"],
    diseases: [],
  },
  {
    name: "Groundnut",
    label: "Groundnut",
    image: asset("groundnut-crop"),
    pests: ["aphids", "thrips"],
    diseases: [],
  },
  {
    name: "Sugarcane",
    label: "Sugarcane",
    image: asset("sugarcane-crop"),
    pests: [],
    diseases: [],
  },
];

export function getPestSelection(params) {
  const crop =
    pestCrops.find(
      (c) => c.name.toLowerCase() === (params.get("crop") || "").toLowerCase(),
    ) || pestCrops[3];
  const stage = growthStages.includes(params.get("stage"))
    ? params.get("stage")
    : "All stages";
  const matches = (id) =>
    stage === "All stages" || pestGuides[id].stages.includes(stage);
  const pests = crop.pests.filter(matches);
  const diseases = crop.diseases.filter(matches);
  const available = [...pests, ...diseases];
  const issueId = available.includes(params.get("issue"))
    ? params.get("issue")
    : available[0];
  return { crop, stage, pests, diseases, issueId, issue: pestGuides[issueId] };
}
