/** @format */

"use client";

import type { Locale } from "@/lib/api";

type EventListNextBtnProps = {
  locale: Locale;
};

const nextEventLabel: Record<Locale, string> = {
  en: "Scroll to next event",
  de: "Zum n\u00e4chsten Event scrollen",
  ar: "\u0627\u0646\u062a\u0642\u0644 \u0625\u0644\u0649 \u0627\u0644\u0641\u0639\u0627\u0644\u064a\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629",
};

export default function EventListNextBtn({ locale }: EventListNextBtnProps) {
  return (
    <button
      type="button"
      className="events-next-btn"
      onClick={() => {
        const list = document.getElementById("event-list");
        if (!list) return;
        const card = list.querySelector<HTMLElement>(".event-card");
        if (!card) return;
        const gap = parseFloat(getComputedStyle(list).columnGap) || 16;
        const distance = card.offsetWidth + gap;
        const direction = getComputedStyle(list).direction;
        list.scrollBy({
          left: direction === "rtl" ? -distance : distance,
          behavior: "smooth",
        });
      }}
      aria-label={nextEventLabel[locale]}
    >
      <span aria-hidden="true">{"\u2192"}</span>
    </button>
  );
}
