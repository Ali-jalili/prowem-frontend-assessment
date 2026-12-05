/** @format */

import Skeleton from "@/components/Skeleton";
import { openDb } from "@/lib/db";
import localFont from "next/font/local";
import Image from "next/image";
import type { Locale } from "@/lib/api";
import EventCard from "./EventCard";
import EventListNextBtn from "./EventListNextBtn";
import EventsInteractive, {
  type EventItem,
  type EventMessages,
  type EventStatus,
} from "./EventsInteractive";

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

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:" + (process.env.PORT || 3000);

type EventsProps = {
  locale: Locale;
  status?: EventStatus | undefined;
};

type TranslationRow = {
  key: string;
  value: string;
};

export function EventsSkeleton() {
  return (
    <section
      className={`events events-skeleton ${bebasNeue.className}`}
      id="events"
      aria-busy="true"
      aria-label="Loading events"
    >
      <div className="events-inner">
        <div className="events-skeleton-heading" aria-hidden="true">
          <Skeleton style={{ height: "34px", width: "60%" }} />
        </div>
        <div className="events-skeleton-controls" aria-hidden="true">
          <div className="events-skeleton-tabs">
            <Skeleton style={{ height: "36px", width: "90px" }} />
            <Skeleton style={{ height: "36px", width: "90px" }} />
            <Skeleton style={{ height: "36px", width: "90px" }} />
            <Skeleton style={{ height: "36px", width: "90px" }} />
          </div>
          <div className="events-skeleton-view-all">
            <Skeleton
              style={{ height: "36px", width: "180px", borderRadius: "70px" }}
            />
          </div>
        </div>
        <div className="event-list events-skeleton-list" aria-hidden="true">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="event-card" style={{ display: "contents" }}>
              <div
                className="event-image-wrap"
                style={{ position: "relative" }}
              >
                <Skeleton
                  style={{
                    width: "100%",
                    height: "200px",
                    borderRadius: "8px",
                    display: "block",
                  }}
                />
              </div>
              <div className="event-body">
                <Skeleton className="events-skeleton-title" />
                <Skeleton className="events-skeleton-desc" />
                <Skeleton className="events-skeleton-desc" />
                <div className="event-meta" style={{ marginTop: "16px" }}>
                  <div className="event-meta-item">
                    <Skeleton
                      style={{
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                      }}
                    />
                    <Skeleton style={{ width: "80px", height: "16px" }} />
                  </div>
                  <div className="event-meta-item">
                    <Skeleton
                      style={{
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                      }}
                    />
                    <Skeleton style={{ width: "100px", height: "16px" }} />
                  </div>
                  <div className="event-meta-item">
                    <Skeleton
                      style={{
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                      }}
                    />
                    <Skeleton style={{ width: "80px", height: "16px" }} />
                  </div>
                </div>
                <div className="event-divider" />
                <div className="events-skeleton-cta">
                  <Skeleton
                    style={{
                      height: "44px",
                      width: "100%",
                      borderRadius: "70px",
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function Events({ locale, status }: EventsProps) {
  const db = openDb();
  let rows: TranslationRow[] = [];
  try {
    rows = db
      .prepare(
        "SELECT key, value FROM translations WHERE locale = ? AND key LIKE ?",
      )
      .all(locale, "events.%") as TranslationRow[];
  } finally {
    db.close();
  }

  const txt: Record<string, string> = {};
  for (let i = 0; i < rows.length; i++) {
    txt[rows[i].key] = rows[i].value;
  }

  const current = status || "all";

  let events: EventItem[] = [];
  let initialError = false;
  try {
    const res = await fetch(
      API + "/api/events?locale=" + locale + "&status=" + current,
      {
        next: { revalidate: 0 },
      },
    );
    if (res.ok) {
      const json = (await res.json()) as { success?: boolean; data?: unknown };
      if (json.success && Array.isArray(json.data)) {
        events = json.data as EventItem[];
      } else {
        initialError = true;
      }
    } else {
      initialError = true;
    }
  } catch {
    initialError = true;
  }

  const title1 = txt["events.title1"] || "Discover events";
  const title2 = txt["events.title2"] || "running on Prowem";
  const fallbackMessages: Record<Locale, EventMessages> = {
    en: {
      filterAll: "All events",
      filterLive: "Live",
      filterUpcoming: "Upcoming",
      filterCompleted: "Completed",
      viewAll: "View All Events",
      empty: "No events found.",
      loading: "Loading events...",
      error: "Events could not be loaded. Please try again.",
      retry: "Retry",
      more: "More detail",
      detailsUnavailable:
        "Full event details are not available yet. You can still review the event date, location, participating teams, and status here. Please check back soon for updates.",
      dismiss: "Dismiss notification",
    },
    de: {
      filterAll: "Alle Events",
      filterLive: "Live",
      filterUpcoming: "Demnächst",
      filterCompleted: "Abgeschlossen",
      viewAll: "Alle Events anzeigen",
      empty: "Keine Events gefunden.",
      loading: "Events werden geladen...",
      error: "Events konnten nicht geladen werden. Bitte versuche es erneut.",
      retry: "Erneut versuchen",
      more: "Mehr Details",
      detailsUnavailable:
        "Vollständige Eventdetails sind noch nicht verfügbar. Du kannst hier weiterhin Datum, Ort, teilnehmende Teams und Status prüfen. Bitte schau bald wieder vorbei.",
      dismiss: "Benachrichtigung schließen",
    },
    ar: {
      filterAll: "كل الفعاليات",
      filterLive: "مباشر",
      filterUpcoming: "قادمة",
      filterCompleted: "منتهية",
      viewAll: "عرض كل الفعاليات",
      empty: "لا توجد فعاليات.",
      loading: "جارٍ تحميل الفعاليات...",
      error: "تعذر تحميل الفعاليات. يرجى المحاولة مرة أخرى.",
      retry: "إعادة المحاولة",
      more: "تفاصيل أكثر",
      detailsUnavailable:
        "تفاصيل الفعالية الكاملة غير متاحة بعد. يمكنك هنا مراجعة تاريخ الفعالية وموقعها والفرق المشاركة وحالتها. يرجى العودة قريبًا للاطلاع على التحديثات.",
      dismiss: "إغلاق الإشعار",
    },
  };
  const fallback = fallbackMessages[locale];
  const messages: EventMessages = {
    filterAll: txt["events.filter.all"] || fallback.filterAll,
    filterLive: txt["events.filter.live"] || fallback.filterLive,
    filterUpcoming: txt["events.filter.upcoming"] || fallback.filterUpcoming,
    filterCompleted: txt["events.filter.completed"] || fallback.filterCompleted,
    viewAll: txt["events.view_all"] || fallback.viewAll,
    empty: txt["events.empty"] || fallback.empty,
    loading: txt["events.loading"] || fallback.loading,
    error: txt["events.error"] || fallback.error,
    retry: txt["events.retry"] || fallback.retry,
    more: txt["events.more"] || fallback.more,
    detailsUnavailable:
      txt["events.details_unavailable"] || fallback.detailsUnavailable,
    dismiss: txt["events.dismiss"] || fallback.dismiss,
  };
  const eventFiltersLabel =
    locale === "de"
      ? "Veranstaltungsfilter"
      : locale === "ar"
        ? "مرشحات الفعاليات"
        : "Event filters";

  return (
    <section
      className={`events ${bebasNeue.className}`}
      id="events"
      aria-labelledby="events-heading"
    >
      <div className="events-inner">
        <h2 className="events-heading" id="events-heading">
          <span>{title1}</span>
          <span className="events-heading-accent">{title2}</span>
        </h2>
        {false && (
          <>
        <div className={`events-controls ${ubuntuLight.className}`}>
          <nav className="events-tabs" aria-label={eventFiltersLabel}>
          </nav>
          <a
            href="?status=all#events"
            className={`events-view-all ${ubuntuBold.className}`}
          >
            <span>
              {txt["events.view_all"] ||
                (locale === "de"
                  ? "Alle Events anzeigen"
                  : locale === "ar"
                    ? "عرض كل الفعاليات"
                    : "View All Events")}
            </span>
            <Image
              src="/images/arrow-right.svg"
              alt="View all events"
              width={24}
              height={24}
            />
          </a>
        </div>
        <div className="event-list" role="list" id="event-list">
          {events.length == 0 && (
            <p className="events-empty">
              {txt["events.empty"] || "No events found."}
            </p>
          )}
          {events.map((ev) => (
            <EventCard
              key={ev.id || ev.slug}
              event={ev}
              moreText={txt["events.more"] || "More detail"}
              locale={locale}
            />
          ))}
        </div>
        {events.length > 0 && <EventListNextBtn locale={locale} />}
          </>
        )}
        <EventsInteractive
          locale={locale}
          initialStatus={current}
          initialEvents={events}
          initialError={initialError}
          messages={messages}
          eventFiltersLabel={eventFiltersLabel}
        />
      </div>
    </section>
  );
}
