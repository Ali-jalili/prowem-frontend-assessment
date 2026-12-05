/** @format */

import type { ReactNode } from "react";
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ContentFailureToast />
        <SystemLayer />
      </body>
    </html>
  );
}
