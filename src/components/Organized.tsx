"use client";

import { getContentStatusMessage, useContent, t } from "@/lib/api";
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

function UnionGroup({ side }: { side: "left" | "right" }) {
  return (
    <span className={`organized-unions organized-unions-${side}`} aria-hidden="true">
      {Array.from({ length: 3 }, (_, index) => (
        <img
          key={index}
          className="organized-union"
          src="/images/Organized/Union.svg"
          alt=""
          width="36"
          height="36"
        />
      ))}
    </span>
  );
}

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
    <section className="organized" aria-labelledby="organized-title">
      <div className="organized-inner container">
        <div className="organized-heading">
          <h2 className={`section-title organized-title ${bebasNeue.className}`} id="organized-title">
            <span className="organized-title-primary">
              {t(content, "organized.title1", locale)}
            </span>
            <span className="organized-title-secondary">
              <UnionGroup side="left" />
              <span className="organized-title-accent">
                {t(content, "organized.title2", locale)}
              </span>
              <UnionGroup side="right" />
            </span>
          </h2>
          <p className={`section-sub organized-subtitle ${ubuntuLight.className}`}>
            {t(content, "organized.subtitle", locale)}
          </p>
        </div>
      </div>
    </section>
  );
}
