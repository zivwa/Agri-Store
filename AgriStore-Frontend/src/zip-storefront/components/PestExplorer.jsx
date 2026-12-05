import React, { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Bug,
  Leaf,
  Check,
  ScanSearch,
  Sprout,
  Headphones,
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react";
import {
  pestCrops,
  pestGuides,
  growthStages,
  getPestSelection,
} from "../pest-data";

export default function PestExplorer({ renderProduct, getProducts, onAskExpert }) {
  const [params, setParams] = useSearchParams();
  const { crop, stage, pests, diseases, issueId, issue } =
    getPestSelection(params);
  const products = issue ? getProducts(crop, issue) : [];
  const cropPicker = useRef(null);
  const hasGuides = crop.pests.length + crop.diseases.length > 0;
  useEffect(() => {
    const picker = cropPicker.current;
    const selected = picker?.querySelector('[aria-pressed="true"]');
    if (!selected) return;
    const left = selected.offsetLeft;
    if (
      left < picker.scrollLeft ||
      left + selected.offsetWidth > picker.scrollLeft + picker.clientWidth
    ) {
      picker.scrollLeft =
        left - (picker.clientWidth - selected.offsetWidth) / 2;
    }
  }, [crop.name]);
  function update(changes) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes))
      value ? next.set(key, value) : next.delete(key);
    setParams(next, { preventScrollReset: true });
  }
  function issueRow(ids, disease = false) {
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
                key={id}
                type="button"
                aria-pressed={id === issueId}
                className={`pest-issue-option ${id === issueId ? "is-selected" : ""}`}
                onClick={() => update({ issue: id })}
              >
                <img
                  src={pestGuides[id].image}
                  alt={pestGuides[id].name}
                  loading="lazy"
                />
                {id === issueId && (
                  <span className="pest-check">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
                <span>{pestGuides[id].name}</span>
              </button>
            ))}
          </div>
        ) : (
          <p>
            {disease
              ? "No disease guides available for this selection yet."
              : hasGuides
                ? "No pest guides for this growth stage. Try All stages."
                : "Pest guides for this crop are coming soon."}
          </p>
        )}
      </div>
    );
  }
  return (
    <>
      <div className="pest-page-heading">
        <div>
          <h1>Pest Control</h1>
          <p>Choose your crop. Compare the signs. Find the next step.</p>
        </div>
        <button className="outline-button" onClick={onAskExpert}>
          <Headphones size={17} />
          Ask an Expert
        </button>
      </div>
      <section
        className="pest-explorer panel"
        aria-label="Crop pest and disease explorer"
      >
        <div
          className="pest-crop-picker"
          ref={cropPicker}
          role="group"
          aria-label="Choose your crop"
        >
          {pestCrops.map((c) => (
            <button
              type="button"
              key={c.name}
              aria-pressed={crop.name === c.name}
              className={`pest-crop-option ${crop.name === c.name ? "is-selected" : ""}`}
              onClick={() => update({ crop: c.name, issue: null, stage: null })}
            >
              <img src={c.image} alt="" />
              {crop.name === c.name && (
                <span className="pest-check">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
              <span>{c.label}</span>
            </button>
          ))}
        </div>
        <div className="pest-explorer-layout">
          <div className="pest-explorer-main">
            <div className="pest-explorer-toolbar">
              <h2>
                Explore pests & diseases <span>({crop.name})</span>
              </h2>
              <label htmlFor="pest-growth-stage">
                <SlidersHorizontal size={15} />
                <span>Growth stage</span>
                <span className="pest-select-wrap">
                  <select
                    id="pest-growth-stage"
                    value={stage}
                    onChange={(e) =>
                      update({ stage: e.target.value, issue: null })
                    }
                  >
                    {growthStages.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </span>
              </label>
            </div>
            {issueRow(pests)}
            {issueRow(diseases, true)}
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
                  <span className="pest-detail-kind">
                    {issue.disease ? "Disease" : "Pest"} guide · {crop.name}
                  </span>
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
                <h2>
                  {hasGuides
                    ? "No guide for this stage yet"
                    : `${crop.name} guides coming soon`}
                </h2>
                <p>
                  {hasGuides
                    ? `Choose All stages to explore the available guides for ${crop.name}.`
                    : "Talk to an agri expert about the signs you see in your crop."}
                </p>
                <button
                  type="button"
                  className="outline-button"
                  onClick={() =>
                    hasGuides
                      ? update({ stage: null, issue: null })
                      : onAskExpert()
                  }
                >
                  {hasGuides ? "Show all stages" : "Ask an Expert"}
                </button>
              </div>
            )}
          </aside>
        </div>
      </section>
      <section
        className="pest-solutions panel"
        aria-labelledby="pest-solutions-title"
      >
        <div className="pest-solutions-heading">
          <div>
            <h2 id="pest-solutions-title">Solutions</h2>
            <p>
              {issue
                ? `${issue.name} · ${crop.name}`
                : `${crop.name} crop protection`}
            </p>
          </div>
        </div>
        <p className="pest-product-note">
          Explore crop protection products and equipment. Confirm the crop and
          pest on the product label with an agri expert before use.
        </p>
        {issue ? (
          <div className="pest-solutions-grid">
            {products.map((product) => (
              <React.Fragment key={product.id}>
                {renderProduct(product)}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <p className="pest-no-solutions">
            Choose a pest or disease to explore products.
          </p>
        )}
      </section>
    </>
  );
}
