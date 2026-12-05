/** @format */

"use client";

export default function EventListNextBtn() {
  return (
    <button
      type="button"
      className="events-next-btn"
      onClick={() => {
        const list = document.getElementById("event-list");
        if (!list) return;
        const card = list.querySelector(".event-card");
        if (!card) return;
        const gap = parseFloat(getComputedStyle(list).columnGap) || 16;
        list.scrollBy({ left: card.offsetWidth + gap, behavior: "smooth" });
      }}
      aria-label="Scroll to next event"
    >
      →
    </button>
  );
}
