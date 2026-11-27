import { ResilientImage } from "./ResilientImage";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle,
  CloudRain,
  Sun,
  UserRound,
} from "lucide-react";
import { asset } from "../data/catalogue";
import { useLanguage } from "../context/Language";

export function CropResourcePanels() {
  const { t } = useLanguage();
  return (
    <div className="crop-bottom-grid">
      <section className="tips-panel">
        <h2>
          <UserRound aria-hidden="true" />
          {t("Expert Farming Tips")}
        </h2>
        <p>{t("Practical, field-tested tips from agricultural experts.")}</p>
        {[
          "Maintain optimum soil moisture.",
          "Use recommended dose of nutrients.",
          "Monitor pest activity regularly.",
        ].map((tip) => (
          <div key={tip}>
            <CheckCircle size={18} aria-hidden="true" />
            {t(tip)}
          </div>
        ))}
        <ResilientImage
          src={asset("farm-hand")}
          alt={t("Hands holding a healthy seedling")}
          loading="lazy"
        />
      </section>
      <section className="seasonal-panel">
        <h2>
          <CalendarDays aria-hidden="true" />
          {t("Seasonal Alerts")}
        </h2>
        <p>{t("Stay prepared for the season with timely action.")}</p>
        <div>
          <Link to="/learning?topic=seasonal">
            <Sun size={36} aria-hidden="true" />
            <span>
              <b>{t("Rabi Season")}</b>
              <br />
              ({t("Oct - Mar")})
              <small>{t("Sowing & nutrient plan ready.")}</small>
            </span>
          </Link>
          <Link to="/learning?topic=monsoon">
            <CloudRain size={36} aria-hidden="true" />
            <span>
              <b>{t("Monsoon Care")}</b>
              <br />
              ({t("Jun - Sep")})
              <small>{t("Pest & disease vigilance advised.")}</small>
            </span>
          </Link>
        </div>
      </section>
      <Link className="crop-bottom-banner" to="/crop-kits">
        <span>
          <b>{t("Crop Kits")}</b>
          <span>
            {t("Shop Crop Kits")} <ArrowRight size={16} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </div>
  );
}
