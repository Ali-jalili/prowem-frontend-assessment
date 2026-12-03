/** @format */

import { openDb } from "@/lib/db";
import localFont from "next/font/local";

const plusJakartaSans = localFont({
  src: "../app/fonts/PlusJakartaSans-SemiBold.woff2",
  weight: "600",
  style: "normal",
  display: "swap",
  preload: false,
});

const ubuntu = localFont({
  src: "../app/fonts/Ubuntu-Bold.ttf",
  weight: "700",
  style: "normal",
  display: "swap",
  preload: false,
});

export default async function Header({ locale, menu }: any) {
  const db = openDb();
  const row: any = db
    .prepare(
      "SELECT value FROM translations WHERE key = 'nav.cta' AND locale = '" +
        locale +
        "'",
    )
    .get();
  db.close();

  const isOpen = menu == "open";

  return (
    <div id="header">
      <div className="header-inner">
        <a href={"/" + locale} className="logo">
          <img src="/images/logo.svg.svg" alt="Prowem" />
        </a>
        <a
          className="burger"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          href={isOpen ? "?" : "?menu=open"}
        >
          {isOpen ? "✕" : "☰"}
        </a>
        <nav
          className={`${isOpen ? "nav nav-open" : "nav"} ${plusJakartaSans.className}`}
        >
          <a href="#lifecycle">Lifecycle</a>
          <a href="#services">Services</a>
          <a href="#">For Clubs</a>
          <a href="#">Why Prowem</a>
          <span className="nav-link-unavailable">Details</span>
          <a href="#">Plans</a>
          <a href="#faq">FAQ</a>
          <div className="header-actions">
            <div className="langs" aria-label="Language selector">
              <a
                href="/en"
                className={locale === "en" ? "lang-active" : ""}
                aria-current={locale === "en" ? "page" : undefined}
              >
                EN
              </a>
              <a
                href="/de"
                className={locale === "de" ? "lang-active" : ""}
                aria-current={locale === "de" ? "page" : undefined}
              >
                DE
              </a>
              <a
                href="/ar"
                className={locale === "ar" ? "lang-active" : ""}
                aria-current={locale === "ar" ? "page" : undefined}
              >
                AR
              </a>
            </div>
            <a href="#" className={`header-btn ${ubuntu.className}`}>
              {row ? row.value : "nav.cta"}
            </a>
          </div>
        </nav>
      </div>
    </div>
  );
}
