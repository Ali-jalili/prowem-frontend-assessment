"use client";

import { useState } from "react";
import Image from "next/image";
import localFont from "next/font/local";
import type { Locale } from "@/lib/api";

type EventCardEvent = {
  id?: number | string;
  slug: string;
  status: string;
  image?: string | null;
  teams: number;
  location: string;
  title: string;
  description: string;
  start_date: string;
};

type EventCardProps = {
  event: EventCardEvent;
  moreText: string;
  detailsMessage: string;
  dismissText: string;
  locale: Locale;
};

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

const eventImageBySlug: Record<string, string> = {
  "winter-cup-2026": "/images/Events/winter-cup.png",
  "international-u17": "/images/Events/u17-event.png",
  "kleinfeld-wm-2026": "/images/Events/kleinfield.png",
  "socca-finals": "/images/Events/socca-finals.png",
};

const intlLocale: Record<Locale, string> = {
  en: "en-GB",
  de: "de-DE",
  ar: "ar",
};

function formatDate(date: string, locale: Locale) {
  const value = new Date(date + "T12:00:00");
  if (Number.isNaN(value.getTime())) return date;
  return value.toLocaleDateString(intlLocale[locale], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTeams(teams: number, locale: Locale) {
  const formattedCount = new Intl.NumberFormat(intlLocale[locale]).format(teams);
  const pluralCategory = new Intl.PluralRules(intlLocale[locale]).select(teams);
  const label = {
    en: pluralCategory === "one" ? "Team" : "Teams",
    de: pluralCategory === "one" ? "Team" : "Teams",
    ar:
      pluralCategory === "zero"
        ? "فرق"
        : pluralCategory === "one"
        ? "فريق"
        : pluralCategory === "two"
          ? "فريقان"
          : pluralCategory === "few"
            ? "فرق"
            : pluralCategory === "many"
              ? "فريقًا"
              : "فريق",
  }[locale];

  return `${formattedCount} ${label}`;
}

const fallbackEventImage = "/images/Events/image%2046.svg";

function getSafeImagePath(image: string | null | undefined) {
  if (!image || !image.startsWith("/images/") || image.startsWith("//")) {
    return fallbackEventImage;
  }

  try {
    const parsedImage = new URL(image, "https://local.invalid");
    if (
      parsedImage.origin !== "https://local.invalid" ||
      !parsedImage.pathname.startsWith("/images/") ||
      parsedImage.pathname.split("/").some((segment) => segment === "." || segment === "..")
    ) {
      return fallbackEventImage;
    }

    return `${parsedImage.pathname}${parsedImage.search}${parsedImage.hash}`;
  } catch {
    return fallbackEventImage;
  }
}

export default function EventCard({
  event,
  moreText,
  detailsMessage,
  dismissText,
  locale,
}: EventCardProps) {
  const [showDetailsNotice, setShowDetailsNotice] = useState(false);
  const status = String(event.status || "upcoming").toLowerCase();
  const image = getSafeImagePath(eventImageBySlug[event.slug] || event.image);
  const statusLabel = {
    upcoming: locale === "de" ? "Demnächst" : locale === "ar" ? "قادمة" : "Upcoming",
    live: locale === "de" ? "Live" : locale === "ar" ? "مباشر" : "Live",
    completed: locale === "de" ? "Abgeschlossen" : locale === "ar" ? "منتهية" : "Completed",
  }[status] || status;

  return (
    <article className="event-card" role="listitem">
      <div className="event-image-wrap">
        <Image
          src={image}
          className="event-img"
          alt=""
          fill
          sizes="(max-width: 700px) 316px, 33vw"
        />
        <span className={`event-status event-status-${status} ${ubuntuLight.className}`}>
          {statusLabel}
        </span>
      </div>
      <div className="event-body">
        <h3 className={`event-title ${bebasNeue.className}`}>{event.title}</h3>
        <p className={`event-desc ${ubuntuLight.className}`}>{event.description}</p>
        <div className="event-meta">
          <div className="event-meta-item">
            <Image src="/images/Events/club.svg" alt="" width={20} height={20} />
            <span className={ubuntuLight.className}>{formatTeams(event.teams, locale)}</span>
          </div>
          <div className="event-meta-item">
            <Image src="/images/Events/Location.svg" alt="" width={20} height={20} />
            <span className={ubuntuLight.className}>{event.location}</span>
          </div>
          <div className="event-meta-item">
            <Image src="/images/Events/Calendar 2.svg" alt="" width={20} height={20} />
            <span className={ubuntuLight.className}>{formatDate(event.start_date, locale)}</span>
          </div>
        </div>
        <div className="event-divider" />
        <button
          type="button"
          className={`event-cta ${ubuntuBold.className}`}
          onClick={() => setShowDetailsNotice(true)}
        >
          <span>{moreText}</span>
          <Image src="/images/arrow-right.svg" alt="" width={24} height={24} />
        </button>
      </div>
      {showDetailsNotice && (
        <div
          className="event-details-notice"
          role="status"
          aria-live="polite"
        >
          <p>{detailsMessage}</p>
          <button
            type="button"
            className="event-details-notice-dismiss"
            aria-label={dismissText}
            onClick={() => setShowDetailsNotice(false)}
          >
            {"\u00d7"}
          </button>
        </div>
      )}
    </article>
  );
}
