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
interface Event {
  id: string;
  date: string;
  title: string;
  done: boolean;
}
export function Calendar() {
  const store = useStore();
  const { t, language } = useLanguage();
  const [events, setEvents] = useState(() =>
    readStore<Event[]>("calendar", []),
  );
  function save(next: Event[]) {
    setEvents(next);
    writeStore("calendar", next);
  }
  return (
    <main className="standard-page">
      <Heading>Crop Calendar</Heading>
      <p>
        {t("Plan farm activities for")} {t(store.farm.crop)}.{" "}
        {t("Reminders are saved on this device.")}
      </p>
      <div className="calendar-layout">
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            save([
              ...events,
              {
                id: crypto.randomUUID(),
                date: String(data.get("date")),
                title: String(data.get("title")),
                done: false,
              },
            ]);
            e.currentTarget.reset();
            store.notify(t("Calendar activity added."));
          }}
        >
          <h2>
            <CalendarDays />
            {t("Add Farm Activity")}
          </h2>
          <label>
            {t("Activity")}
            <input
              name="title"
              required
              placeholder={t("e.g. Monitor crop health")}
            />
          </label>
          <label>
            {t("Date")}
            <input name="date" required type="date" />
          </label>
          <button className="button green">
            <Plus size={16} />
            {t("Add Activity")}
          </button>
          <small>
            {t("Browser notifications and SMS reminders need backend integration.")}
          </small>
        </form>
        <section className="panel">
          <h2>{t("Upcoming Activities")}</h2>
          {events.length ? (
            events
              .slice()
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((event) => (
                <div className="calendar-event" key={event.id}>
                  <input
                    type="checkbox"
                    aria-label={t("Complete") + " " + event.title}
                    checked={event.done}
                    onChange={() =>
                      save(
                        events.map((x) =>
                          x.id === event.id ? { ...x, done: !x.done } : x,
                        ),
                      )
                    }
                  />
                  <div>
                    <b className={event.done ? "done" : ""}>{event.title}</b>
                    <p>
                      {new Date(event.date + "T12:00:00").toLocaleDateString(
                        language === "hi" ? "hi-IN" : "en-IN",
                        { day: "numeric", month: "long", year: "numeric" },
                      )}
                    </p>
                  </div>
                  <button
                    aria-label={t("Delete activity")}
                    onClick={() =>
                      save(events.filter((x) => x.id !== event.id))
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))
          ) : (
            <p>
              {t("No activities yet. Add a date and activity to create your farm plan.")}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
