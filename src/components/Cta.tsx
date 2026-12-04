"use client";

import { getContentStatusMessage, useContent, t } from "@/lib/api";
import type { Locale } from "@/lib/api";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const contentState = useContent(locale);

  if (contentState.status === "loading") {
    return (
      <div className="loading container">
        {getContentStatusMessage(locale, "loading")}
      </div>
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
  const buttonText =
    locale === "en" ? "Get started Now" : t(content, "cta.button", locale);

  return (
    <section className="cta" aria-labelledby="cta-title">
      <div className="cta-content">
        <h3 className={`cta-eyebrow ${heeboLight.className}`}>
          {t(content, "cta.eyebrow", locale)}
        </h3>
        <h1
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
        </h1>
        <p className={`cta-text ${ubuntuLight.className}`}>
          {t(content, "cta.text", locale)}
        </p>
        <button
          className={`btn-orange cta-button ${ubuntuBold.className}`}
          tabIndex={5}
          onClick={() => router.push("/dashboard")}
        >
          {buttonText}
        </button>
      </div>
    </section>
  );
}
