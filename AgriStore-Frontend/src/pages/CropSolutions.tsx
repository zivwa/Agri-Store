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
import { ArrowRight, Check, Wheat } from "lucide-react";
import { asset, products, stages } from "../data/catalogue";
import { pestControlData } from "../data/pest-control";
import { BenefitsBanner, CropPhoto, ProductCard } from "../components/ui";
import { CropResourcePanels } from "../components/CropResourcePanels";
import { PestExplorer } from "../components/PestExplorer";
import {
  MoreProductsGrid,
  ProductCollectionRows,
} from "../components/MoreProducts";
import { matchesCrop, matchesStage } from "../lib/catalogue";
import { useLanguage } from "../context/Language";
const cropList = [
  ["Rice", "shop-crop-paddy"],
  ["Wheat", "pc-crop-wheat"],
  ["Cotton", "shop-crop-cotton"],
  ["Tomato", "shop-crop-tomato"],
  ["Sugarcane", "shop-crop-sugarcane"],
  ["Vegetables", "crop-picker-vegetables"],
];

const defaultStages = stages.map((name) => ({
  id: name,
  name,
  catalogueStage: name,
  image: "crop-guide-" + name.toLowerCase(),
  endDay: undefined,
}));

export default function CropSolutions() {
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const { crops } = useCatalogue();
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
  const stageProducts = products.filter(
    (product) =>
      matchesCrop(product, selected) &&
      (product.stock == null || product.stock > 0) &&
      !product.demo &&
      !!activeStage &&
      matchesStage(product, activeStage.catalogueStage),
  );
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
        <h1 id="crop-kit-heading">{t("Crop Kit")}</h1>
        <p>{t("Crop-wise products and expert guidance from sowing to harvest.")}</p>
        <Link className="crop-kit-cta" to="/crop-kits">
          {t("Shop Crop Kits")} <ArrowRight size={17} />
        </Link>
      </section>
      <main className="crop-page">
        <section className="crop-selector">
          <div>
            <h2>{t("Select Your Crop")}</h2>
            <p>
              {t("Get a complete solution for your crop")}
              <br />
              {t("with products, guidance and expert tips.")}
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
              <h2>{t("Crop Stage Guidance")}</h2>
              <p>
                {t(selected)}
              </p>
              {current.managed?.description && (
                <p>{t(current.managed.description)}</p>
              )}
            </div>
          </div>
          {!cropStages.length && (
            <p role="status">
              {t("No growing stages have been added for this crop yet.")}
            </p>
          )}
          {timeline ? (
            <div className="crop-growth-timeline" aria-label={t("Crop growth stages")}>
              {cropStages.map(({ id, name }, i) => (
                <button
                  key={id}
                  type="button"
                  className={"growth-timeline-item " + (stage === i ? "active" : "")}
                  aria-pressed={stage === i}
                  onClick={() => selectCropStage(current.id, id)}
                >
                  {stage === i && (
                    <span className="growth-timeline-check" aria-hidden="true">
                      <Check size={17} strokeWidth={3} />
                    </span>
                  )}
                  <Wheat
                    className="growth-timeline-icon"
                    size={58}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span className="growth-timeline-node" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="growth-timeline-label">{t(name)}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="crop-stage-list">
              {cropStages.map(({ id, name, image }, i) => (
                <div key={id}>
                  <button
                    className={"stage-card " + (stage === i ? "active" : "")}
                    aria-pressed={stage === i}
                    onClick={() => selectCropStage(current.id, id)}
                  >
                    <ResilientImage src={asset(image)} alt="" />
                    <b>
                      {i + 1}. {t(name)}
                    </b>
                  </button>
                  {i < cropStages.length - 1 && (
                    <ArrowRight
                      className="stage-arrow"
                      size={20}
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
        {activeStage && (
          <>
            <section
              className="pc-workspace crop-stage-pests"
              aria-label={t("Pests and diseases for this stage")}
            >
              {issues.length > 0 ? (
                <PestExplorer
                  title={`${t("Explore pests & diseases")} (${t(selected)})`}
                  stageControl={
                    <span className="crop-pest-stage">{t(activeStage.name)}</span>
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
                  <h2>{t("Explore pests & diseases")} ({t(selected)})</h2>
                  <p className="pc-empty">
                    {t("No field guides are listed for")} {t(activeStage.name)} {t("in")}{" "}
                    {t(selected)}.
                  </p>
                </>
              )}
            </section>
            <div className="stage-explanation">
              <b>
                {t(selected)}: {t(activeStage.name)}
              </b>
              {!timeline && (
                <p>
                  {t(
                    [
                      "Prepare healthy planting material and follow local sowing guidance.",
                      "Check emergence and maintain suitable moisture for young seedlings.",
                      "Monitor soil moisture, plant development and nutrient needs.",
                      "Watch for flowering stress and follow crop-specific nutrition guidance.",
                      "Monitor developing fruit and crop-specific nutrition needs.",
                      "Monitor crop maturity and plan the right harvest window.",
                      "Plan harvest timing and safe post-harvest storage.",
                    ][stage],
                  )}
                </p>
              )}
              <p className="stage-results-status" role="status">
                {stageProducts.length
                  ? `${stageProducts.length} ${t("matching")} ${t(stageProducts.length === 1 ? "product" : "products")}`
                  : t("No catalogue products match {crop} at the {stage} stage.")
                      .replace("{crop}", t(selected))
                      .replace("{stage}", t(activeStage.name))}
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
        <BenefitsBanner />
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
