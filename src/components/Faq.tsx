import { openDb } from "@/lib/db";
import localFont from "next/font/local";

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

export default async function Faq({ locale, open }: any) {
  const db = openDb();
  const rows: any = db
    .prepare("SELECT key, value FROM translations WHERE locale = '" + locale + "' AND key LIKE 'faq.%'")
    .all();
  db.close();

  const txt: any = {};
  for (let i = 0; i < rows.length; i++) {
    txt[rows[i].key] = rows[i].value;
  }

  const title = txt["faq.title"] || "faq.title";
  const titleBreak = title.toLowerCase().indexOf(" about ");
  const titleLines =
    titleBreak >= 0
      ? [title.slice(0, titleBreak), title.slice(titleBreak + 1)]
      : [title];
  const question = txt["faq.1.q"] || "faq.1.q";

  return (
    <div className="faq" id="faq">
      <div className="faq-layout">
        <div className="faq-heading-block">
          <h6 className={`faq-eyebrow ${heeboLight.className}`}>
            {txt["faq.eyebrow"] || "faq.eyebrow"}
          </h6>
          <h1 className={`faq-title ${bebasNeue.className}`} id="title">
            {titleLines.map((line, index) => (
              <span key={index}>{line}</span>
            ))}
          </h1>
          <p className={`faq-description ${ubuntuLight.className}`}>
            {txt["faq.text"] || "faq.text"}
          </p>
        </div>
        <div className="faq-list">
          {[1, 2, 3, 4].map((n) => {
            const isInteractive = n < 4;
            const isOpen = isInteractive && open == n;
            const content = (
              <>
                <span className={`faq-question-group ${bebasNeue.className}`}>
                  <span className="faq-number">01</span>
                  <span className="faq-question">{question}</span>
                </span>
                <span className="faq-arrow" aria-hidden="true" />
              </>
            );

            return (
              <div
                className={`faq-item${isOpen ? " is-open" : ""}`}
                key={n}
              >
                {isInteractive ? (
                  <a
                    href={isOpen ? "?#faq" : "?faq=" + n + "#faq"}
                    className="faq-q"
                    aria-expanded={isOpen ? "yes" : ("no" as any)}
                  >
                    {content}
                  </a>
                ) : (
                  <div className="faq-q">{content}</div>
                )}
                {isOpen && (
                  <div className="faq-a">
                    {txt["faq." + n + ".a"] || "faq." + n + ".a"}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
