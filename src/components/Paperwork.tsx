"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import localFont from "next/font/local";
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

function isLocale(value: string): value is Locale {
  return value === "en" || value === "de" || value === "ar";
}

export default function Paperwork() {
  const pathname = usePathname();
  const routeLocale = pathname.split("/")[1];
  const locale: Locale = isLocale(routeLocale) ? routeLocale : "en";
  const contentState = useContent(locale);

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
