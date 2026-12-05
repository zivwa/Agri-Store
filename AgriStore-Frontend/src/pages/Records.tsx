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
export function Records() {
  const store = useStore();
  const [notes, setNotes] = useState(() =>
    readStore<{ id: string; date: string; text: string }[]>("records", []),
  );
  return (
    <main className="standard-page">
      <Heading>My Fields & Records</Heading>
      <section className="panel">
        <h2>
          {store.farm.crop} · {store.farm.acreage}
        </h2>
        <p>
          {store.farm.location} · Sown {store.farm.sowingDate} ·{" "}
          {store.farm.stage} stage
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const next = [
              {
                id: crypto.randomUUID(),
                date: new Date().toLocaleDateString("en-IN"),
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
            Farm Note
            <textarea
              required
              name="note"
              placeholder="Record an observation, irrigation or farm activity."
            />
          </label>
          <button className="button green">Save Note</button>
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
              Delete
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
