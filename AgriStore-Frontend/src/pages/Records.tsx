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
export function Records() {
  const store = useStore();
  const { t, language } = useLanguage();
  const [notes, setNotes] = useState(() =>
    readStore<{ id: string; date: string; text: string }[]>("records", []),
  );
  return (
    <main className="standard-page">
      <Heading>My Fields & Records</Heading>
      <section className="panel">
        <h2>
          {t(store.farm.crop)} · {t(store.farm.acreage)}
        </h2>
        <p>
          {t(store.farm.location)} · {t("Sown")} {store.farm.sowingDate} ·{" "}
          {t(store.farm.stage)} {t("stage")}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const next = [
              {
                id: crypto.randomUUID(),
                date: new Date().toLocaleDateString(
                  language === "hi" ? "hi-IN" : "en-IN",
                ),
                text: String(data.get("note")),
              },
              ...notes,
            ];
            setNotes(next);
            writeStore("records", next);
            e.currentTarget.reset();
          }}
        >
          <label>
            {t("Farm Note")}
            <textarea
              required
              name="note"
              placeholder={t("Record an observation, irrigation or farm activity.")}
            />
          </label>
          <button className="button green">{t("Save Note")}</button>
        </form>
        {notes.map((n) => (
          <article className="record-note" key={n.id}>
            <small>{n.date}</small>
            <p>{n.text}</p>
            <button
              className="text-button"
              onClick={() => {
                const next = notes.filter((x) => x.id !== n.id);
                setNotes(next);
                writeStore("records", next);
              }}
            >
              {t("Delete")}
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
