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
const lessons = [
  [
    "Nutrient Management in Rice",
    "06:12",
    "Observe your crop and soil. Soil testing helps an agronomist plan the right nutrients. Follow local recommendations for dose, method and timing. Avoid applying fertilizer without considering soil moisture and weather.",
  ],
  [
    "Common Pests & Control",
    "07:48",
    "Inspect plants regularly, including the underside of leaves. Photograph insects and symptoms. Monitor pest levels and consult an agronomist before selecting a control method.",
  ],
  [
    "Water Management Tips",
    "05:36",
    "Check soil moisture and crop growth stage before irrigation. Avoid prolonged water stress and unnecessary overwatering. Irrigation decisions depend on crop, soil and local weather.",
  ],
  [
    "Higher Yield Practices",
    "09:10",
    "Use suitable seeds, maintain field records and monitor crop health. Plan activities by growth stage and seek local expert advice. Outcomes vary with weather, soil and crop management.",
  ],
];
export function Learning() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const [lesson, setLesson] = useState(params.get("lesson") || lessons[0][0]);
  const selected = lessons.find((x) => x[0] === lesson) || lessons[0];
  return (
    <main className="standard-page">
      <Heading>Agri Learning — Grow Your Knowledge</Heading>
      <p>{t("Crop care guides and farming tips.")}</p>
      <div className="learning-layout">
        <section className="panel">
          <ResilientImage
            className="lesson-photo"
            src={asset("learning")}
            alt={t("Rice crop management")}
          />
          <h1>{t(selected[0])}</h1>
          <p>{t(selected[2])}</p>
          <div className="info-notice">
            <BookOpen />
            <p>
              {t("This is a reading guide. The reference video duration is")}{" "}
              {selected[1]}; {t("approved video content needs to be connected before launch.")}
            </p>
          </div>
          <Link className="button green" to="/support">
            {t("Ask an Agri Expert")}
          </Link>
        </section>
        <aside className="panel">
          <h2>{t("Learning Library")}</h2>
          {lessons.map(([name, time]) => (
            <button
              key={name}
              className={"lesson-link " + (lesson === name ? "active" : "")}
              onClick={() => setLesson(name)}
            >
              <PlayCircle size={22} />
              <span>
                {t(name)}
                <small>{time}</small>
              </span>
            </button>
          ))}
        </aside>
      </div>
    </main>
  );
}
