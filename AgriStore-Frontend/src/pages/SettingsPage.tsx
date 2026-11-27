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
import { useLanguage } from "../context/Language";
export function SettingsPage() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <main className="standard-page">
      <Heading>{t("Farm Settings")}</Heading>
      <section className="panel">
        <label>
          {t("Preferred Language")}
          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value === "hi" ? "hi" : "en");
            }}
          >
            <option value="en">English</option>
            <option value="hi">हिंदी</option>
          </select>
        </label>
        <p>{t("Your farm profile, cart, wishlist and notes are saved on this browser.")}</p>
        <Link to="/my-farm" className="button green">
          {t("Edit My Farm Profile")}
        </Link>
      </section>
    </main>
  );
}
