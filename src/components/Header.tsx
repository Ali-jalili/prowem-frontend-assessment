/** @format */

import { openDb } from "@/lib/db";
import localFont from "next/font/local";
import Link from "next/link";
import MobileMenu from "./MobileMenu";

type Locale = "en" | "de" | "ar";

type HeaderProps = {
  locale: Locale;
};

type TranslationRow = {
  value: string;
};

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

export default async function Header({ locale }: HeaderProps) {
  const db = openDb();
  let row: TranslationRow | undefined;

  try {
    row = db
      .prepare<[string, Locale], TranslationRow>(
        "SELECT value FROM translations WHERE key = ? AND locale = ?",
      )
      .get("nav.cta", locale);
  } finally {
    db.close();
  }

  return (
    <div id="header">
      <div className="header-inner">
        <Link href={"/" + locale} className="logo">
          <img src="/images/logo.svg" alt="Prowem" />
        </Link>
        <MobileMenu>
          <nav
            id="primary-navigation"
            className={`nav ${plusJakartaSans.className}`}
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
                <Link
                  href="/en"
                  className={locale === "en" ? "lang-active" : ""}
                  aria-current={locale === "en" ? "page" : undefined}
                >
                  EN
                </Link>
                <Link
                  href="/de"
                  className={locale === "de" ? "lang-active" : ""}
                  aria-current={locale === "de" ? "page" : undefined}
                >
                  DE
                </Link>
                <Link
                  href="/ar"
                  className={locale === "ar" ? "lang-active" : ""}
                  aria-current={locale === "ar" ? "page" : undefined}
                >
                  AR
                </Link>
              </div>
              <a href="#" className={`header-btn ${ubuntu.className}`}>
                {row ? row.value : "nav.cta"}
              </a>
            </div>
          </nav>
        </MobileMenu>
      </div>
    </div>
  );
}
