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
export function Account() {
  const { t } = useLanguage();
  const [register, setRegister] = useState(false),
    [message, setMessage] = useState("");
  return (
    <main className="standard-page account-page">
      <section className="panel">
        <UserRound size={38} />
        <h1>
          {t(register ? "Create Your AgriStore Account" : "Sign In to AgriStore")}
        </h1>
        <p>{t("Manage orders, your farm and saved products.")}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(
              t("Your form is valid. Authentication is awaiting backend integration; you have not been signed in."),
            );
          }}
        >
          {register && (
            <label>
              {t("Full Name")}
              <input required autoComplete="name" />
            </label>
          )}
          <label>
            {t("Email Address")}
            <input required type="email" autoComplete="email" />
          </label>
          <label>
            {t("Password")}
            <input
              required
              type="password"
              minLength={8}
              autoComplete={register ? "new-password" : "current-password"}
            />
          </label>
          <button className="button green">
            {t(register ? "Create Account" : "Sign In")}
          </button>
        </form>
        {message && (
          <p role="status" className="info-notice">
            {message}
          </p>
        )}
        <button
          className="text-button"
          onClick={() => {
            setRegister(!register);
            setMessage("");
          }}
        >
          {register
            ? t("Already have an account? Sign In")
            : t("New to AgriStore? Register")}
        </button>
        <p className="muted">{t("Passwords are not stored by this preview.")}</p>
      </section>
    </main>
  );
}
