/** @format */

import { openDb } from "@/lib/db";
import type { Locale } from "@/lib/api";
import localFont from "next/font/local";
import Link from "next/link";
import MobileMenu from "./MobileMenu";

type HeaderProps = {
  locale: Locale;
};

type NavigationKey =
  | "nav.lifecycle"
  | "nav.services"
  | "nav.clubs"
  | "nav.why"
  | "nav.plans"
  | "nav.faq"
  | "nav.cta";

type NavigationRow = {
  key: string;
  value: string;
};

type NavigationTranslations = Partial<Record<NavigationKey, string>>;

function isNavigationKey(key: string): key is NavigationKey {
  return (
    key === "nav.lifecycle" ||
    key === "nav.services" ||
    key === "nav.clubs" ||
    key === "nav.why" ||
    key === "nav.plans" ||
    key === "nav.faq" ||
    key === "nav.cta"
  );
}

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
  const navigation: NavigationTranslations = {};

  try {
    const rows = db
      .prepare<
        [Locale],
        NavigationRow
      >("SELECT key, value FROM translations WHERE locale = ? AND key LIKE 'nav.%'")
      .all(locale);

    for (const row of rows) {
      if (isNavigationKey(row.key)) {
        navigation[row.key] = row.value;
      }
    }
  } finally {
    db.close();
  }

  return (
    <div id="header">
      <div className="header-inner container">
        <Link href={"/" + locale} className="logo">
          <img src="/images/logo.svg" alt="Prowem" />
        </Link>
        <MobileMenu>
          <nav
            id="primary-navigation"
            className={`nav ${plusJakartaSans.className}`}
          >
            <a href="#lifecycle">
              {navigation["nav.lifecycle"] ?? "Lifecycle"}
            </a>
            <a href="#services">{navigation["nav.services"] ?? "Services"}</a>
            <a href="#">{navigation["nav.clubs"] ?? "For Clubs"}</a>
            <a href="#">{navigation["nav.why"] ?? "Why Prowem"}</a>
            <span className="nav-link-unavailable">Details</span>
            <a href="#">{navigation["nav.plans"] ?? "Plans"}</a>
            <a href="#faq">{navigation["nav.faq"] ?? "FAQ"}</a>
            <div className="header-actions">
              <div className="langs" aria-label="Language selector">
                <Link
                  scroll={false}
                  href="/en"
                  className={locale === "en" ? "lang-active" : ""}
                  aria-current={locale === "en" ? "page" : undefined}
                >
                  EN
                </Link>
                <Link
                  scroll={false}
                  href="/de"
                  className={locale === "de" ? "lang-active" : ""}
                  aria-current={locale === "de" ? "page" : undefined}
                >
                  DE
                </Link>
                <Link
                  scroll={false}
                  href="/ar"
                  className={locale === "ar" ? "lang-active" : ""}
                  aria-current={locale === "ar" ? "page" : undefined}
                >
                  AR
                </Link>
              </div>
              <a href="#" className={`header-btn ${ubuntu.className}`}>
                {navigation["nav.cta"] ?? "nav.cta"}
              </a>
            </div>
          </nav>
        </MobileMenu>
      </div>
    </div>
  );
}
