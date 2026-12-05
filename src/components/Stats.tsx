/** @format */

"use client";

import type { CSSProperties } from "react";
import { getContentStatusMessage, t, useContent } from "@/lib/api";
import type { Locale } from "@/lib/api";
import Skeleton from "@/components/Skeleton";
import localFont from "next/font/local";

const bebasNeue = localFont({
  src: "../app/fonts/BebasNeue-Regular.ttf",
  weight: "400",
  style: "normal",
});

type StatCard = {
  id: 1 | 2 | 3 | 4;
  color: string;
  numberWidth: number;
};

type StatCardStyle = CSSProperties & {
  "--stat-accent": string;
  "--stat-number-width": string;
};

const statCards: StatCard[] = [
  { id: 1, color: "#FF6249", numberWidth: 95 },
  {
    id: 2,
    color: "#18D96B",
    numberWidth: 95,
  },
  {
    id: 3,
    color: "#9F46FF",
    numberWidth: 212,
  },
  {
    id: 4,
    color: "#02ABFF",
    numberWidth: 189,
  },
];

const ellipses = [1, 2, 3, 4];

export default function Stats({ locale }: { locale: Locale }) {
  const contentState = useContent(locale);

  if (contentState.status === "loading") {
    return (
      <section
        className="stats stats-skeleton"
        aria-busy="true"
        aria-label={getContentStatusMessage(locale, "loading")}
      >
        {statCards.map((card) => (
          <article key={card.id} className="stat" aria-hidden="true">
            <div className="stats-skeleton-value">
              <Skeleton
                style={{
                  width: "60%",
                  height: "50px",
                  borderRadius: "4px",
                }}
              />
            </div>
            <div className="stats-skeleton-label">
              <Skeleton
                style={{
                  width: "80%",
                  height: "16px",
                  borderRadius: "4px",
                }}
              />
              <Skeleton
                style={{
                  width: "60%",
                  height: "16px",
                  borderRadius: "4px",
                  marginTop: "8px",
                }}
              />
            </div>
          </article>
        ))}
      </section>
    );
  }

  if (contentState.status === "error") {
    return (
      <div className="loading content-error container" role="alert">
        {getContentStatusMessage(locale, "error")}
      </div>
    );
  }

  const { content } = contentState;

  return (
    <section className="stats">
      {statCards.map((card) => (
        <article
          className="stat"
          key={card.id}
          style={
            {
              "--stat-accent": card.color,
              "--stat-number-width": `${(card.numberWidth / 365) * 100}cqi`,
            } as StatCardStyle
          }
        >
          <div className="stat-decoration" aria-hidden="true">
            <span className="stat-ring" />
            {ellipses.map((ellipse) => (
              <span
                className={`stat-ellipse stat-ellipse-${ellipse}`}
                key={`ellipse-${ellipse}`}
              />
            ))}
            <span className="stat-dot" />
          </div>
          <div className="stat-content">
            <div className={`stat-value ${bebasNeue.className}`}>
              {t(content, `stats.${card.id}.value`, locale)}
            </div>
            <h3 className={`stat-label ${bebasNeue.className}`}>
              {t(content, `stats.${card.id}.label`, locale)}
            </h3>
          </div>
        </article>
      ))}
    </section>
  );
}
