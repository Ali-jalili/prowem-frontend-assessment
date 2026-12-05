"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type Locale = "en" | "de" | "ar";

export type TranslationContent = Record<string, string>;

type ContentApiResponse = {
  success: unknown;
  locale?: unknown;
  data?: unknown;
  error?: unknown;
};

export type ContentState =
  | { status: "loading"; locale: Locale }
  | {
      status: "success";
      locale: Locale;
      content: TranslationContent;
    }
  | { status: "error"; locale: Locale; error: Error };

export type ContentLoadFailure = { locale: Locale };

let contentLoadFailure: ContentLoadFailure | null = null;
const contentLoadFailureSubscribers = new Set<() => void>();

export function getContentLoadFailure() {
  return contentLoadFailure;
}

export function subscribeToContentLoadFailure(subscriber: () => void) {
  contentLoadFailureSubscribers.add(subscriber);
  return () => contentLoadFailureSubscribers.delete(subscriber);
}

function reportContentLoadFailure(locale: Locale) {
  if (contentLoadFailure?.locale === locale) {
    return;
  }

  contentLoadFailure = { locale };
  contentLoadFailureSubscribers.forEach((subscriber) => subscriber());
}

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

const contentErrorMessages: Record<Locale, string> = {
  en: "Content could not be loaded. Refresh the page to try again.",
  de: "Inhalte konnten nicht geladen werden. Aktualisiere die Seite, um es erneut zu versuchen.",
  ar: "\u062a\u0639\u0630\u0631 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u062d\u062a\u0648\u0649. \u062d\u062f\u0651\u062b \u0627\u0644\u0635\u0641\u062d\u0629 \u0644\u0644\u0645\u062d\u0627\u0648\u0644\u0629 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.",
};

const reportedMissingTranslations = new Set<string>();

export function getContentStatusMessage(
  locale: Locale,
  type: ContentMessageType,
) {
  return type === "error"
    ? contentErrorMessages[locale]
    : contentMessages[locale][type];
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isContentApiResponse(value: unknown): value is ContentApiResponse {
  return isRecord(value) && "success" in value;
}

function getTranslationContent(value: unknown, locale: Locale): TranslationContent {
  if (!isContentApiResponse(value)) {
    throw new Error("Invalid translation response.");
  }

  if (value.success !== true) {
    throw new Error(
      typeof value.error === "string"
        ? value.error
        : `Content request failed for locale "${locale}".`,
    );
  }

  if (value.locale !== undefined && value.locale !== locale) {
    throw new Error(`Unexpected locale in translation response for "${locale}".`);
  }

  if (!isRecord(value.data)) {
    throw new Error(`Missing translation data for locale "${locale}".`);
  }

  const content = value.data[locale];
  if (!isTranslationContent(content)) {
    throw new Error(`Invalid translation data for locale "${locale}".`);
  }

  return content;
}

function shouldRetryRequest(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false;
  }

  const status = error.response?.status;
  return status === undefined || status === 408 || status === 429 || status >= 500;
}

export function useContent(locale: Locale): ContentState {
  const [state, setState] = useState<ContentState>({
    status: "loading",
    locale,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const loadContent = async () => {
      let lastError = new Error(`Content request failed for locale "${locale}".`);

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await axios.get<unknown>("/api/content", {
            params: { locale },
            signal: controller.signal,
          });
          const content = getTranslationContent(response.data, locale);

          if (active) {
            setState({ status: "success", locale, content });
          }
          return;
        } catch (requestError: unknown) {
          if (!active || controller.signal.aborted || axios.isCancel(requestError)) {
            return;
          }

          lastError =
            requestError instanceof Error
              ? requestError
              : new Error(String(requestError));

          if (attempt === 0 && shouldRetryRequest(requestError)) {
            await new Promise<void>((resolve) => {
              retryTimer = setTimeout(resolve, 250);
            });
          } else {
            break;
          }
        }
      }

      if (!active) {
        return;
      }

      console.error(`Failed to load content for locale "${locale}".`, lastError);
      reportContentLoadFailure(locale);
      setState({ status: "error", locale, error: lastError });
    };

    void loadContent();

    return () => {
      active = false;
      controller.abort();
      if (retryTimer !== undefined) {
        clearTimeout(retryTimer);
      }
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
