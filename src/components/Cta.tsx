"use client";

import { getContentStatusMessage, useContent, t } from "@/lib/api";

export default function Cta({ locale }: any) {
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
    <div className="cta container">
      <img src="/images/cta-ball.png" className="cta-ball" />
      <h3 className="cta-eyebrow">{t(content, "cta.eyebrow", locale)}</h3>
      <h1 className="cta-title">{t(content, "cta.title", locale)}</h1>
      <p className="cta-text">{t(content, "cta.text", locale)}</p>
      <button className="btn-orange" tabIndex={5} onClick={() => (window.location.href = "/dashboard")}>
        {t(content, "cta.button", locale)}
      </button>
    </div>
  );
}
