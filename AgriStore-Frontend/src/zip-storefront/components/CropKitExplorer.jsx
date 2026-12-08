import React, { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Check,
  Wheat,
  Sprout,
  Bug,
  Leaf,
  ScanSearch,
  Headphones,
  ArrowRight,
} from "lucide-react";
import { ResilientImage } from "../../components/ResilientImage";
import { kitGuides, getKitSelection } from "../crop-kit-data";

export default function CropKitExplorer({ crops, ready, renderProduct, getProducts, onAskExpert }) {
  const [params, setParams] = useSearchParams();
  const {
    crop,
    currentStage,
    index,
    pests,
    diseases,
    issueId,
    issue,
  } = getKitSelection(params, crops);
  const products = currentStage ? getProducts(crop, currentStage) : [];
  const timeline = useRef(null);
  useEffect(() => {
    const track = timeline.current;
    const selected = track?.querySelector('[aria-pressed="true"]');
    if (!selected) return;
    const scroller = track.parentElement;
    if (
      selected.offsetLeft < scroller.scrollLeft ||
      selected.offsetLeft + selected.offsetWidth >
        scroller.scrollLeft + scroller.clientWidth
    ) {
      scroller.scrollLeft =
        selected.offsetLeft - (scroller.clientWidth - selected.offsetWidth) / 2;
    }
  }, [crop?.id, currentStage?.id, index]);
  if (!crop) return <p role="status">{ready ? "No crops are available yet." : "Loading crops…"}</p>;
  function update(changes) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes))
      value ? next.set(key, value) : next.delete(key);
    setParams(next, { preventScrollReset: true });
  }
  function guides(ids, disease = false) {
    return (
      <div className={`pest-issue-row ${ids.length ? "" : "is-empty"}`}>
        <h3>
          {disease ? <Leaf size={17} /> : <Bug size={17} />}
          {disease ? "Diseases" : "Pests"}
        </h3>
        {ids.length ? (
          <div
            className="pest-issue-options"
            role="group"
            aria-label={disease ? "Choose a disease" : "Choose a pest"}
          >
            {ids.map((id) => (
              <button
                type="button"
                key={id}
                className={`pest-issue-option ${issueId === id ? "is-selected" : ""}`}
                aria-pressed={issueId === id}
                onClick={() => update({ issue: id })}
              >
                <img
                  src={kitGuides[id].image}
                  alt={kitGuides[id].name}
                  loading="lazy"
                />
                {issueId === id && (
                  <span className="pest-check">
                    <Check size={12} />
                  </span>
                )}
                <span>{kitGuides[id].name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p>
            No {disease ? "disease" : "pest"} guides listed for this stage yet.
          </p>
        )}
      </div>
    );
  }
  return (
    <>
      <section className="crop-kit-selector" aria-label="Select your crop">
        <div className="crop-kit-intro">
          <h1>Select Your Crop</h1>
          <p>Explore crop care kits, growth stages and expert tips.</p>
          <span />
        </div>
        <div
          className="crop-kit-crops"
          role="group"
          aria-label="Choose your crop"
        >
          {crops.map((c) => (
            <button
              type="button"
              key={c.id}
              className={`pest-crop-option ${c.name === crop.name ? "is-selected" : ""}`}
              aria-pressed={crop.name === c.name}
              onClick={() => update({ crop: c.slug, stage: null, issue: null })}
            >
              <ResilientImage src={c.image} alt="" />
              {c.name === crop.name && (
                <span className="pest-check">
                  <Check size={12} />
                </span>
              )}
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </section>
      {!currentStage ? <p role="status">No growth stages have been added for {crop.name} yet.</p> : <>
      <section
        className="crop-kit-timeline-panel panel"
        aria-label={`${crop.name} growth stages`}
      >
        <div
          className="crop-kit-timeline"
          ref={timeline}
          role="group"
          aria-label="Choose a growth stage"
        >
          {crop.stages.map((s, i) => {
            const Icon = i < 2 ? Sprout : Wheat;
            return (
              <button
                type="button"
                key={s.id}
                aria-pressed={index === i}
                className={`crop-kit-stage ${i === index ? "is-selected" : ""} ${i > 4 ? "is-ripe" : ""}`}
                onClick={() => update({ stage: s.id, issue: null })}
              >
                {s.image ? <ResilientImage src={s.image} width={38} height={38} alt="" /> : <Icon
                  className="crop-kit-stage-icon"
                  size={38}
                  strokeWidth={1.7}
                />}
                {index === i && (
                  <span className="pest-check">
                    <Check size={12} />
                  </span>
                )}
                <span className="crop-kit-stage-number">{i + 1}</span>
                <span className="crop-kit-stage-name">{s.name}</span>
                <span className="crop-kit-stage-days">{s.days}</span>
              </button>
            );
          })}
        </div>
      </section>
      <p className="crop-kit-stage-note">
        Illustrative days after sowing. Timing varies by variety and growing
        conditions.
      </p>
      <section
        className="crop-kit-guides panel"
        aria-label="Stage pest and disease guides"
      >
        <div className="pest-explorer-layout">
          <div className="pest-explorer-main">
            <div className="pest-explorer-toolbar">
              <h2>
                Explore pests & diseases <span>({crop.name})</span>
              </h2>
              <span className="crop-kit-stage-badge">{currentStage.name}</span>
            </div>
            {guides(pests)}
            {guides(diseases, true)}
          </div>
          <aside
            className="pest-detail"
            aria-label="Selected pest or disease details"
            aria-live="polite"
            aria-atomic="true"
          >
            {issue ? (
              <>
                <div className="pest-detail-photo">
                  <span className="pest-selected-label">
                    <Check size={12} />
                    Selected
                  </span>
                  <img
                    src={issue.image}
                    alt={`${issue.name} reference photograph`}
                  />
                </div>
                <div className="pest-detail-body">
                  <h2>{issue.name}</h2>
                  <dl>
                    <div>
                      <dt>
                        <ScanSearch size={16} />
                        Affected plant part
                      </dt>
                      <dd>{issue.part}</dd>
                    </div>
                    <div>
                      <dt>
                        <Bug size={16} />
                        Signs to look for
                      </dt>
                      <dd>{issue.symptoms}</dd>
                    </div>
                    <div>
                      <dt>
                        <Leaf size={16} />
                        What to check next
                      </dt>
                      <dd>{issue.check}</dd>
                    </div>
                  </dl>
                </div>
              </>
            ) : (
              <div className="pest-detail-empty">
                <Sprout size={35} />
                <h2>Care for the next stage</h2>
                <p>
                  No guides are listed for {crop.name} at the{" "}
                  {currentStage.name.toLowerCase()} stage yet.
                </p>
                <button className="outline-button" onClick={onAskExpert}>
                  <Headphones size={15} />
                  Ask an Expert
                </button>
              </div>
            )}
          </aside>
        </div>
      </section>
      <section
        className={`crop-kit-products ${products.length ? "panel" : "crop-kit-products-empty"}`}
        aria-labelledby="crop-kit-products-title"
      >
        <div className="crop-kit-products-heading">
          <div>
            <h2 id="crop-kit-products-title">
              {crop.name}: {currentStage.name}
            </h2>
            <p>
              {products.length
                ? "Explore crop care kits for this growth stage. Check crop and stage information on the product label."
                : "No stage-specific kits are listed for this selection yet."}
            </p>
          </div>
          <Link
            className={products.length ? "crop-kit-browse" : "outline-button"}
            to="/category/crop-kits"
          >
            Browse Crop Kits <ArrowRight size={16} />
          </Link>
        </div>
        {products.length > 0 && (
          <div className="crop-kit-product-grid">
            {products.map((product) => (
              <React.Fragment key={product.id}>
                {renderProduct(product)}
              </React.Fragment>
            ))}
          </div>
        )}
      </section>
      </>}
    </>
  );
}
