"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type Locale = "en" | "de" | "ar";

export type TranslationContent = Record<string, string>;

type ContentApiResponse = {
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
};

export type ContentState =
  | { status: "loading"; locale: Locale }
  | {
      status: "success";
      locale: Locale;
      content: TranslationContent;
    }
  | { status: "error"; locale: Locale; error: Error };

type ContentMessageType = "loading" | "error" | "missing";

const contentMessages: Record<Locale, Record<ContentMessageType, string>> = {
  en: {
    loading: "Loading...",
    error: "Content could not be loaded. Please try again.",
    missing: "Translation unavailable",
  },
  de: {
    loading: "Wird geladen...",
    error: "Inhalte konnten nicht geladen werden. Bitte versuche es erneut.",
    missing: "Übersetzung nicht verfügbar",
  },
  ar: {
    loading: "جارٍ التحميل...",
    error: "تعذر تحميل المحتوى. يرجى المحاولة مرة أخرى.",
    missing: "الترجمة غير متاحة",
  },
};

const reportedMissingTranslations = new Set<string>();

export function getContentStatusMessage(
  locale: Locale,
  type: ContentMessageType,
) {
  return contentMessages[locale][type];
}

function isTranslationContent(value: unknown): value is TranslationContent {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).length > 0 &&
    Object.values(value).every((translation) => typeof translation === "string")
  );
}

export function useContent(locale: Locale): ContentState {
  const [state, setState] = useState<ContentState>({
    status: "loading",
    locale,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    axios
      .get<ContentApiResponse>(
        "/api/content?locale=" + encodeURIComponent(locale) + "&t=" + Date.now(),
        { signal: controller.signal },
      )
      .then((response) => {
        const content = response.data.data?.[locale];

        if (response.data.success !== true || !isTranslationContent(content)) {
          throw new Error(
            response.data.error || `Invalid translation response for "${locale}".`,
          );
        }

        if (active) {
          setState({ status: "success", locale, content });
        }
      })
      .catch((requestError: unknown) => {
        if (!active || axios.isCancel(requestError)) {
          return;
        }

        const error =
          requestError instanceof Error
            ? requestError
            : new Error(String(requestError));

        console.error(`Failed to load content for locale "${locale}".`, error);
        setState({ status: "error", locale, error });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [locale]);

  return state.locale === locale ? state : { status: "loading", locale };
}

export function t(content: TranslationContent, key: string, locale: Locale) {
  const translation = content[key];
  if (typeof translation === "string" && translation.trim().length > 0) {
    return translation;
  }

  const diagnosticKey = `${locale}:${key}`;
  if (!reportedMissingTranslations.has(diagnosticKey)) {
    reportedMissingTranslations.add(diagnosticKey);
    console.error(`Missing translation "${key}" for locale "${locale}".`);
  }

  return getContentStatusMessage(locale, "missing");
}
