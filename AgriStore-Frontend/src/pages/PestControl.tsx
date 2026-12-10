import { matchingGuideStages, withDayRanges } from "../lib/crop-stages";
import { resolveMediaUrl } from "../commerce/services/api";
import { useCatalogue } from "../context/Catalogue";
import { PlacementFields } from "../components/PlacementFields";
import { cropKey, matchesPlacement, pestsFor } from "../lib/placement";
import { ResilientImage } from "../components/ResilientImage";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "../context/Language";
import { pestControlData } from "../data/pest-control";
import { asset } from "../data/catalogue";
import {
  MoreProductsGrid,
  ProductCollectionRows,
} from "../components/MoreProducts";
import { CropResourcePanels } from "../components/CropResourcePanels";
import { CropPhoto, ProductCard } from "../components/ui";
import { PestExplorer } from "../components/PestExplorer";

const featuredCrops = [
  "rice",
  "wheat",
  "maize",
  "cotton",
  "sugarcane",
  "groundnut",
  "chilli",
];
export default function PestControl() {
  const { language } = useLanguage();
  const { products, crops, pests, byId, careReady } = useCatalogue();
  const [params, setParams] = useSearchParams();
  const [expanded, setExpanded] = useState(false);
  const text = (en: string, hi: string) => (language === "hi" ? hi : en);
  const orderedCrops = [...crops].sort((a, b) => {
    const order = (slug: string) => {
      const index = featuredCrops.indexOf(
        cropKey(slug) === "chilly" ? "chilli" : cropKey(slug),
      );
      return index < 0 ? featuredCrops.length : index;
    };
    return order(a.slug) - order(b.slug);
  });
  const cropId = params.get("placementCrop") || params.get("crop") || "rice";
  const crop =
    orderedCrops.find((row) => cropKey(row.slug) === cropKey(cropId)) ??
    orderedCrops[0];
  const reference = pestControlData.crops.find(
    (row) => cropKey(row.id) === cropKey(crop?.slug ?? ""),
  );
  const cropName =
    crop?.slug === "rice" ? text("Paddy / Rice", "धान") : (crop?.name ?? "");
  const referenceStages = reference?.stages ?? [];
  const configuredStages =
    crop?.stages == null ? null : withDayRanges(crop.stages);
  const stages =
    configuredStages?.map((stage) => ({
      id: stage.id,
      name: [stage.name, stage.name],
      guideIds: matchingGuideStages(crop?.slug ?? "", stage, referenceStages),
    })) ?? referenceStages.map((stage) => ({ ...stage, guideIds: [stage.id] }));
  const stage =
    stages.find((item) => item.id === params.get("stage")) ??
    stages.find((item) => item.guideIds.includes(params.get("stage") ?? ""));
  const stageCard = configuredStages?.find((item) => item.id === stage?.id);
  const nextStage = (id: string) => stages.find((item) => item.id === id);
  const appliesTo = (issue: { stages: string[] }, ids?: string[]) =>
    !ids?.length ||
    !issue.stages.length ||
    ids.some((id) => issue.stages.includes(id));
  const branchCrop = crop?.slug ?? "";
  const knownPests = pestsFor(branchCrop, pests);
  const references = pestControlData.issues.filter(
    (item) => item.crop === reference?.id,
  );
  const localized = (value: string) => [value, value];
  const liveIssues = knownPests.map((pest) => {
    const group = pest.kind === "disease" ? "diseases" : "pests";
    const guide = references.find(
      (item) =>
        item.group === group &&
        (item.id === pest.slug ||
          item.id.endsWith("-" + pest.slug) ||
          (pest.slug === "leaf-folder" && item.id.includes("leaffolder"))),
    );
    return {
      id: pest.slug,
      crop: branchCrop,
      group,
      image: resolveMediaUrl(pest.imageUrl),
      name: localized(pest.name),
      part: guide?.part ?? localized("Not specified"),
      signs: pest.symptoms
        ? localized(pest.symptoms)
        : (guide?.signs ?? localized("Not specified")),
      next: pest.description
        ? localized(pest.description)
        : (guide?.next ?? localized("Not specified")),
      source: guide?.source ?? "",
      stages: guide?.stages ?? [],
      aliases: guide ? [guide.id] : [],
    };
  });
  const issues = liveIssues.filter((item) => appliesTo(item, stage?.guideIds));
  const requested = params.get("pest") || params.get("issue");
  const selected =
    issues.find(
      (item) =>
        item.id === requested ||
        (!!requested && item.aliases.includes(requested)),
    ) ?? issues[0];
  const selectedPest = selected?.id ?? "";
  const branch = {
    section: "pest",
    type: "",
    crop: branchCrop,
    pest: selectedPest,
  };
  const relatedProducts = products.filter((product) => {
    const saved = byId.get(product.id);
    return !!saved && !!branchCrop && matchesPlacement(saved, branch);
  });
  const solutionName = knownPests.find(
    (pest) => pest.slug === selectedPest,
  )?.name;
  const visibleCrops = expanded
    ? orderedCrops
    : orderedCrops.filter((item, i) => i < 7 || item.slug === crop?.slug);

  return (
    <main className="pc-page">
      <header className="pc-intro">
        <Link to="/" className="pc-home">
          <ArrowLeft size={16} aria-hidden="true" />
          {text("Home", "होम")}
        </Link>
        <h1>{text("Pest Control", "कीट और रोग नियंत्रण")}</h1>
      </header>
      {!careReady && !crops.length && (
        <p className="pc-empty" role="status">
          Crop and pest records are unavailable or still loading.
        </p>
      )}
      {careReady && !crops.length && (
        <p className="pc-empty">No crops have been added yet.</p>
      )}
      {crop && (
        <>
          <div className="pc-workspace">
            <section
              className="pc-picker"
              aria-label={text("Choose your crop", "अपनी फसल चुनें")}
            >
              <div className="pc-crop-row">
                {visibleCrops.map((item) => (
                  <CropPhoto
                    key={item.id}
                    name={
                      item.slug === "rice"
                        ? text("Paddy / Rice", "धान")
                        : item.name
                    }
                    image={resolveMediaUrl(item.imageUrl)}
                    selected={crop.slug === item.slug}
                    onClick={() => setParams({ crop: item.slug })}
                  />
                ))}
              </div>
              {orderedCrops.length > 7 && (
                <button
                  className="pc-expand"
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded
                    ? text("Show fewer crops", "कम फसलें देखें")
                    : text("View all crops", "सभी फसलें देखें")}
                </button>
              )}
            </section>

            {stageCard && (
              <section
                className="pc-saved-stage"
                aria-label={text("Selected growth stage", "चुना हुआ विकास चरण")}
              >
                <ResilientImage
                  src={resolveMediaUrl(stageCard.imageUrl)}
                  alt=""
                />
                <div>
                  <h2>{stageCard.name}</h2>
                  <p>
                    {text("Days", "दिन")} {stageCard.startDay}–
                    {stageCard.endDay} · {stageCard.days} {text("days", "दिन")}
                  </p>
                </div>
              </section>
            )}
            <PestExplorer
              title={`${text("Explore pests & diseases", "कीट और रोग देखें")} (${cropName})`}
              issues={issues}
              selected={selected}
              onSelect={(id) =>
                setParams({
                  crop: crop.slug,
                  ...(stage && { stage: stage.id }),
                  issue: id,
                })
              }
              stageControl={
                stages.length > 0 && (
                  <label className="pc-stage">
                    {text("Growth stage", "विकास का चरण")}
                    <select
                      value={stage?.id || ""}
                      onChange={(event) =>
                        setParams({
                          crop: crop.slug,
                          ...(event.target.value && {
                            stage: event.target.value,
                          }),
                          ...(selected &&
                            (!event.target.value ||
                              appliesTo(
                                selected,
                                nextStage(event.target.value)?.guideIds,
                              )) && {
                              issue: selected.id,
                            }),
                        })
                      }
                    >
                      <option value="">{text("All stages", "सभी चरण")}</option>
                      {stages.map((item) => (
                        <option value={item.id} key={item.id}>
                          {text(item.name[0], item.name[1])}
                        </option>
                      ))}
                    </select>
                  </label>
                )
              }
            />
          </div>
          <section className="pc-related" aria-labelledby="pc-related-title">
            <div className="pc-section-head">
              <div>
                <h2 id="pc-related-title">{text("Solutions", "समाधान")}</h2>
                <p>
                  {solutionName ? solutionName + " · " : ""}
                  {crops.find((row) => row.slug === branchCrop)?.name ??
                    cropName}
                </p>
              </div>
              {relatedProducts.length > 0 && (
                <Link
                  className="pc-source"
                  to={
                    "/shop?" +
                    new URLSearchParams({
                      section: "pest",
                      placementCrop: branchCrop,
                      pest: selectedPest,
                    }).toString()
                  }
                >
                  {text("View all", "सभी देखें")}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
            <PlacementFields
              value={branch}
              crops={crops}
              pests={pests}
              filter
              fixedSection
              onChange={(selection) => {
                const next = new URLSearchParams(params);
                if (selection.crop !== branchCrop) {
                  next.delete("issue");
                  next.delete("stage");
                  next.set(
                    "crop",
                    cropKey(selection.crop) === "chilly"
                      ? "chilli"
                      : selection.crop,
                  );
                }
                if (selection.crop) next.set("placementCrop", selection.crop);
                else next.delete("placementCrop");
                next.set("pest", selection.pest);
                setParams(next);
              }}
            />
            {relatedProducts.length > 0 ? (
              <>
                <p className="pc-product-note">
                  {text(
                    "Matches the selected crop and pest. Confirm suitability for the specific pest or disease on the product label.",
                    "कैटलॉग में फसल और श्रेणी के आधार पर मिलान। संबंधित कीट या रोग के लिए उत्पाद का लेबल देखें।",
                  )}
                </p>
                <div className="product-grid four-cols">
                  {relatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="pc-empty">
                  {text(
                    "No crop protection products are listed in the catalogue for this selection.",
                    "इस चयन के लिए कैटलॉग में फसल सुरक्षा उत्पाद उपलब्ध नहीं हैं।",
                  )}
                </p>
              </>
            )}
          </section>
        </>
      )}
      <div className="more-products pc-product-collections">
        <ProductCollectionRows
          includeSeeds
          beforeTrending={
            <ResilientImage
              className="pc-benefits-banner"
              src={asset("home-benefits-banner")}
              alt="100% genuine and branded products, Pan-India delivery, secure payments, and expert agri support."
              lang="en"
              width={2138}
              height={314}
              loading="lazy"
            />
          }
        />
        <CropResourcePanels />
        <MoreProductsGrid />
      </div>
    </main>
  );
}
