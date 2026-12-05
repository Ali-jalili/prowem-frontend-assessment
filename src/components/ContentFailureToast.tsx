"use client";

import { useSyncExternalStore } from "react";
import {
  getContentLoadFailure,
  getContentStatusMessage,
  subscribeToContentLoadFailure,
} from "@/lib/api";

export default function ContentFailureToast() {
  const failure = useSyncExternalStore(
    subscribeToContentLoadFailure,
    getContentLoadFailure,
    () => null,
  );

  if (!failure) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      dir={failure.locale === "ar" ? "rtl" : "ltr"}
      style={{
        position: "fixed",
        zIndex: 100000000,
        left: "50%",
        bottom: "max(1rem, env(safe-area-inset-bottom))",
        transform: "translateX(-50%)",
        width: "min(42rem, calc(100vw - 2rem))",
        boxSizing: "border-box",
        padding: "1rem 1.25rem",
        border: "1px solid rgba(255, 98, 73, 0.6)",
        borderInlineStart: "4px solid #FF6249",
        borderRadius: "0.75rem",
        background: "#111820",
        color: "#E4E4E4",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.4)",
        fontSize: "0.95rem",
        lineHeight: 1.5,
      }}
    >
      {getContentStatusMessage(failure.locale, "error")}
    </div>
  );
}
