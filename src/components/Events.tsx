import EventCard from "./EventCard";
import { openDb } from "@/lib/db";
import localFont from "next/font/local";
import type { Locale } from "@/lib/api";

export type EventStatus = "all" | "live" | "upcoming" | "completed";

type EventData = {
  id: number | string;
  slug: string;
  status: Exclude<EventStatus, "all">;
  image: string;
  teams: number;
  location: string;
  start_date: string;
  title: string;
  description: string;
};

type TranslationRow = {
  key: string;
  value: string;
};

type EventsProps = {
  locale: Locale;
  status?: EventStatus;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEventData(value: unknown): value is EventData {
  if (!isRecord(value)) return false;

  return (
    (typeof value.id === "number" || typeof value.id === "string") &&
    typeof value.slug === "string" &&
    (value.status === "live" || value.status === "upcoming" || value.status === "completed") &&
    typeof value.image === "string" &&
    typeof value.teams === "number" &&
    typeof value.location === "string" &&
    typeof value.start_date === "string" &&
    typeof value.title === "string" &&
    typeof value.description === "string"
  );
}

function isEventApiResponse(
  value: unknown,
): value is { success: true; data: unknown[] } {
  return isRecord(value) && value.success === true && Array.isArray(value.data);
}

const bebasNeue = localFont({
  src: "../app/fonts/BebasNeue-Regular.ttf",
  weight: "400",
  style: "normal",
});

const ubuntuLight = localFont({
  src: "../app/fonts/Ubuntu-Light.ttf",
  weight: "300",
  style: "normal",
});

const ubuntuBold = localFont({
  src: "../app/fonts/Ubuntu-Bold.ttf",
  weight: "700",
  style: "normal",
});

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:" + (process.env.PORT || 3000);

export default async function Events({ locale, status }: EventsProps) {
  let rows: TranslationRow[] = [];
  const db = openDb();
  try {
    rows = db
      .prepare<[string, string], TranslationRow>(
        "SELECT key, value FROM translations WHERE locale = ? AND key LIKE ?",
      )
      .all(locale, "events.%");
  } finally {
    db.close();
  }

  const txt: Record<string, string> = {};
  for (let i = 0; i < rows.length; i++) {
    txt[rows[i].key] = rows[i].value;
  }

  const current: EventStatus = status ?? "all";

  let events: EventData[] = [];
  try {
    const query = new URLSearchParams({ locale, status: current });
    const res = await fetch(`${API}/api/events?${query}`, {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Events request failed with status ${res.status}.`);
    }

    const json: unknown = await res.json();
    if (!isEventApiResponse(json)) {
      throw new Error("Events response did not contain a valid event array.");
    }

    events = json.data.filter(isEventData);
  } catch (error: unknown) {
    console.error("Events could not be loaded.", error);
  }

  const title1 = txt["events.title1"] || "Discover events";
  const title2 = txt["events.title2"] || "running on Prowem";
  const eventFiltersLabel = {
    en: "Event filters",
    de: "Veranstaltungsfilter",
    ar: "مرشحات الفعاليات",
  }[locale];

  return (
    <section className={`events ${bebasNeue.className}`} id="events" aria-labelledby="events-heading">
      <div className="events-inner">
        <h2 className="events-heading" id="events-heading">
          <span>{title1}</span>
          <span className="events-heading-accent">{title2}</span>
        </h2>
        <div className={`events-controls ${ubuntuLight.className}`}>
          <nav className="events-tabs" aria-label={eventFiltersLabel}>
            <a href="?status=all#events" className={current == "all" ? "events-tab events-tab-active" : "events-tab"}>
              {txt["events.filter.all"] || "All Events"}
            </a>
            <a href="?status=live#events" className={current == "live" ? "events-tab events-tab-active" : "events-tab"}>
              {txt["events.filter.live"] || "Live"}
            </a>
            <a href="?status=upcoming#events" className={current == "upcoming" ? "events-tab events-tab-active" : "events-tab"}>
              {txt["events.filter.upcoming"] || "Upcoming"}
            </a>
            <a href="?status=completed#events" className={current == "completed" ? "events-tab events-tab-active" : "events-tab"}>
              {txt["events.filter.completed"] || "Completed"}
            </a>
          </nav>
          <a href="?status=all#events" className={`events-view-all ${ubuntuBold.className}`}>
            <span>{txt["events.view_all"] || (locale === "de" ? "Alle Veranstaltungen" : "View All Events")}</span>
            <img src="/images/arrow-right.svg" alt="" width="24" height="24" />
          </a>
        </div>
        <div className="event-list" role="list">
          {events.length == 0 && <p className="events-empty">{txt["events.empty"] || "No events found."}</p>}
          {events.map((ev) => (
            <EventCard
              key={ev.id || ev.slug}
              event={ev}
              moreText={txt["events.more"] || "More detail"}
              locale={locale}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
