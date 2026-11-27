import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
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
export function NotFound() {
  const { t } = useLanguage();
  return (
    <main className="standard-page empty-state">
      <Sprout size={52} />
      <h1>{t("We couldn't find that page")}</h1>
      <p>{t("Head back to AgriStore to continue exploring.")}</p>
    </main>
  );
}
