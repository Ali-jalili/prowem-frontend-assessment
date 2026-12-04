/** @format */

"use client";

import _ from "lodash";
import { getContentStatusMessage, useContent, t } from "@/lib/api";
import Image from "next/image";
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

export default function Services({ locale }: any) {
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
  const items = _.map([1, 2, 3, 4], (n) => {
    return {
      num: _.padStart(String(n), 2, "0"),
      title: t(content, "services." + n + ".title", locale),
      text: t(content, "services." + n + ".text", locale),
    };
  });

  return (
    <div className="services container" id="services">
      <div className="services-heading">
        <div className="services-heading-art" aria-hidden="true">
          <Image
            src="/images/group%20logo.svg"
            alt=""
            width={849}
            height={569}
          />
        </div>
        <h4
          className={`services-heading-title ${bebasNeue.className}`}
          id="title"
        >
          <span>{t(content, "services.title1", locale)}</span>

          <span className="services-heading-accent">
            {t(content, "services.title2", locale)}
          </span>
        </h4>
        <p className={`services-heading-description ${ubuntuLight.className}`}>
          {t(content, "services.subtitle", locale)}
        </p>
      </div>
      <div className="services-list">
        {_.map(items, (item, index) => (
          <div className="service" key={index}>
            <div className="service-num">{item.num}</div>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
            {index == 1 && (
              <img src="/images/service-live.png" width="300" height="300" />
            )}
            <a className="service-more">click here</a>
          </div>
        ))}
      </div>
    </div>
  );
}
