import React from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  CalendarDays,
  Sun,
  CloudRain,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

export default function FarmingAdviceBanner() {
  return (
    <section
      className="farming-advice-banner"
      aria-label="Farming tips, seasonal alerts and crop kits"
    >
      <article className="farming-tip-card">
        <div className="farming-advice-title">
          <UserRound size={23} />
          <div>
            <h2>Expert Farming Tips</h2>
            <p>Practical, field-tested tips from agricultural experts.</p>
          </div>
        </div>
        <ul>
          <li>
            <CheckCircle2 size={16} fill="currentColor" />
            <span>Maintain optimum soil moisture.</span>
          </li>
          <li>
            <CheckCircle2 size={16} fill="currentColor" />
            <span>Use the recommended dose of nutrients.</span>
          </li>
          <li>
            <CheckCircle2 size={16} fill="currentColor" />
            <span>Monitor pest activity regularly.</span>
          </li>
        </ul>
        <img
          src="/storefront-assets/farming-tips-seedling.webp"
          alt="Farmer's hands holding soil and a healthy seedling"
          loading="lazy"
        />
      </article>
      <article className="seasonal-alert-card">
        <div className="farming-advice-title">
          <CalendarDays size={23} />
          <div>
            <h2>Seasonal Alerts</h2>
            <p>Stay prepared for the season with timely action.</p>
          </div>
        </div>
        <div className="seasonal-alert-options">
          <Link to="/crop-kit?crop=Wheat" className="rabi-season">
            <Sun size={33} />
            <div>
              <h3>Rabi Season</h3>
              <span>(Oct – Mar)</span>
              <p>Sowing & nutrient plans for the season.</p>
            </div>
          </Link>
          <Link to="/pest-control?crop=Paddy" className="monsoon-season">
            <CloudRain size={33} />
            <div>
              <h3>Monsoon Care</h3>
              <span>(Jun – Sep)</span>
              <p>Keep watch for pests and disease.</p>
            </div>
          </Link>
        </div>
      </article>
      <Link
        to="/crop-kit"
        className="advice-crop-kit-card"
        aria-label="Shop Crop Kits"
      >
        <img
          src="/storefront-assets/crop-kits-advice.webp"
          alt="Crop care bottles with green leaves"
          loading="lazy"
        />
        <div>
          <h2>Crop Kits</h2>
          <span>
            Shop Crop Kits <ArrowRight size={18} />
          </span>
        </div>
      </Link>
    </section>
  );
}
