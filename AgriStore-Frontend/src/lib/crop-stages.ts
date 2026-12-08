import type { CropStage } from "../commerce/types/catalog";
import { asset, stages } from "../data/catalogue";
import { cropTimelines } from "../data/crop-timelines";
import { cropKey } from "./placement";

export const defaultStages = stages.map((name) => ({
  id: name,
  name,
  catalogueStage: name,
  image: "crop-guide-" + name.toLowerCase(),
  endDay: undefined,
}));

export function referenceTimeline(crop: string) {
  const key = Object.keys(cropTimelines).find(
    (name) => cropKey(name) === cropKey(crop),
  );
  return key ? cropTimelines[key] : undefined;
}

export function editableStages(crop: {
  slug: string;
  name: string;
  stages?: CropStage[] | null;
}) {
  if (crop.stages != null) return crop.stages;
  const reference =
    referenceTimeline(crop.slug) ?? referenceTimeline(crop.name) ?? [];
  return reference.map((stage, i) => ({
    id: stage.id,
    name: stage.name,
    imageUrl: asset(stage.image),
    days: stage.endDay - (reference[i - 1]?.endDay ?? 0),
  }));
}

export function kitStagesFor(crop: Parameters<typeof editableStages>[0]) {
  const stages = editableStages(crop);
  return crop.stages == null && stages.length === 0 ? defaultStages : stages;
}

// The crop timeline and field guide use different names for some stages.
export const fieldGuideStages: Partial<
  Record<string, Partial<Record<string, string[]>>>
> = {
  Rice: {
    "germination-seedling": ["vegetative"],
    "early-vegetative-growth": ["vegetative"],
    tillering: ["tillering"],
    "panicle-initiation": ["panicle-initiation"],
    "booting-heading": ["panicle-initiation"],
    flowering: ["flowering"],
    "grain-filling-harvest": ["grain-filling", "harvest"],
  },
  Cotton: {
    "germination-emergence": ["sowing", "seedling"],
    "seedling-vegetative-growth": ["seedling"],
    squaring: ["squaring"],
    flowering: ["flowering"],
    "boll-formation": ["boll-development"],
    "boll-maturation": ["picking"],
    "cotton-picking": ["picking"],
  },
  Maize: {
    Vegetative: ["vegetative"],
    Flowering: ["tasseling"],
    Fruiting: ["grain-filling"],
    Maturity: ["harvest"],
  },
  Chilli: {
    Germination: ["seedling"],
    Vegetative: ["seedling"],
    Flowering: ["flowering"],
    Fruiting: ["fruiting"],
    Harvest: ["harvest"],
  },
};

export function withDayRanges(stages: CropStage[]) {
  let endDay = 0;
  return stages.map((stage) => {
    const startDay = endDay + 1;
    endDay += stage.days;
    return { ...stage, startDay, endDay };
  });
}

export function matchingGuideStages(
  crop: string,
  stage: { id: string; name: string },
  guides: { id: string; name: string[] }[],
) {
  const key = Object.keys(fieldGuideStages).find(
    (name) => cropKey(name) === cropKey(crop),
  );
  const mapped = key ? fieldGuideStages[key]?.[stage.id] : undefined;
  if (mapped) return mapped;
  const normalize = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const match = guides.find(
    (guide) =>
      guide.id === stage.id ||
      normalize(guide.name[0]) === normalize(stage.name),
  );
  return match ? [match.id] : [];
}
