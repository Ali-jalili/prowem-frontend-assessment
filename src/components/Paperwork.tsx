"use client";

import Image from "next/image";
import localFont from "next/font/local";
import Skeleton from "@/components/Skeleton";
import {
  getContentStatusMessage,
  t,
  useContent,
  type Locale,
} from "@/lib/api";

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

const plusJakartaSans = localFont({
  src: "../app/fonts/PlusJakartaSans-SemiBold.woff2",
  weight: "600",
  style: "normal",
});

type PaperworkProps = {
  locale: Locale;
};

export default function Paperwork({ locale }: PaperworkProps) {
  const contentState = useContent(locale);

  if (contentState.status === "loading") {
    return (
      <section
        className="paperwork paperwork-skeleton"
        id="lifecycle"
        aria-busy="true"
      >
        <div className="paperwork-inner container">
          <header className="paperwork-heading">
            <div
              className={`paperwork-title paperwork-skeleton-title ${bebasNeue.className}`}
              aria-hidden="true"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "1.92em",
              }}
            >
              <Skeleton
                className="paperwork-skeleton-title-line paperwork-skeleton-title-line-primary"
                style={{ width: "82%", height: "0.6em", marginBottom: "0.18em" }}
              />
              <Skeleton
                className="paperwork-skeleton-title-line paperwork-skeleton-title-line-accent"
                style={{ width: "68%", height: "0.6em" }}
              />
            </div>
            <div
              className={`paperwork-description paperwork-skeleton-description ${ubuntuLight.className}`}
              aria-hidden="true"
              style={{ display: "flex", flexDirection: "column", gap: 6 }}
            >
              <Skeleton
                className="paperwork-skeleton-description-line"
                style={{ width: "100%", height: "1em" }}
              />
              <Skeleton
                className="paperwork-skeleton-description-line"
                style={{ width: "76%", height: "1em", margin: "0 auto" }}
              />
            </div>
          </header>

          <div
            className="paperwork-comparison paperwork-skeleton-comparison"
            dir="ltr"
            aria-hidden="true"
          >
            <figure className="paperwork-item paperwork-skeleton-item">
              <Skeleton
                className="paperwork-label paperwork-label-without paperwork-skeleton-label paperwork-skeleton-label-without"
                style={{ background: "rgba(228, 228, 228, 0.2)" }}
              />
              <Skeleton
                className="paperwork-skeleton-image"
                style={{
                  width: "100%",
                  aspectRatio: "660 / 445",
                  borderRadius: 0,
                }}
              />
            </figure>

            <div className="paperwork-arrow paperwork-skeleton-arrow">
              <Skeleton
                className="paperwork-skeleton-arrow-line"
                style={{ width: 72, height: 6 }}
              />
            </div>

            <figure className="paperwork-item paperwork-skeleton-item">
              <Skeleton
                className="paperwork-label paperwork-label-with paperwork-skeleton-label paperwork-skeleton-label-with"
                style={{ background: "rgba(228, 228, 228, 0.2)" }}
              />
              <Skeleton
                className="paperwork-skeleton-image"
                style={{
                  width: "100%",
                  aspectRatio: "660 / 445",
                  borderRadius: 0,
                }}
              />
            </figure>
          </div>
        </div>
      </section>
    );
  }

  if (contentState.status !== "success") {
    const isError = contentState.status === "error";

    return (
      <section
        className="paperwork paperwork--status"
        id="lifecycle"
        aria-busy={!isError}
      >
        <p
          className={`paperwork-status${isError ? " content-error" : ""}`}
          role={isError ? "alert" : undefined}
          aria-live={isError ? undefined : "polite"}
        >
          {getContentStatusMessage(locale, isError ? "error" : "loading")}
        </p>
      </section>
    );
  }

  const { content } = contentState;
  const withoutLabel = t(content, "paperwork.without", locale);
  const withLabel = t(content, "paperwork.with", locale);

  return (
    <section
      className="paperwork"
      id="lifecycle"
      aria-labelledby="paperwork-title"
    >
      <div className="paperwork-inner container">
        <header className="paperwork-heading">
          <h2 className={`paperwork-title ${bebasNeue.className}`} id="paperwork-title">
            <span className="paperwork-title-line" dir="auto">
              {t(content, "paperwork.title1", locale)}
            </span>
            <span
              className="paperwork-title-line paperwork-title-accent"
              dir="auto"
            >
              <span className="paperwork-title-quote" aria-hidden="true">
                “
              </span>
              {t(content, "paperwork.title2", locale)}
              <span className="paperwork-title-quote" aria-hidden="true">
                ”
              </span>
            </span>
          </h2>
          <p className={`paperwork-description ${ubuntuLight.className}`}>
            {t(content, "paperwork.subtitle", locale)}
          </p>
        </header>

        <div className="paperwork-comparison" dir="ltr">
          <figure className="paperwork-item">
            <figcaption
              className={`paperwork-label paperwork-label-without ${bebasNeue.className}`}
              dir="auto"
            >
              {withoutLabel}
            </figcaption>
            <Image
              src="/images/Prowem/without-prowem.png"
              alt={withoutLabel}
              width={660}
              height={445}
              sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1519px) 45vw, 660px"
            />
          </figure>

          <div className="paperwork-arrow" aria-hidden="true">
            <svg viewBox="0 0 64 32" focusable="false">
              <path d="M3 16h52M43 4l12 12-12 12" />
            </svg>
          </div>

          <figure className="paperwork-item">
            <figcaption
              className={`paperwork-label paperwork-label-with ${plusJakartaSans.className}`}
              dir="auto"
            >
              {withLabel}
            </figcaption>
            <Image
              src="/images/Prowem/with-prowem.png"
              alt={withLabel}
              width={660}
              height={445}
              sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1519px) 45vw, 660px"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
