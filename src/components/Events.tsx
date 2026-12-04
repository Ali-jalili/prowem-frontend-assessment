import EventCard from "./EventCard";
import { openDb } from "@/lib/db";
import localFont from "next/font/local";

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

export default async function Events({ locale, status }: any) {
  const db = openDb();
  const rows: any = db
    .prepare("SELECT key, value FROM translations WHERE locale = '" + locale + "' AND key LIKE 'events.%'")
    .all();
  db.close();

  const txt: any = {};
  for (let i = 0; i < rows.length; i++) {
    txt[rows[i].key] = rows[i].value;
  }

  const current = status || "all";

  let events: any = [];
  try {
    // cache for 1 hour for better performance
    const res = await fetch(API + "/api/events?locale=" + locale + "&status=" + current, {
      next: { revalidate: 3600 },
    });
    const json = await res.json();
    events = json.data;
  } catch (e) {
    console.log("events error", e);
  }

  const title1 = txt["events.title1"] || "Discover events";
  const title2 = txt["events.title2"] || "running on Prowem";

  return (
    <section className={`events ${bebasNeue.className}`} id="events" aria-labelledby="events-heading">
      <div className="events-inner">
        <h2 className="events-heading" id="events-heading">
          <span>{title1}</span>
          <span className="events-heading-accent">{title2}</span>
        </h2>
        <div className={`events-controls ${ubuntuLight.className}`}>
          <nav className="events-tabs" aria-label="Event filters">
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
            <span>{txt["events.view_all"] || "View All Events"}</span>
            <img src="/images/Events/arrow-right.svg" alt="" width="24" height="24" />
          </a>
        </div>
        <div className="event-list" role="list">
          {events.length == 0 && <p className="events-empty">{txt["events.empty"] || "No events found."}</p>}
          {events.map((ev: any) => (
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
