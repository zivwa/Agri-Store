import { defaultStages } from "../lib/crop-stages";
import { useCatalogue } from "../context/Catalogue";
import { resolveMediaUrl } from "../commerce/services/api";
import {
  fieldGuideStages,
  referenceTimeline,
  withDayRanges,
} from "../lib/crop-stages";
import { cropKey } from "../lib/placement";
import { ResilientImage } from "../components/ResilientImage";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { asset } from "../data/catalogue";
import { pestControlData } from "../data/pest-control";
import { CropPhoto, ProductCard } from "../components/ui";
import { CropResourcePanels } from "../components/CropResourcePanels";
import { PestExplorer } from "../components/PestExplorer";
import {
  MoreProductsGrid,
  ProductCollectionRows,
} from "../components/MoreProducts";
import { matchesCrop, matchesStage } from "../lib/catalogue";
const cropList = [
  ["Rice", "shop-crop-paddy"],
  ["Wheat", "pc-crop-wheat"],
  ["Cotton", "shop-crop-cotton"],
  ["Tomato", "shop-crop-tomato"],
  ["Sugarcane", "shop-crop-sugarcane"],
  ["Vegetables", "crop-picker-vegetables"],
];

export default function CropSolutions() {
  const [params, setParams] = useSearchParams();
  const { crops, products, byId } = useCatalogue();
  const options = cropList.map(([name, image]) => {
    const managed = crops.find((crop) => cropKey(crop.slug) === cropKey(name));
    return {
      id: managed?.slug ?? name,
      name: managed?.name ?? name,
      image: resolveMediaUrl(managed?.imageUrl) || asset(image),
      managed,
    };
  });
  for (const crop of crops) {
    if (!options.some((option) => option.managed?.id === crop.id))
      options.push({
        id: crop.slug,
        name: crop.name,
        image: resolveMediaUrl(crop.imageUrl),
        managed: crop,
      });
  }
  const requested = params.get("crop") || "Rice";
  const current =
    options.find(
      (option) =>
        cropKey(option.id) === cropKey(requested) ||
        cropKey(option.name) === cropKey(requested),
    ) ?? options[0];
  const selected = current.name;
  const reference = referenceTimeline(current.id);
  const configured = current.managed?.stages;
  const timeline =
    configured != null
      ? withDayRanges(configured).map((stage) => ({
          id: stage.id,
          name: stage.name,
          image: resolveMediaUrl(stage.imageUrl),
          endDay: stage.endDay,
          catalogueStage:
            reference?.find((item) => item.id === stage.id)?.catalogueStage ??
            stage.name,
        }))
      : reference;
  const cropStages = timeline ?? defaultStages;
  const requestedStage = params.get("stage");
  const exactStage = cropStages.findIndex(
    ({ id }) => id.toLowerCase() === requestedStage?.toLowerCase(),
  );
  const legacyStage =
    ((selected === "Rice" || selected === "Wheat") &&
      requestedStage === "Maturity") ||
    (selected === "Rice" && requestedStage === "Fruiting")
      ? cropStages.length - 1
      : cropStages.findIndex(
          ({ catalogueStage }) => catalogueStage === requestedStage,
        );
  const stage = exactStage >= 0 ? exactStage : Math.max(0, legacyStage);
  const activeStage = cropStages[stage];
  const guideStageIds = Object.hasOwn(fieldGuideStages, selected)
    ? fieldGuideStages[selected]?.[activeStage?.id ?? ""]
    : undefined;
  const issues = pestControlData.issues.filter(
    (issue) =>
      issue.crop === selected.toLowerCase() &&
      issue.stages.some((id) => guideStageIds?.includes(id)),
  );
  const selectedIssue =
    issues.find((issue) => issue.id === params.get("issue")) ?? issues[0];
  const stageProducts = products.filter((product) => {
    if (!activeStage || product.stock <= 0 || product.demo || !matchesCrop(product, selected))
      return false;
    const assignedStage = byId.get(product.id)?.details?.cropStageId;
    return assignedStage
      ? assignedStage === activeStage.id
      : matchesStage(product, activeStage.catalogueStage);
  });
  function selectCropStage(crop: string, stage?: string) {
    const next = new URLSearchParams(params);
    next.set("crop", crop);
    if (stage) next.set("stage", stage);
    else next.delete("stage");
    if (crop !== current.id || stage !== activeStage?.id) next.delete("issue");
    setParams(next, { preventScrollReset: true });
  }
  return (
    <>
      <section className="crop-kit-hero" aria-labelledby="crop-kit-heading">
        <h1 id="crop-kit-heading">Crop Kit</h1>
        <p>Crop-wise products and expert guidance from sowing to harvest.</p>
        <Link className="crop-kit-cta" to="/crop-kits">
          Shop Crop Kits <ArrowRight size={17} />
        </Link>
      </section>
      <main className="crop-page">
        <section className="crop-selector">
          <div>
            <h2>Select Your Crop</h2>
            <p>
              Get a complete solution for your crop
              <br />
              with products, guidance and expert tips.
            </p>
            <span className="green-rule" />
          </div>
          <div className="crop-grid six">
            {options.map((option) => (
              <CropPhoto
                key={option.id}
                name={option.name}
                image={option.image}
                selected={current.id === option.id}
                onClick={() =>
                  selectCropStage(
                    option.id,
                    current.id === option.id ? activeStage?.id : undefined,
                  )
                }
              />
            ))}
          </div>
        </section>
        <section
          className={
            timeline ? "crop-stage-section has-timeline" : "crop-stage-section"
          }
          id="stage-guidance"
        >
          <div className="stage-intro">
            <ResilientImage
              src={current.image || asset("crop-guide-vegetative")}
              alt=""
            />
            <div>
              <h2>Crop Stage Guidance</h2>
              <p>
                {timeline?.length
                  ? `${selected} · About ${timeline.at(-1)?.endDay} days from planting. Timing varies by variety and growing conditions.`
                  : selected}
              </p>
              {current.managed?.description && (
                <p>{current.managed.description}</p>
              )}
            </div>
          </div>
          {!cropStages.length && (
            <p role="status">
              No growing stages have been added for this crop yet.
            </p>
          )}
          <div className="crop-stage-list">
            {cropStages.map(({ id, name, image, endDay }, i) => {
              const startDay = (cropStages[i - 1]?.endDay ?? 0) + 1;
              return (
                <div key={id}>
                  <button
                    className={"stage-card " + (stage === i ? "active" : "")}
                    aria-pressed={stage === i}
                    onClick={() => selectCropStage(current.id, id)}
                  >
                    <ResilientImage src={asset(image)} alt="" />
                    <b>
                      {i + 1}. {name}
                    </b>
                    {endDay !== undefined && (
                      <span className="stage-timing">
                        Days {startDay}–{endDay}{" "}
                        <span>{endDay - startDay + 1} days</span>
                      </span>
                    )}
                  </button>
                  {!timeline && i < cropStages.length - 1 && (
                    <ArrowRight
                      className="stage-arrow"
                      size={20}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>
        {activeStage && (
          <>
            <section
              className="pc-workspace crop-stage-pests"
              aria-label="Pests and diseases for this stage"
            >
              {issues.length > 0 ? (
                <PestExplorer
                  title={`Explore pests & diseases (${selected})`}
                  stageControl={
                    <span className="crop-pest-stage">{activeStage.name}</span>
                  }
                  issues={issues}
                  selected={selectedIssue}
                  onSelect={(id) => {
                    const next = new URLSearchParams(params);
                    next.set("issue", id);
                    setParams(next, { preventScrollReset: true });
                  }}
                />
              ) : (
                <>
                  <h2>Explore pests &amp; diseases ({selected})</h2>
                  <p className="pc-empty">
                    No field guides are listed for {activeStage.name} in{" "}
                    {selected}.
                  </p>
                </>
              )}
            </section>
            <div className="stage-explanation">
              <b>
                {selected}: {activeStage.name}
              </b>
              {!timeline && (
                <p>
                  {
                    [
                      "Prepare healthy planting material and follow local sowing guidance.",
                      "Check emergence and maintain suitable moisture for young seedlings.",
                      "Monitor soil moisture, plant development and nutrient needs.",
                      "Watch for flowering stress and follow crop-specific nutrition guidance.",
                      "Monitor developing fruit and crop-specific nutrition needs.",
                      "Monitor crop maturity and plan the right harvest window.",
                      "Plan harvest timing and safe post-harvest storage.",
                    ][stage]
                  }
                </p>
              )}
              <p className="stage-results-status" role="status">
                {stageProducts.length
                  ? `${stageProducts.length} matching ${stageProducts.length === 1 ? "product" : "products"}`
                  : `No catalogue products match ${selected} at the ${activeStage.name.toLowerCase()} stage.`}
              </p>
              {stageProducts.length > 0 && (
                <div className="more-products-row crop-stage-products">
                  {stageProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      compact
                      selectPack
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
        <div className="more-products">
          <ProductCollectionRows includeSeeds />
        </div>
        <CropResourcePanels />
        <div className="more-products">
          <MoreProductsGrid />
        </div>
      </main>
    </>
  );
}
