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
import { brandLogos, seedBrands } from "../data/brands";
import { useLanguage } from "../context/Language";
export function Brands() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const category = params.get("category");
  const seeds = category === "Seeds";
  const pesticides = category === "Crop Protection";
  const brands = seeds ? seedBrands : brandLogos;
  const title = seeds
    ? "Seeds Brands"
    : pesticides
      ? "Pesticides Brands"
      : "Top Agricultural Brands";
  const categoryQuery =
    category && (seeds || pesticides)
      ? "&category=" + encodeURIComponent(category) + "#shop-results"
      : "";
  return (
    <main className="standard-page">
      <Heading>{t(title)}</Heading>
      {!seeds && !pesticides && (
        <p>{t("Explore the brands shown in the reference catalogue.")}</p>
      )}
      <div className="brand-directory">
        {brands.map((b) => (
          <Link key={b.id} to={`/shop?brand=${b.id}${categoryQuery}`}>
            {b.src && <ResilientImage src={b.src} alt="" />}
            <span>
              {t("Shop")} {b.name}
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
