/** @format */

"use client";

import { useState } from "react";
import { useContent, t } from "@/lib/api";
import type { Locale } from "@/lib/api";
import Skeleton from "@/components/Skeleton";
import Image from "next/image";
import localFont from "next/font/local";

const serviceCards = [
  {
    id: 1,
    accent: "event",
    icon: "/images/Servies/Cup%20services.svg",
    media: "/images/Events/kleinfield.png",
  },
  {
    id: 2,
    accent: "streaming",
    icon: "/images/Servies/video%20serviese.svg",
    media: "/images/Events/socca-finals.png",
  },
  {
    id: 3,
    accent: "social",
    icon: "/images/Servies/Mobile%20servies.svg",
    media: "/images/Prowem/with-prowem.png",
  },
  {
    id: 4,
    accent: "club",
    icon: "/images/Servies/Club%20serviese.svg",
    media: "/images/Organized/BG-desktop.png",
  },
] as const;

type ServiceId = (typeof serviceCards)[number]["id"];

type ServicesProps = {
  locale: Locale;
};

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

export default function Services({ locale }: ServicesProps) {
  const [activeServiceId, setActiveServiceId] = useState<ServiceId>(2);
  const contentState = useContent(locale);

  if (contentState.status !== "success") {
    return (
      <section
        className="services container services-skeleton"
        id="services"
        aria-busy={contentState.status === "loading"}
      >
        <div className="services-heading">
          <div className="services-heading-art" aria-hidden="true">
            <Image
              src="/images/group%20logo.svg"
              alt=""
              width={849}
              height={569}
            />
          </div>
          <div
            className={`services-heading-title services-skeleton-title ${bebasNeue.className}`}
            aria-hidden="true"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.2em",
              width: "100%",
              minHeight: "1.96em",
            }}
          >
            <Skeleton
              className="services-skeleton-title-line services-skeleton-title-line-primary"
              style={{ width: "58%", height: "0.6em" }}
            />
            <Skeleton
              className="services-skeleton-title-line services-skeleton-title-line-accent"
              style={{ width: "76%", height: "0.6em" }}
            />
          </div>
          <div
            className="services-heading-description services-skeleton-description"
            aria-hidden="true"
          >
            <Skeleton
              className="services-skeleton-description-line"
              style={{ width: "100%", height: 17 }}
            />
          </div>
        </div>
        <div
          className="services-list services-skeleton-list"
          aria-hidden="true"
        >
          {serviceCards.map((service) => {
            const isActive = service.id === 2;

            return (
              <article
                className={`service-card service-card--${service.accent}${
                  isActive ? " is-active" : ""
                } services-skeleton-card`}
                key={service.id}
              >
                <div className="service-card-trigger services-skeleton-card-trigger">
                  <Skeleton
                    className="service-card-number services-skeleton-number"
                    style={{ width: "58%", height: "0.85em" }}
                  />
                  <div
                    className="service-card-header services-skeleton-card-header"
                  >
                    <span className="service-icon services-skeleton-icon-wrap">
                      <Skeleton
                        className="services-skeleton-icon"
                        style={{ width: 44, height: 44 }}
                      />
                    </span>
                    <span
                      className="service-card-heading services-skeleton-card-heading"
                    >
                      <Skeleton
                        className="service-card-title services-skeleton-card-title"
                        style={{ width: "88%", height: "0.95em" }}
                      />
                      <Skeleton
                        className="services-skeleton-underline"
                        style={{ width: 24, height: 1, marginTop: 8 }}
                      />
                    </span>
                    <span className="service-card-arrow services-skeleton-arrow">
                      <Skeleton
                        className="services-skeleton-arrow-line"
                        style={{ width: 10, height: 1 }}
                      />
                    </span>
                  </div>
                  <div
                    className="service-card-description services-skeleton-card-description"
                  >
                    <Skeleton
                      className="services-skeleton-description-line"
                      style={{ width: "100%", height: "1.35em" }}
                    />
                    <Skeleton
                      className="services-skeleton-description-line"
                      style={{ width: "86%", height: "1.35em", marginTop: 6 }}
                    />
                    <Skeleton
                      className="services-skeleton-description-line"
                      style={{ width: "72%", height: "1.35em", marginTop: 6 }}
                    />
                  </div>
                </div>
                <div
                  className="service-card-expanded-content services-skeleton-expanded"
                  aria-hidden="true"
                />
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  const { content } = contentState;
  const items = serviceCards.map((service) => ({
    ...service,
    num: String(service.id).padStart(2, "0"),
    title: t(content, `services.${service.id}.title`, locale),
    text: t(content, `services.${service.id}.text`, locale),
  }));

  return (
    <section
      className="services container"
      id="services"
      aria-labelledby="services-title"
    >
      <div className="services-heading">
        <div className="services-heading-art" aria-hidden="true">
          <Image
            src="/images/group%20logo.svg"
            alt=""
            width={849}
            height={569}
          />
        </div>
        <h2
          className={`services-heading-title ${bebasNeue.className}`}
          id="services-title"
        >
          <span>{t(content, "services.title1", locale)}</span>

          <span className="services-heading-accent">
            {t(content, "services.title2", locale)}
          </span>
        </h2>
        <p className={`services-heading-description ${ubuntuLight.className}`}>
          {t(content, "services.subtitle", locale)}
        </p>
      </div>
      <div className="services-list">
        {items.map((item) => {
          const isActive = activeServiceId === item.id;
          const headingId = `service-heading-${item.id}`;
          const descriptionId = `service-description-${item.id}`;

          return (
            <article
              className={`service-card service-card--${item.accent}${
                isActive ? " is-active" : ""
              }`}
              key={item.id}
            >
              <button
                className="service-card-trigger"
                type="button"
                aria-labelledby={headingId}
                aria-describedby={descriptionId}
                aria-pressed={isActive}
                onClick={() => setActiveServiceId(item.id)}
              >
                <span className={`service-card-number ${bebasNeue.className}`}>
                  {item.num}
                </span>
                <span className="service-card-header">
                  <span className="service-icon" aria-hidden="true">
                    <Image src={item.icon} alt="" width={44} height={44} />
                  </span>
                  <span className="service-card-heading">
                    <h3
                      className={`service-card-title ${bebasNeue.className}`}
                      id={headingId}
                      style={{ margin: 0 }}
                    >
                      {item.title}
                    </h3>
                    <span
                      className="service-card-underline"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="service-card-arrow" aria-hidden="true">
                    <svg viewBox="0 0 16 16" focusable="false">
                      <path d="M3 8h9M8 4l4 4-4 4" />
                    </svg>
                  </span>
                </span>
                <span
                  className={`service-card-description ${ubuntuLight.className}`}
                  id={descriptionId}
                >
                  {item.text}
                </span>
              </button>
              <div className="service-card-expanded-content" aria-hidden="true">
                <div className="service-card-media">
                  <Image
                    src={item.media}
                    alt=""
                    fill
                    sizes="(max-width: 1023px) 100vw, 50vw"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
