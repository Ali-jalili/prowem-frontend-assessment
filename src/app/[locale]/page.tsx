/** @format */

import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Partners from "@/components/Partners";
import Services from "@/components/Services";
import Paperwork from "@/components/Paperwork";
import Events, { EventsSkeleton } from "@/components/Events";
import Organized from "@/components/Organized";
import Stats from "@/components/Stats";
import Cta from "@/components/Cta";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Locale } from "@/lib/api";

type SearchParams = Record<string, string | string[] | undefined>;

type LocalePageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
};

type EventStatus = "all" | "live" | "upcoming" | "completed";
type FaqQuestion = "1" | "2" | "3";

function isLocale(value: string): value is Locale {
  return value === "en" || value === "de" || value === "ar";
}

function firstSearchParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getEventStatus(
  value: string | string[] | undefined,
): EventStatus | undefined {
  const status = firstSearchParam(value);
  switch (status) {
    case "all":
    case "live":
    case "upcoming":
    case "completed":
      return status;
    default:
      return undefined;
  }
}

function getFaqQuestion(
  value: string | string[] | undefined,
): FaqQuestion | undefined {
  const question = firstSearchParam(value);
  switch (question) {
    case "1":
    case "2":
    case "3":
      return question;
    default:
      return undefined;
  }
}

export default async function Page(props: LocalePageProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const locale = params.locale;

  if (!isLocale(locale)) {
    notFound();
  }

  const status = getEventStatus(searchParams.status);
  const faq = getFaqQuestion(searchParams.faq);

  return (
    <div id="wrapper">
      <Header locale={locale} />
      <Hero locale={locale} />
      <Partners locale={locale} />
      <Services locale={locale} />
      <Paperwork locale={locale} />
      <Suspense fallback={<EventsSkeleton />}>
        <Events locale={locale} status={status} />
      </Suspense>
      <Organized locale={locale} />
      <Stats locale={locale} />
      <Cta locale={locale} />
      <Faq locale={locale} open={faq} status={status} />
      <Footer locale={locale} />
    </div>
  );
}
