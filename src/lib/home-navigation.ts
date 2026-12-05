import { openDb } from "@/lib/db";
import type { Locale } from "@/lib/api";

export const HOME_NAVIGATION = [
  { translationKey: "nav.services", href: "#services" },
  { translationKey: "nav.why", href: "#why-prowem" },
  { translationKey: "nav.organizers", href: "#organized" },
  { translationKey: "nav.events", href: "#events" },
  { translationKey: "nav.faq", href: "#faq" },
] as const;

export const HOME_PRIMARY_CTA = {
  translationKey: "nav.cta",
  href: "#cta",
} as const;

export type HomeNavigationKey =
  | (typeof HOME_NAVIGATION)[number]["translationKey"]
  | typeof HOME_PRIMARY_CTA.translationKey;

type NavigationRow = {
  key: string;
  value: string;
};

const navigationKeys: readonly HomeNavigationKey[] = [
  ...HOME_NAVIGATION.map(({ translationKey }) => translationKey),
  HOME_PRIMARY_CTA.translationKey,
];

function isHomeNavigationKey(key: string): key is HomeNavigationKey {
  return navigationKeys.some((navigationKey) => navigationKey === key);
}

export function loadHomeNavigationLabels(
  locale: Locale,
): Partial<Record<HomeNavigationKey, string>> {
  const db = openDb();
  const labels: Partial<Record<HomeNavigationKey, string>> = {};

  try {
    const rows = db
      .prepare<[Locale], NavigationRow>(
        "SELECT key, value FROM translations WHERE locale = ? AND key LIKE 'nav.%'",
      )
      .all(locale);

    for (const row of rows) {
      if (isHomeNavigationKey(row.key)) {
        labels[row.key] = row.value;
      }
    }
  } finally {
    db.close();
  }

  return labels;
}
