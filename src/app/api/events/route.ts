/** @format */

import { NextResponse } from "next/server";
import { openDb } from "@/lib/db";
import { audit } from "@/lib/telemetry/audit";

const VALID_LOCALES = new Set(["en", "de", "ar"]);
const VALID_STATUSES = new Set(["all", "live", "upcoming", "completed"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLocale(value: unknown): value is "en" | "de" | "ar" {
  return typeof value === "string" && VALID_LOCALES.has(value);
}

type EventRow = {
  id: number;
  slug: string;
  status: string;
  image: string;
  teams: number;
  location: string;
  start_date: string;
  title_en: string;
  title_de: string;
  title_ar: string;
  desc_en: string;
  desc_de: string;
  desc_ar: string;
  title?: string;
  description?: string;
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// GET /api/events?locale=en&status=all
export async function GET(request: Request) {
  const start = Date.now();
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") || "en";
  const status = url.searchParams.get("status") || "all";

  if (!VALID_LOCALES.has(locale)) {
    return NextResponse.json(
      { success: false, error: "Invalid locale. Expected: en, de, or ar." },
      { status: 400 },
    );
  }

  if (!VALID_STATUSES.has(status)) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid status. Expected: all, live, upcoming, or completed.",
      },
      { status: 400 },
    );
  }

  try {
    await sleep(350);
    const db = openDb();
    let rows: EventRow[];
    try {
      if (status === "all") {
        rows = db.prepare("SELECT * FROM events").all() as EventRow[];
      } else {
        rows = db
          .prepare("SELECT * FROM events WHERE status = ?")
          .all(status) as EventRow[];
      }
    } finally {
      db.close();
    }

    const data: EventRow[] = [];
    for (let i = 0; i < rows.length; i++) {
      const row = { ...rows[i] };
      row.title = row[("title_" + locale) as `title_${"en" | "de" | "ar"}`];
      row.description = row[("desc_" + locale) as `desc_${"en" | "de" | "ar"}`];
      data.push(row);
    }

    console.log(
      "[api] GET /api/events locale=" +
        locale +
        " status=" +
        status +
        " " +
        (Date.now() - start) +
        "ms",
    );
    return NextResponse.json({ success: true, data });
  } catch (e) {
    console.log("[api] GET /api/events error", e);
    return NextResponse.json(
      { success: false, error: String(e) },
      { status: 500 },
    );
  }
}

// PUT /api/events   body: { id, locale, title, status }
export async function PUT(request: Request) {
  try {
    let parsedBody: unknown;
    try {
      parsedBody = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body." },
        { status: 400 },
      );
    }

    if (!isRecord(parsedBody)) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body." },
        { status: 400 },
      );
    }

    const { id, locale: requestedLocale, title, status } = parsedBody;
    if (
      typeof id !== "number" ||
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid or missing id." },
        { status: 400 },
      );
    }

    if (!isLocale(requestedLocale)) {
      return NextResponse.json(
        { success: false, error: "Invalid locale. Expected: en, de, or ar." },
        { status: 400 },
      );
    }

    if (typeof title !== "string" || title.length === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid or missing title." },
        { status: 400 },
      );
    }

    if (
      typeof status !== "string" ||
      !status ||
      !VALID_STATUSES.has(status) ||
      status === "all"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid status. Expected: live, upcoming, or completed.",
        },
        { status: 400 },
      );
    }

    const locale = requestedLocale;
    const titleCol = `title_${locale}`;
    const db = openDb();
    let changes: number;
    try {
      const result = db.prepare(
        `UPDATE events SET status = ?, ${titleCol} = ? WHERE id = ?`,
      ).run(status, title, id);
      changes = result.changes;
    } finally {
      db.close();
    }

    if (changes === 0) {
      return NextResponse.json(
        { success: false, error: "Event not found." },
        { status: 404 },
      );
    }

    audit("event.update", "#" + id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.log("[api] PUT /api/events error", e);
    return NextResponse.json(
      { success: false, error: String(e) },
      { status: 500 },
    );
  }
}
