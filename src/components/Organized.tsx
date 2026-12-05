/** @format */

"use client";

import { getContentStatusMessage, useContent, t } from "@/lib/api";
import type { Locale } from "@/lib/api";
import Skeleton from "@/components/Skeleton";
import Image from "next/image";
import Link from "next/link";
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

const ubuntuBold = localFont({
  src: "../app/fonts/Ubuntu-Bold.ttf",
  weight: "700",
  style: "normal",
});

function UnionGroup({ side }: { side: "left" | "right" }) {
  return (
    <span
      className={`organized-unions organized-unions-${side}`}
      aria-hidden="true"
    >
      {Array.from({ length: 3 }, (_, index) => (
        <Image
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

export default function Organized({ locale }: { locale: Locale }) {
  const contentState = useContent(locale);

  if (contentState.status === "loading") {
    return (
      <section
        className="organized organized-skeleton"
        aria-busy="true"
        aria-label={getContentStatusMessage(locale, "loading")}
      >
        <div className="organized-inner container">
          <div className="organized-heading">
            <div className="organized-skeleton-title" aria-hidden="true">
              <Skeleton style={{ height: "88px", width: "90%" }} />
              <Skeleton style={{ height: "88px", width: "55%" }} />
            </div>
            <Skeleton className="organized-skeleton-subtitle" />
          </div>
          <div
            className="organized-cards organized-skeleton-cards"
            aria-hidden="true"
          >
            <div className="organized-card">
              <div className="organized-card-icon organized-skeleton-icon">
                <Skeleton
                  style={{
                    height: "148px",
                    width: "148px",
                    borderRadius: "50%",
                  }}
                />
              </div>
              <div className="organized-card-copy">
                <Skeleton className="organized-skeleton-card-title" />
                <Skeleton className="organized-skeleton-card-desc" />
                <Skeleton className="organized-skeleton-card-desc" />
              </div>
            </div>
            <div className="organized-card">
              <div className="organized-card-icon organized-skeleton-icon">
                <Skeleton
                  style={{
                    height: "148px",
                    width: "148px",
                    borderRadius: "50%",
                  }}
                />
              </div>
              <div className="organized-card-copy">
                <Skeleton className="organized-skeleton-card-title" />
                <Skeleton className="organized-skeleton-card-desc" />
                <Skeleton className="organized-skeleton-card-desc" />
              </div>
            </div>
          </div>
        </div>
        <div className="organized-skeleton-cta" aria-hidden="true">
          <Skeleton />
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
  const title1 = t(content, "organized.title1", locale);
  const title2 = t(content, "organized.title2", locale);
  const mobileTitleWords = title1.trim().split(/\s+/);
  const mobileTitleLastWord = mobileTitleWords.pop() ?? title1;
  const mobileTitle1 = mobileTitleWords.join(" ");

  return (
    <section className="organized" aria-labelledby="organized-title">
      <div className="organized-inner container">
        <div className="organized-heading">
          <h2
            className={`section-title organized-title ${bebasNeue.className}`}
            id="organized-title"
          >
            <span className="organized-title-primary organized-title-desktop">
              {title1}
            </span>
            <span className="organized-title-secondary organized-title-desktop">
              <UnionGroup side="left" />
              <span className="organized-title-accent">{title2}</span>
              <UnionGroup side="right" />
            </span>
            <span className="organized-title-mobile" dir="auto">
              <span>{mobileTitle1}</span>
              <span>
                {mobileTitleLastWord}{" "}
                <span className="organized-title-accent">{title2}</span>
              </span>
            </span>
          </h2>
          <p
            className={`section-sub organized-subtitle ${ubuntuLight.className}`}
          >
            {t(content, "organized.subtitle", locale)}
          </p>
        </div>
        <div className="organized-cards">
          <article
            className="organized-card"
            style={{
              backdropFilter: "blur(150px)",
              WebkitBackdropFilter: "blur(150px)",
            }}
          >
            <span
              className="organized-card-icon organized-card-icon-users"
              aria-hidden="true"
            >
              <Image
                src="/images/Organized/cpu-charge.svg"
                alt=""
                width={148}
                height={148}
              />
            </span>
            <div className="organized-card-copy">
              <h3 className={`organized-card-title ${bebasNeue.className}`}>
                {t(content, "organized.ops.title", locale)}
              </h3>
              <p
                className={`organized-card-description ${ubuntuLight.className}`}
              >
                {t(content, "organized.ops.text", locale)}
              </p>
            </div>
          </article>
          <article
            className="organized-card"
            style={{
              backdropFilter: "blur(150px)",
              WebkitBackdropFilter: "blur(150px)",
            }}
          >
            <span
              className="organized-card-icon organized-card-icon-cpu"
              aria-hidden="true"
            >
              <Image
                src="/images/Organized/users.svg"
                alt=""
                width={148}
                height={148}
              />
            </span>
            <div className="organized-card-copy">
              <h3 className={`organized-card-title ${bebasNeue.className}`}>
                {t(content, "organized.tech.title", locale)}
              </h3>
              <p
                className={`organized-card-description ${ubuntuLight.className}`}
              >
                {t(content, "organized.tech.text", locale)}
              </p>
            </div>
          </article>
        </div>
      </div>
      <Link
        className={`organized-cta ${ubuntuBold.className}`}
        href="/dashboard"
      >
        <span>{t(content, "organized.cta", locale)}</span>
        <Image
          src="/images/arrow-right.svg"
          alt=""
          aria-hidden="true"
          width={24}
          height={24}
        />
      </Link>
    </section>
  );
}
