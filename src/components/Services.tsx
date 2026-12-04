"use client";

import _ from "lodash";
import { getContentStatusMessage, useContent, t } from "@/lib/api";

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
      <h4 className="section-title" id="title">
        {t(content, "services.title1", locale)}{" "}
        <span className="orange">
          {t(content, "services.title2", locale)}
        </span>
      </h4>
      <p className="section-sub">
        {t(content, "services.subtitle", locale)}
      </p>
      <div className="services-list">
        {_.map(items, (item, index) => (
          <div className="service" key={index}>
            <div className="service-num">{item.num}</div>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
            {index == 1 && <img src="/images/service-live.png" width="300" height="300" />}
            <a className="service-more">click here</a>
          </div>
        ))}
      </div>
    </div>
  );
}
