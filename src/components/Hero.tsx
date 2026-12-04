/** @format */

"use client";

import { useEffect, type ReactNode } from "react";
import { getContentStatusMessage, useContent, t } from "@/lib/api";
import type { Locale } from "@/lib/api";
import { useIsMobile } from "@/lib/useIsMobile";
import localFont from "next/font/local";
import Skeleton from "@/components/Skeleton";

const icons = [
  "/images/Hero/Cup.svg",
  "/images/Hero/video.svg",
  "/images/Hero/Mobile%203.svg",
  "/images/Hero/Club.svg",
];

const bebasNeue = localFont({
  src: "../app/fonts/BebasNeue-Regular.ttf",
  weight: "400",
  style: "normal",
});
const turretRoad = localFont({
  src: "../app/fonts/TurretRoad-Light.ttf",
  weight: "300",
  style: "normal",
});
const heebo = localFont({
  src: "../app/fonts/heebo-hebrew-300-normal.woff",
  weight: "300",
  style: "normal",
});
const ubuntu = localFont({
  src: "../app/fonts/Ubuntu-Bold.ttf",
  weight: "700",
  style: "normal",
});
const plusJakartaSans = localFont({
  src: "../app/fonts/PlusJakartaSans-SemiBold.woff2",
  weight: "600",
  style: "normal",
});

type HeroProps = {
  locale: Locale;
};

function renderHeroTitle(title: string): ReactNode[] {
  let isOrange = false;

  // Interpret only the formatting tags used by the seeded title; other markup stays text.
  return title
    .split(/(<br\s*\/?>|<span\s+class=(?:"orange"|'orange')>|<\/span>)/gi)
    .map((part, index) => {
      if (/^<br\s*\/?>$/i.test(part)) {
        return <br key={index} />;
      }

      if (/^<span\s+class=(?:"orange"|'orange')>$/i.test(part)) {
        isOrange = true;
        return null;
      }

      if (/^<\/span>$/i.test(part)) {
        isOrange = false;
        return null;
      }

      if (!part) {
        return null;
      }

      return isOrange ? (
        <span className="orange" key={index}>
          {part}
        </span>
      ) : (
        part
      );
    });
}

export default function Hero({ locale }: HeroProps) {
  const contentState = useContent(locale);
  const content =
    contentState.status === "success" ? contentState.content : null;
  const isMobile = useIsMobile();

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".hero");
    const header = document.getElementById("header");

    if (!hero || !header) {
      return;
    }

    const handleScroll = () => {
      const y = window.scrollY;
      hero.style.backgroundPosition = `center ${y * 0.4}px`;
      header.style.boxShadow =
        y > 50 ? "0 2px 10px rgba(255,102,0,0.5)" : "none";
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="hero">
      <div className="hero-top container">
        <div className="hero-left">
          {content ? (
            <>
              <div
                className={`hero-title ${bebasNeue.className}`}
                id="title"
              >
                {renderHeroTitle(t(content, "hero.title", locale))}
              </div>
              <p className={`hero-sub ${turretRoad.className}`}>
                {isMobile
                  ? t(content, "hero.tagline", locale)
                  : t(content, "hero.subtitle", locale)}
              </p>
              <div className="hero-features" dir="ltr">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i}>
                    <div className={`hero-feature ${heebo.className}`}>
                      <img
                        className="hero-feature-icon"
                        src={icons[i - 1]}
                        alt=""
                      />
                      <span className="hero-feature-text">
                        {t(content, "hero.feature." + i, locale).replace(
                          / /g,
                          "\n",
                        )}
                      </span>
                    </div>
                    {i < 4 && <div className="hero-feature-divider" />}
                  </div>
                ))}
              </div>
              <div className="hero-buttons">
                <a
                  href="#events"
                  className={`btn-orange ${ubuntu.className}`}
                >
                  <span>{t(content, "hero.cta_primary", locale)}</span>
                  <span className="cta-arrow">→</span>
                </a>
                <span className={`link-white ${plusJakartaSans.className}`}>
                  {t(content, "hero.cta_secondary", locale)}
                </span>
              </div>
            </>
          ) : contentState.status === "loading" ? (
            <>
              <div
                className={`hero-title hero-title-skeleton ${bebasNeue.className}`}
                aria-hidden="true"
              >
                <Skeleton />
                <Skeleton />
              </div>
              <p
                className={`hero-sub hero-sub-skeleton ${turretRoad.className}`}
                aria-hidden="true"
              >
                <Skeleton />
                <Skeleton />
                <Skeleton />
              </p>
              <div
                className="hero-features hero-features-skeleton"
                dir="ltr"
                aria-hidden="true"
              >
                {icons.map((icon, index) => (
                  <div key={icon}>
                    <div className="hero-feature">
                      <img
                        className="hero-feature-icon"
                        src={icon}
                        alt=""
                      />
                      <span className="hero-feature-text hero-feature-text-skeleton">
                        <Skeleton />
                        <Skeleton />
                      </span>
                    </div>
                    {index < icons.length - 1 && (
                      <div className="hero-feature-divider" />
                    )}
                  </div>
                ))}
              </div>
              <div className="hero-buttons" aria-hidden="true">
                <div className="btn-orange hero-cta-skeleton">
                  <Skeleton />
                  <Skeleton className="cta-arrow-placeholder" />
                </div>
                <Skeleton className="link-white hero-secondary-skeleton" />
              </div>
            </>
          ) : (
            <div className="hero-content-error content-error" role="alert">
              {getContentStatusMessage(locale, "error")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
