/** @format */

"use client";

import { getContentStatusMessage, useContent, t } from "@/lib/api";
import type { Locale } from "@/lib/api";
import Link from "next/link";
import Skeleton from "@/components/Skeleton";
import localFont from "next/font/local";

const bebasNeue = localFont({
  src: "../app/fonts/BebasNeue-Regular.ttf",
  weight: "400",
  style: "normal",
});

const heeboLight = localFont({
  src: "../app/fonts/heebo-hebrew-300-normal.woff",
  weight: "300",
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

export default function Cta({ locale }: { locale: Locale }) {
  const contentState = useContent(locale);

  if (contentState.status === "loading") {
    return (
      <section
        className="cta cta-skeleton"
        aria-busy="true"
        aria-label={getContentStatusMessage(locale, "loading")}
      >
        <div className="cta-content" aria-hidden="true">
          <div className="cta-skeleton-eyebrow">
            <Skeleton
              style={{ height: "48px", width: "266px", borderRadius: "4px" }}
            />
          </div>
          <div className="cta-skeleton-title">
            <Skeleton
              style={{ height: "80px", width: "100%", borderRadius: "4px" }}
            />
          </div>
          <div className="cta-skeleton-text">
            <Skeleton
              style={{ height: "24px", width: "90%", borderRadius: "4px" }}
            />
            <Skeleton
              style={{
                height: "24px",
                width: "70%",
                borderRadius: "4px",
                marginTop: "4px",
              }}
            />
          </div>
          <div className="cta-skeleton-button">
            <Skeleton
              style={{ height: "48px", width: "186px", borderRadius: "50px" }}
            />
          </div>
        </div>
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
  const title = t(content, "cta.title", locale);
  const englishLineBreak =
    locale === "en" ? title.toLowerCase().indexOf(" and ") : -1;
  const titleLines =
    englishLineBreak >= 0
      ? [
          title.slice(0, englishLineBreak + 1),
          title.slice(englishLineBreak + 1),
        ]
      : [title];
  const mobileTitleBreak =
    locale === "en" && titleLines.length > 1
      ? titleLines[1].lastIndexOf(" ")
      : -1;
  const buttonText = t(content, "cta.button", locale);

  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="cta-content">
        <span className={`cta-eyebrow ${heeboLight.className}`}>
          {t(content, "cta.eyebrow", locale)}
        </span>
        <h2
          id="cta-title"
          className={`cta-title ${bebasNeue.className}${titleLines.length > 1 ? " cta-title-lines" : ""}`}
        >
          {titleLines.map((line, index) => (
            <span key={index}>
              {index === 1 && mobileTitleBreak >= 0 ? (
                <>
                  {line.slice(0, mobileTitleBreak + 1)}
                  <br className="cta-mobile-break" />
                  {line.slice(mobileTitleBreak + 1)}
                </>
              ) : (
                line
              )}
            </span>
          ))}
        </h2>
        <p className={`cta-text ${ubuntuLight.className}`}>
          {t(content, "cta.text", locale)}
        </p>
        <Link
          className={`btn-orange cta-button ${ubuntuBold.className}`}
          href="/dashboard"
        >
          {buttonText}
        </Link>
      </div>
    </section>
  );
}
