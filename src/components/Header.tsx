/** @format */

import type { Locale } from "@/lib/api";
import localFont from "next/font/local";
import Link from "next/link";
import MobileMenu from "./MobileMenu";
import {
  HOME_NAVIGATION,
  HOME_PRIMARY_CTA,
  loadHomeNavigationLabels,
} from "@/lib/home-navigation";

type HeaderProps = {
  locale: Locale;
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
  const navigation = loadHomeNavigationLabels(locale);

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
            {HOME_NAVIGATION.map(({ translationKey, href }) => (
              <a href={href} key={translationKey}>
                {navigation[translationKey] ?? translationKey}
              </a>
            ))}
            <div className="header-actions">
              <div className="langs" aria-label="Language selector" dir="ltr">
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
              <a
                href={HOME_PRIMARY_CTA.href}
                className={`header-btn ${ubuntu.className}`}
              >
                {navigation[HOME_PRIMARY_CTA.translationKey] ??
                  HOME_PRIMARY_CTA.translationKey}
              </a>
            </div>
          </nav>
        </MobileMenu>
      </div>
    </div>
  );
}
