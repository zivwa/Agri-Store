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
export function Information() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const app = pathname === "/app",
    policies = pathname === "/policies";
  return (
    <main className="standard-page">
      <Heading>
        {app
          ? t("Get the AgriStore App")
          : policies
            ? t("Policies & Information")
            : t("About AgriStore")}
      </Heading>
      <section className="panel">
        <h1>
          {app
            ? t("Your farm companion, on the go")
            : policies
              ? t("Policy content awaiting approval")
              : t("Better Crops. Healthier Tomorrow.")}
        </h1>
        <p>
          {app
            ? t("Coming soon.")
            : policies
              ? t("Shipping, returns, privacy, refund and terms documents must be approved by the business before this frontend is launched. No draft policy is represented here as an active agreement.")
              : t("AgriStore brings farm inputs, crop guidance and tools into one place. This frontend follows the client supplied design references.")}
        </p>
        <Link className="button green" to="/support">
          {t("Contact AgriStore")}
        </Link>
      </section>
    </main>
  );
}
