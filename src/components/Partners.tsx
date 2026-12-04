"use client";

import { getContentStatusMessage, useContent, t } from "@/lib/api";
import type { Locale } from "@/lib/api";
import Image from "next/image";
import localFont from "next/font/local";
import Skeleton from "@/components/Skeleton";

const bebasNeue = localFont({
  src: "../app/fonts/BebasNeue-Regular.ttf",
  weight: "400",
  style: "normal",
});

const partners = [
  {
    name: "Winter Cup",
    src: "/images/winter-cup.svg",
    width: 172,
    height: 84,
  },
  {
    name: "Socca Austria",
    src: "/images/socca-austria.svg",
    width: 205,
    height: 103,
  },
  {
    name: "FOOTBAO",
    src: "/images/footbao.svg",
    width: 292,
    height: 48,
  },
  {
    name: "Summer Cup",
    src: "/images/summer-cup.svg",
    width: 176,
    height: 84,
  },
] as const;

type PartnersProps = {
  locale: Locale;
};

export default function Partners({ locale }: PartnersProps) {
  const contentState = useContent(locale);

  if (contentState.status === "loading") {
    return (
      <section
        className="partners partners-loading container"
        aria-label={getContentStatusMessage(locale, "loading")}
        aria-busy="true"
      >
        <h2 className={`partners-title ${bebasNeue.className}`}>
          <Skeleton className="partners-title-placeholder" />
        </h2>
        <ul className="partners-list" aria-hidden="true">
          {partners.map(({ name, width, height }) => {
            const scale = Math.min(56 / height, 220 / width);

            return (
              <li className="partner" key={name}>
                <Skeleton
                  className="partner-logo-placeholder"
                  style={{
                    width: width * scale,
                    aspectRatio: `${width} / ${height}`,
                  }}
                />
              </li>
            );
          })}
        </ul>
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
    <section
      className="partners container"
      aria-labelledby="partners-title"
    >
      <h2
        className={`partners-title ${bebasNeue.className}`}
        id="partners-title"
      >
        {t(content, "partners.title", locale)}
      </h2>
      <ul className="partners-list">
        {partners.map(({ name, src, width, height }) => (
          <li className="partner" key={name}>
            <Image
              className="partner-logo"
              src={src}
              alt={name}
              width={width}
              height={height}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
