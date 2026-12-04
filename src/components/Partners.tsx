"use client";

import { getContentStatusMessage, useContent, t } from "@/lib/api";

const partners = ["WINTER CUP", "SOCCA AUSTRIA", "FOOTBAO", "SUMMER CUP"];

export default function Partners({ locale }: any) {
  const contentState = useContent(locale);

  if (contentState.status === "loading") {
    return (
      <div className="loading">
        {getContentStatusMessage(locale, "loading")}
      </div>
    );
  }

  if (contentState.status === "error") {
    return (
      <div className="loading content-error" role="alert">
        {getContentStatusMessage(locale, "error")}
      </div>
    );
  }

  const { content } = contentState;

  return (
    <div className="partners">
      <h1 className="partners-title">
        {t(content, "partners.title", locale)}
      </h1>
      <div className="partners-list">
        {partners.map((p) => (
          <div className="partner" key={Math.random()}>
            {p}
          </div>
        ))}
      </div>
    </div>
  );
}
