"use client";

import { getContentStatusMessage, useContent, t } from "@/lib/api";

export default function Organized({ locale }: any) {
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

  return (
    <div className="organized" style={{ backgroundImage: "url(/images/organized-bg.png)" }}>
      <div className="organized-inner container">
        <h1 className="section-title" id="title">
          {t(content, "organized.title1", locale)}{" "}
          <span className="orange">
            {t(content, "organized.title2", locale)}
          </span>
        </h1>
        <p className="section-sub">
          {t(content, "organized.subtitle", locale)}
        </p>
        <div className="organized-cards">
          <div className="organized-card">
            <h2>{t(content, "organized.ops.title", locale)}</h2>
            <p>{t(content, "organized.ops.text", locale)}</p>
          </div>
          <div className="organized-card">
            <h2>{t(content, "organized.tech.title", locale)}</h2>
            <p>{t(content, "organized.tech.text", locale)}</p>
          </div>
        </div>
        <a className="btn-orange" onClick={() => alert("Thank you! We will contact you.")}>
          {t(content, "organized.cta", locale)} →
        </a>
      </div>
    </div>
  );
}
