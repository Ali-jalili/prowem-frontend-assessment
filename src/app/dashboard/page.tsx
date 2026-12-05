/** @format */

"use client";

import axios from "axios";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/api";

type EventStatus = "live" | "upcoming" | "completed";

type EventItem = {
  id: number;
  slug: string;
  status: string;
  title: string;
  description: string;
  location: string;
  teams: number;
  start_date: string;
};

type EventDraft = {
  title: string;
  status: EventStatus;
};

const VALID_STATUSES: EventStatus[] = ["upcoming", "live", "completed"];

function normalizeStatus(value: string): EventStatus {
  return (
    VALID_STATUSES.includes(value as EventStatus) ? value : "upcoming"
  ) as EventStatus;
}

export default function Dashboard() {
  const [locale, setLocale] = useState<Locale>("en");
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventDrafts, setEventDrafts] = useState<Record<number, EventDraft>>(
    {},
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ text: string; error: boolean } | null>(
    null,
  );
  const [fetchError, setFetchError] = useState<string | null>(null);

  const reqIdRef = useRef(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    document.title = "Dashboard";
    const reqId = ++reqIdRef.current;

    let cancelled = false;

    Promise.all([
      axios.get("/api/content?locale=" + locale),
      axios.get("/api/events?locale=" + locale + "&status=all"),
    ])
      .then(([contentRes, eventsRes]) => {
        if (reqId !== reqIdRef.current) return;

        const content = contentRes.data?.success
          ? ((contentRes.data.data ?? {})[locale] ?? {})
          : {};
        setHeroTitle(content["hero.title"] ?? "");
        setHeroSubtitle(content["hero.subtitle"] ?? "");

        const raw = eventsRes.data?.success ? eventsRes.data.data : null;
        if (Array.isArray(raw)) {
          const evs = raw as EventItem[];
          setEvents(evs);
          const drafts: Record<number, EventDraft> = {};
          for (const ev of evs) {
            drafts[ev.id] = {
              title: ev.title,
              status: normalizeStatus(ev.status),
            };
          }
          setEventDrafts(drafts);
        }
      })
      .catch((err: unknown) => {
        if (cancelled || reqId !== reqIdRef.current) return;
        setFetchError(
          err instanceof Error ? err.message : "Failed to load data",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  function showToast(text: string, isError: boolean) {
    setToast({ text, error: isError });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2500);
  }

  async function saveText(key: string, value: string) {
    if (saving) return;
    setSaving(true);
    try {
      const res = await axios.put("/api/content", { key, locale, value });
      if (res.data?.success) {
        showToast("Saved", false);
      } else {
        showToast("Save failed", true);
      }
    } catch {
      showToast("Save failed", true);
    } finally {
      setSaving(false);
    }
  }

  async function saveEvent(id: number) {
    if (saving) return;
    const draft = eventDrafts[id];
    if (!draft) return;
    setSaving(true);
    try {
      const res = await axios.put("/api/events", {
        id,
        locale,
        title: draft.title,
        status: draft.status,
      });
      if (res.data?.success) {
        showToast("Event saved", false);
      } else {
        showToast("Save failed", true);
      }
    } catch {
      showToast("Save failed", true);
    } finally {
      setSaving(false);
    }
  }

  function updateDraft(id: number, patch: Partial<EventDraft>) {
    setEventDrafts((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <Link href="/en" className="dashboard-back">
          ← Back to site
        </Link>
        <h1 className="dashboard-title">Dashboard</h1>
      </div>

      {toast && (
        <div
          className={`dashboard-toast${toast.error ? " dashboard-toast-error" : ""}`}
          role="status"
        >
          {toast.text}
        </div>
      )}

      {fetchError ? (
        <div className="dashboard-error" role="alert">
          {fetchError}
        </div>
      ) : (
        <>
          <div className="dashboard-card">
            <div className="dashboard-card-header">Language</div>
            <select
              className="dashboard-select"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
            >
              <option value="en">English</option>
              <option value="de">Deutsch</option>
              <option value="ar">Arabic</option>
            </select>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">Hero section</div>
            <div className="dashboard-field">
              <label className="dashboard-label" htmlFor="hero-title-input">
                Title
              </label>
              <input
                id="hero-title-input"
                className="dashboard-input"
                type="text"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                placeholder="Hero title"
              />
              <button
                type="button"
                className="dashboard-save-btn"
                disabled={saving}
                onClick={() => saveText("hero.title", heroTitle)}
              >
                Save
              </button>
            </div>
            <div className="dashboard-field">
              <label className="dashboard-label" htmlFor="hero-subtitle-input">
                Subtitle
              </label>
              <textarea
                id="hero-subtitle-input"
                className="dashboard-textarea"
                rows={3}
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                placeholder="Hero subtitle"
              />
              <button
                type="button"
                className="dashboard-save-btn"
                disabled={saving}
                onClick={() => saveText("hero.subtitle", heroSubtitle)}
              >
                Save
              </button>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">Events</div>
            {events.length === 0 && (
              <p className="dashboard-empty">No events loaded.</p>
            )}
            {events.map((ev) => {
              const draft = eventDrafts[ev.id];
              if (!draft) return null;
              return (
                <div key={ev.id} className="dashboard-event-row">
                  <input
                    className="dashboard-input"
                    type="text"
                    value={draft.title}
                    onChange={(e) =>
                      updateDraft(ev.id, { title: e.target.value })
                    }
                    placeholder="Event title"
                  />
                  <select
                    className="dashboard-select dashboard-select-sm"
                    value={draft.status}
                    onChange={(e) =>
                      updateDraft(ev.id, {
                        status: e.target.value as EventStatus,
                      })
                    }
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="live">Live</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button
                    type="button"
                    className="dashboard-save-btn"
                    disabled={saving}
                    onClick={() => saveEvent(ev.id)}
                  >
                    Save
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
