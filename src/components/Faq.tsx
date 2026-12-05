import { openDb } from "@/lib/db";
import localFont from "next/font/local";
import type { Locale } from "@/lib/api";

type FaqQuestion = "1" | "2" | "3";
type EventStatus = "all" | "live" | "upcoming" | "completed";

type FaqProps = {
  locale: Locale;
  open?: FaqQuestion;
  status?: EventStatus;
};

type TranslationRow = {
  key: string;
  value: string;
};

const bebasNeue = localFont({
  src: "../app/fonts/BebasNeue-Regular.ttf",
  weight: "400",
  style: "normal",
});

const heeboLight = localFont({
  src: "../app/fonts/heebo-hebrew-300-normal.woff",
  weight: "300",
  style: "normal",
});

const ubuntuLight = localFont({
  src: "../app/fonts/Ubuntu-Light.ttf",
  weight: "300",
  style: "normal",
});

export default async function Faq({ locale, open, status }: FaqProps) {
  const db = openDb();
  let rows: TranslationRow[];
  try {
    rows = db
      .prepare<[string, string], TranslationRow>(
        "SELECT key, value FROM translations WHERE locale = ? AND key LIKE ?",
      )
      .all(locale, "faq.%");
  } finally {
    db.close();
  }

  const txt: Record<string, string> = {};
  for (let i = 0; i < rows.length; i++) {
    txt[rows[i].key] = rows[i].value;
  }

  const title = txt["faq.title"] || "faq.title";
  const titleBreak = title.toLowerCase().indexOf(" about ");
  const titleLines =
    titleBreak >= 0
      ? [title.slice(0, titleBreak), title.slice(titleBreak + 1)]
      : [title];
  const questions = (["1", "2", "3"] as const)
    .flatMap((id) => {
      const question = txt[`faq.${id}.q`]?.trim();
      const answer = txt[`faq.${id}.a`]?.trim();
      return question && answer ? [{ id, question, answer }] : [];
    })
    .map((question, index) => ({
      ...question,
      number: String(index + 1).padStart(2, "0"),
    }));

  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="faq-layout">
        <div className="faq-heading-block">
          <h6 className={`faq-eyebrow ${heeboLight.className}`}>
            {txt["faq.eyebrow"] || "faq.eyebrow"}
          </h6>
          <h2 className={`faq-title ${bebasNeue.className}`} id="faq-title">
            {titleLines.map((line, index) => (
              <span key={index}>{line}</span>
            ))}
          </h2>
          <p className={`faq-description ${ubuntuLight.className}`}>
            {txt["faq.text"] || "faq.text"}
          </p>
        </div>
        <div className="faq-list">
          {questions.map(({ id, number, question, answer }) => {
            const isOpen = open === id;
            const answerId = `faq-answer-${id}`;
            const params = new URLSearchParams();
            if (status) params.set("status", status);
            if (!isOpen) params.set("faq", id);
            const href = `?${params.toString()}#faq`;
            const content = (
              <>
                <span className={`faq-question-group ${bebasNeue.className}`}>
                  <span className="faq-number">{number}</span>
                  <span className="faq-question">{question}</span>
                </span>
                <span className="faq-arrow" aria-hidden="true" />
              </>
            );

            return (
              <div
                className={`faq-item${isOpen ? " is-open" : ""}`}
                key={id}
              >
                <a
                  href={href}
                  className="faq-q"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                >
                  {content}
                </a>
                <div id={answerId} className="faq-a" hidden={!isOpen}>
                  {answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
