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

export function CropResourcePanels() {
  return (
    <div className="crop-bottom-grid">
      <section className="tips-panel">
        <h2>
          <UserRound aria-hidden="true" />
          Expert Farming Tips
        </h2>
        <p>Practical, field-tested tips from agricultural experts.</p>
        {[
          "Maintain optimum soil moisture.",
          "Use recommended dose of nutrients.",
          "Monitor pest activity regularly.",
        ].map((tip) => (
          <div key={tip}>
            <CheckCircle size={18} aria-hidden="true" />
            {tip}
          </div>
        ))}
        <ResilientImage
          src={asset("farm-hand")}
          alt="Hands holding a healthy seedling"
          loading="lazy"
        />
      </section>
      <section className="seasonal-panel">
        <h2>
          <CalendarDays aria-hidden="true" />
          Seasonal Alerts
        </h2>
        <p>Stay prepared for the season with timely action.</p>
        <div>
          <Link to="/learning?topic=seasonal">
            <Sun size={36} aria-hidden="true" />
            <span>
              <b>Rabi Season</b>
              <br />
              (Oct - Mar)<small>Sowing & nutrient plan ready.</small>
            </span>
          </Link>
          <Link to="/learning?topic=monsoon">
            <CloudRain size={36} aria-hidden="true" />
            <span>
              <b>Monsoon Care</b>
              <br />
              (Jun - Sep)<small>Pest & disease vigilance advised.</small>
            </span>
          </Link>
        </div>
      </section>
      <Link className="crop-bottom-banner" to="/crop-kits">
        <span>
          <b>Crop Kits</b>
          <span>
            Shop Crop Kits <ArrowRight size={16} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </div>
  );
}
