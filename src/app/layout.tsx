/** @format */

import type { ReactNode } from "react";
import { headers } from "next/headers";
import "animate.css";
import "./globals.css";
import ContentFailureToast from "@/components/ContentFailureToast";
import SystemLayer from "@/components/system/SystemLayer";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const requestHeaders = await headers();
  const requestLocale = requestHeaders.get("x-app-locale");
  const locale =
    requestLocale === "ar" || requestLocale === "de"
      ? requestLocale
      : "en";
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <body>
        {children}
        <ContentFailureToast />
        <SystemLayer />
      </body>
    </html>
  );
}
