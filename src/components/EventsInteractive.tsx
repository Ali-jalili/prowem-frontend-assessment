"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import localFont from "next/font/local";
import type { Locale } from "@/lib/api";
import EventCard from "./EventCard";
import EventListNextBtn from "./EventListNextBtn";

const ubuntuLight = localFont({
  src: "../app/fonts/Ubuntu-Light.ttf",
  weight: "300",
  style: "normal",
});

const ubuntuBold = localFont({
  src: "../app/fonts/Ubuntu-Bold.ttf",
  weight: "700",
  style: "normal",
});

export type EventStatus = "all" | "live" | "upcoming" | "completed";

export type EventItem = {
  id: number;
  slug: string;
  status: "upcoming" | "live" | "completed";
  image: string;
  teams: number;
  location: string;
  title: string;
  description: string;
  start_date: string;
};

export type EventMessages = {
  filterAll: string;
  filterLive: string;
  filterUpcoming: string;
  filterCompleted: string;
  viewAll: string;
  empty: string;
  loading: string;
  error: string;
  retry: string;
  more: string;
  detailsUnavailable: string;
  dismiss: string;
};

type EventsInteractiveProps = {
  locale: Locale;
  initialStatus: EventStatus;
  initialEvents: EventItem[];
  initialError: boolean;
  messages: EventMessages;
  eventFiltersLabel: string;
};

const filters: Array<{ status: EventStatus; messageKey: keyof EventMessages }> = [
  { status: "all", messageKey: "filterAll" },
  { status: "live", messageKey: "filterLive" },
  { status: "upcoming", messageKey: "filterUpcoming" },
  { status: "completed", messageKey: "filterCompleted" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEventItem(value: unknown): value is EventItem {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    Number.isInteger(value.id) &&
    value.id > 0 &&
    typeof value.slug === "string" &&
    (value.status === "upcoming" ||
      value.status === "live" ||
      value.status === "completed") &&
    typeof value.image === "string" &&
    typeof value.teams === "number" &&
    Number.isFinite(value.teams) &&
    typeof value.location === "string" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.start_date === "string"
  );
}

function isEventList(value: unknown): value is EventItem[] {
  return Array.isArray(value) && value.every(isEventItem);
}

export default function EventsInteractive({
  locale,
  initialStatus,
  initialEvents,
  initialError,
  messages,
  eventFiltersLabel,
}: EventsInteractiveProps) {
  const [activeStatus, setActiveStatus] = useState<EventStatus>(initialStatus);
  const [events, setEvents] = useState<EventItem[]>(initialEvents);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(initialError ? messages.error : null);
  const requestIdRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);

  const loadEvents = useCallback(
    async (nextStatus: EventStatus) => {
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;
      controllerRef.current?.abort();

      const controller = new AbortController();
      controllerRef.current = controller;
      setActiveStatus(nextStatus);
      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          locale,
          status: nextStatus,
        });
        const response = await fetch(`/api/events?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const payload: unknown = await response.json();

        if (
          !response.ok ||
          !isRecord(payload) ||
          payload.success !== true ||
          !isEventList(payload.data)
        ) {
          throw new Error("Event request failed.");
        }

        if (requestId !== requestIdRef.current) return;
        setEvents(payload.data);
      } catch (requestError) {
        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return;
        }

        console.error("Failed to load events.", requestError);
        setError(messages.error);
      } finally {
        if (requestId === requestIdRef.current) {
          controllerRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [locale, messages.error],
  );

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      controllerRef.current?.abort();
    };
  }, []);

  const handleFilterChange = (nextStatus: EventStatus) => {
    if (nextStatus === activeStatus && !error) return;
    void loadEvents(nextStatus);
  };

  return (
    <>
      <div className={`events-controls ${ubuntuLight.className}`}>
        <nav className="events-tabs" aria-label={eventFiltersLabel}>
          {filters.map(({ status, messageKey }) => (
            <button
              key={status}
              type="button"
              className={
                activeStatus === status
                  ? "events-tab events-tab-active"
                  : "events-tab"
              }
              aria-pressed={activeStatus === status}
              onClick={() => handleFilterChange(status)}
            >
              {messages[messageKey]}
            </button>
          ))}
        </nav>
        <button
          type="button"
          className={`events-view-all ${ubuntuBold.className}`}
          aria-pressed={activeStatus === "all"}
          onClick={() => handleFilterChange("all")}
        >
          <span>{messages.viewAll}</span>
          <Image
            src="/images/arrow-right.svg"
            alt=""
            width={24}
            height={24}
          />
        </button>
      </div>
      <div
        className="event-list"
        role="list"
        id="event-list"
        aria-busy={isLoading}
      >
        {isLoading && (
          <p
            className="events-feedback events-loading"
            role="status"
            aria-live="polite"
          >
            {messages.loading}
          </p>
        )}
        {!isLoading && error && (
          <div className="events-feedback events-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={() => void loadEvents(activeStatus)}>
              {messages.retry}
            </button>
          </div>
        )}
        {!isLoading && !error && events.length === 0 && (
          <p className="events-empty">{messages.empty}</p>
        )}
        {!isLoading &&
          !error &&
          events.map((event) => (
            <EventCard
              key={event.id || event.slug}
              event={event}
              moreText={messages.more}
              detailsMessage={messages.detailsUnavailable}
              dismissText={messages.dismiss}
              locale={locale}
            />
          ))}
      </div>
      {!isLoading && !error && events.length > 0 && (
        <EventListNextBtn locale={locale} />
      )}
    </>
  );
}
