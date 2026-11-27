import { ResilientImage } from "../components/ResilientImage";
import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  Camera,
  Upload,
  TriangleAlert,
  Sprout,
  CheckCircle,
  CalendarDays,
  Plus,
  Trash2,
  BookOpen,
  PlayCircle,
  Settings,
  UserRound,
  Package,
  ShieldCheck,
} from "lucide-react";
import { asset, products } from "../data/catalogue";
import { Heading, ProductCard } from "../components/ui";
import { useStore } from "../context/Store";
import { readStore, writeStore } from "../services/storage";
import { useLanguage } from "../context/Language";
export function Symptoms() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const [issue, setIssue] = useState(params.get("issue") || "Leaf Spots");
  return (
    <main className="standard-page">
      <Heading>Symptom Explorer</Heading>
      <p>{t("Select the problem you are seeing in your crop.")}</p>
      <div className="symptom-choice">
        {[
          ["leaf-spots", "Leaf Spots"],
          ["yellowing", "Yellowing"],
          ["pest", "Pest Attack"],
          ["stunted", "Stunted Growth"],
        ].map(([img, label]) => (
          <button
            key={label}
            className={issue === label ? "active" : ""}
            onClick={() => setIssue(label)}
          >
            <ResilientImage src={asset("symptom-" + img)} alt="" />
            <b>{t(label)}</b>
          </button>
        ))}
      </div>
      <section className="panel symptom-advice">
        <h2>{t(issue)}</h2>
        <p>
          {t(issue === "Leaf Spots"
            ? "Spots can be caused by several diseases, nutrient issues or environmental damage. Check the pattern, affected leaf surfaces and spread."
            : issue === "Yellowing"
              ? "Yellowing may be associated with nutrient imbalance, moisture stress or other crop problems. Note whether older or newer leaves are affected."
              : issue === "Pest Attack"
                ? "Look for insects, eggs, feeding marks and damage on both sides of the leaves. Record the affected area and growth stage."
                : "Stunted growth can have several causes, including water stress, root damage and nutrient imbalance. Compare affected and healthy plants.")}
        </p>
        <h3>{t("What to share with an expert")}</h3>
        <ul>
          <li>{t("Close-up photos and a full plant photo")}</li>
          <li>{t("Crop, age and growth stage")}</li>
          <li>{t("Recent irrigation, fertilizer and pesticide applications")}</li>
        </ul>
        <Link className="button green" to="/crop-doctor">
          {t("Upload Crop Photos")}
        </Link>{" "}
        <Link className="button outline" to="/support">
          {t("Contact an Agronomist")}
        </Link>
      </section>
    </main>
  );
}
