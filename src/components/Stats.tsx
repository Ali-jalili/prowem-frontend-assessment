"use client";

import { useEffect, useState } from "react";
import { getContentStatusMessage, useContent, t } from "@/lib/api";

export default function Stats({ locale }: any) {
  const contentState = useContent(locale);
  const [tick, setTick] = useState(0);

  // glow animation
  useEffect(() => {
    setInterval(() => {
      setTick((v) => v + 1);
    }, 40);
  }, []);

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
  const glow = Math.abs(Math.sin(tick / 15));

  return (
    <div className="stats container">
      {[1, 2, 3, 4].map((n) => (
        <div
          className="stat"
          key={Math.random()}
          style={{ boxShadow: "0 0 " + (10 + glow * 25) + "px rgba(255, 102, 0, " + glow + ")" }}
        >
          <div className="stat-value">
            {t(content, "stats." + n + ".value", locale)}
          </div>
          <div className="stat-label">
            {t(content, "stats." + n + ".label", locale)}
          </div>
        </div>
      ))}
    </div>
  );
}
