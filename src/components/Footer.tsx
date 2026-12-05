import localFont from "next/font/local";
import type { Locale } from "@/lib/api";
import { HOME_NAVIGATION, loadHomeNavigationLabels } from "@/lib/home-navigation";

const plusJakartaSans = localFont({
  src: "../app/fonts/PlusJakartaSans-SemiBold.woff2",
  weight: "600",
  style: "normal",
  display: "swap",
  preload: false,
});

type FooterProps = {
  locale: Locale;
};

export default function Footer({ locale }: FooterProps) {
  const navigation = loadHomeNavigationLabels(locale);

  return (
    <footer className={`footer ${plusJakartaSans.className}`}>
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-column footer-brand">
            <img
              src="/images/Logo%20Foter.svg"
              className="footer-logo"
              alt="Prowem"
              width="217"
              height="40"
            />
            <nav className="footer-nav" aria-label="Footer navigation">
              {HOME_NAVIGATION.map(({ translationKey, href }) => (
                <a href={href} key={translationKey}>
                  {navigation[translationKey] ?? translationKey}
                </a>
              ))}
            </nav>
          </div>

          <section className="footer-column" aria-labelledby="footer-contact-title">
            <h2 className="footer-column-title" id="footer-contact-title">
              Contact us
            </h2>
            <address className="footer-contact" dir="ltr">
              <a href="tel:+19809712419">+1 980 971-24-19</a>
              <a href="mailto:hello@logoipsum.com">hello@logoipsum.com</a>
            </address>
          </section>

          <section className="footer-column" aria-labelledby="footer-location-title">
            <h2 className="footer-column-title" id="footer-location-title">
              Find us
            </h2>
            <address className="footer-location" dir="ltr">
              <p>1901 Thornridge Cir. Shiloh, Hawaii 81063</p>
              <p className="footer-hours">Everyday from 10 am to 8 pm</p>
            </address>
          </section>

          <div className="footer-column" aria-hidden="true" />
        </div>

        <div className="footer-bottom">
          <span>© 2025 — Copyright</span>
          <span>Privacy</span>
        </div>
      </div>
    </footer>
  );
}
