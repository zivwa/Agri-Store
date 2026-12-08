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
export function SettingsPage() {
  const store = useStore();
  const [language, setLanguage] = useState(() =>
    readStore("language", "English"),
  );
  return (
    <main className="standard-page">
      <Heading>Farm Settings</Heading>
      <section className="panel">
        <label>
          Preferred Language
          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              writeStore("language", e.target.value);
              store.notify(
                "Language preference saved. Translated content needs to be connected.",
              );
            }}
          >
            {["English", "ಕನ್ನಡ", "తెలుగు", "हिंदी", "தமிழ்", "मराठी"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <p>
          Your farm profile, cart, wishlist and notes are saved on this browser.
        </p>
        <Link to="/my-farm" className="button green">
          Edit My Farm Profile
        </Link>
      </section>
    </main>
  );
}
