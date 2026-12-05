/** @format */

import { NextResponse } from "next/server";
import { openDb } from "@/lib/db";
import { audit } from "@/lib/telemetry/audit";

const VALID_LOCALES = new Set(["en", "de", "ar"]);
const VALID_STATUSES = new Set(["all", "live", "upcoming", "completed"]);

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
    let body: { id?: number; locale?: string; title?: string; status?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body." },
        { status: 400 },
      );
    }

    if (typeof body.id !== "number" || !Number.isInteger(body.id)) {
      return NextResponse.json(
        { success: false, error: "Invalid or missing id." },
        { status: 400 },
      );
    }

    if (!body.locale || !VALID_LOCALES.has(body.locale)) {
      return NextResponse.json(
        { success: false, error: "Invalid locale. Expected: en, de, or ar." },
        { status: 400 },
      );
    }

    if (typeof body.title !== "string" || body.title.length === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid or missing title." },
        { status: 400 },
      );
    }

    if (
      !body.status ||
      !VALID_STATUSES.has(body.status) ||
      body.status === "all"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid status. Expected: live, upcoming, or completed.",
        },
        { status: 400 },
      );
    }

    const locale = body.locale as "en" | "de" | "ar";
    const titleCol = `title_${locale}`;
    const db = openDb();
    try {
      db.prepare(
        `UPDATE events SET status = ?, ${titleCol} = ? WHERE id = ?`,
      ).run(body.status, body.title, body.id);
    } finally {
      db.close();
    }

    audit("event.update", "#" + body.id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.log("[api] PUT /api/events error", e);
    return NextResponse.json(
      { success: false, error: String(e) },
      { status: 500 },
    );
  }
}
