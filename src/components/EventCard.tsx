"use client";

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

const ubuntuRegular = localFont({
  src: "../app/fonts/Ubuntu-Light.ttf",
  weight: "400",
  style: "normal",
});

const ubuntuBold = localFont({
  src: "../app/fonts/Ubuntu-Bold.ttf",
  weight: "700",
  style: "normal",
});

const eventImageBySlug: Record<string, string> = {
  "winter-cup-2026": "/images/Events/winter-cup.png",
  "international-u17": "/images/Events/u17-event.png",
  "kleinfeld-wm-2026": "/images/Events/kleinfield.png",
  "socca-finals": "/images/Events/socca-finals.png",
};

function formatDate(date: string) {
  const value = new Date(date + "T12:00:00");
  if (Number.isNaN(value.getTime())) return date;
  return value.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).replace(/ /g, " ");
}

function formatTeams(teams: number) {
  return `${teams} Teams`;
}

export default function EventCard({ event, moreText, locale }: any) {
  const status = String(event.status || "upcoming").toLowerCase();
  const image = eventImageBySlug[event.slug] || event.image;
  const statusLabel = {
    upcoming: locale === "de" ? "Demnächst" : locale === "ar" ? "قادمة" : "Upcoming",
    live: locale === "de" ? "Live" : locale === "ar" ? "مباشر" : "Live",
    completed: locale === "de" ? "Abgeschlossen" : locale === "ar" ? "منتهية" : "Completed",
  }[status] || status;

  return (
    <article className="event-card" role="listitem">
      <div className="event-image-wrap">
        <img src={image} className="event-img" alt="" />
        <span className={`event-status event-status-${status} ${ubuntuRegular.className}`}>
          {statusLabel}
        </span>
      </div>
      <div className="event-body">
        <h3 className={`event-title ${bebasNeue.className}`}>{event.title}</h3>
        <p className={`event-desc ${ubuntuLight.className}`}>{event.description}</p>
        <div className="event-meta">
          <div className="event-meta-item">
            <img src="/images/Events/club.svg" alt="" width="20" height="20" />
            <span className={ubuntuLight.className}>{formatTeams(event.teams)}</span>
          </div>
          <div className="event-meta-item">
            <img src="/images/Events/Location.svg" alt="" width="20" height="20" />
            <span className={ubuntuLight.className}>{event.location}</span>
          </div>
          <div className="event-meta-item">
            <img src="/images/Events/Calendar 2.svg" alt="" width="20" height="20" />
            <span className={ubuntuLight.className}>{formatDate(event.start_date)}</span>
          </div>
        </div>
        <div className="event-divider" />
        <button
          type="button"
          className={`event-cta ${ubuntuBold.className}`}
          onClick={() => alert("Coming soon")}
        >
          <span>{moreText}</span>
          <img src="/images/Events/arrow-right.svg" alt="" width="24" height="24" />
        </button>
      </div>
    </article>
  );
}
