import { useId, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Bug,
  Check,
  ImageOff,
  Leaf,
  ScanSearch,
} from "lucide-react";
import { useLanguage } from "../context/Language";
import { asset } from "../data/catalogue";
import type { pestControlData } from "../data/pest-control";
import "../styles/pest-control.css";

type Issue = Pick<(typeof pestControlData.issues)[number], "id" | "group" | "name" | "part" | "signs" | "next" | "source"> & { image?: string };
const issueGroups = ["pests", "diseases"] as const;

function PestPhoto({ image, label = "" }: { image?: string; label?: string }) {
  const [failed, setFailed] = useState(false);
  const { language } = useLanguage();
  return image && !failed ? (
    <img
      src={asset(image)}
      alt={label}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className="pc-photo-empty">
      <ImageOff size={22} aria-hidden="true" />
      {language === "hi" ? "फोटो उपलब्ध नहीं है" : "Photo unavailable"}
    </span>
  );
}

export function PestExplorer({
  title,
  stageControl,
  issues,
  selected,
  onSelect,
}: {
  title: ReactNode;
  stageControl?: ReactNode;
  issues: Issue[];
  selected?: Issue;
  onSelect: (id: string) => void;
}) {
  const { language } = useLanguage();
  const headingId = useId();
  const detail = useRef<HTMLElement>(null);
  const text = (en: string, hi: string) => (language === "hi" ? hi : en);
  const name = (labels: string[]) => labels[language === "hi" ? 1 : 0];

  function selectIssue(id: string) {
    onSelect(id);
    if (window.matchMedia("(max-width: 760px)").matches) {
      requestAnimationFrame(() => {
        detail.current?.scrollIntoView({ block: "start" });
        detail.current?.focus({ preventScroll: true });
      });
    }
  }

  return (
    <div className="pc-explorer">
      <section className="pc-problems" aria-labelledby={headingId}>
        <div className="pc-section-head">
          <h2 id={headingId}>{title}</h2>
          {stageControl}
        </div>
        <div className="pc-groups">
          {issueGroups.map((group) => {
            const entries = issues.filter((item) => item.group === group);
            const Icon = group === "pests" ? Bug : Leaf;
            return (
              <section
                className="pc-group"
                key={group}
                aria-labelledby={headingId + "-" + group}
              >
                <h3 id={headingId + "-" + group}>
                  <Icon size={19} aria-hidden="true" />
                  {group === "pests"
                    ? text("Pests", "कीट")
                    : text("Diseases", "रोग")}
                </h3>
                {entries.length ? (
                  <div className="pc-issue-grid">
                    {entries.map((item) => (
                      <button
                        className="pc-issue"
                        type="button"
                        key={item.id}
                        aria-pressed={selected?.id === item.id}
                        onClick={() => selectIssue(item.id)}
                      >
                        <PestPhoto
                          image={"image" in item ? item.image : undefined}
                        />
                        <strong>{name(item.name)}</strong>
                        {selected?.id === item.id && (
                          <span className="pc-check">
                            <Check size={14} aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="pc-empty">
                    {text(
                      "No guides available for this selection yet.",
                      "इस चयन के लिए अभी कोई गाइड उपलब्ध नहीं है।",
                    )}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </section>

      <section
        className="pc-detail"
        ref={detail}
        tabIndex={-1}
        aria-label={text("Selected pest or disease", "चुना हुआ कीट या रोग")}
      >
        {selected ? (
          <>
            <div className="pc-detail-photo">
              <PestPhoto
                key={selected.id}
                image={"image" in selected ? selected.image : undefined}
                label={name(selected.name)}
              />
              <span className="pc-selected">{text("Selected", "चुना गया")}</span>
            </div>
            <h2 aria-live="polite">{name(selected.name)}</h2>
            <dl>
              <div>
                <ScanSearch size={18} aria-hidden="true" />
                <div>
                  <dt>{text("Affected plant part", "प्रभावित भाग")}</dt>
                  <dd>{name(selected.part)}</dd>
                </div>
              </div>
              <div>
                <Bug size={18} aria-hidden="true" />
                <div>
                  <dt>{text("Symptoms", "लक्षण")}</dt>
                  <dd>{name(selected.signs)}</dd>
                </div>
              </div>
              <div>
                <Leaf size={18} aria-hidden="true" />
                <div>
                  <dt>{text("What to check next", "आगे क्या देखें")}</dt>
                  <dd>{name(selected.next)}</dd>
                </div>
              </div>
            </dl>
            {selected.source && (
              <a
                className="pc-source"
                href={selected.source}
                target="_blank"
                rel="noreferrer"
              >
                {text("Field guide source", "गाइड का स्रोत")}
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            )}
          </>
        ) : (
          <p className="pc-empty">
            {text(
              "No field guides are available for this crop and stage yet.",
              "ऐसी फसल या विकास चरण चुनें जिसकी गाइड उपलब्ध है।",
            )}
          </p>
        )}
      </section>
    </div>
  );
}
