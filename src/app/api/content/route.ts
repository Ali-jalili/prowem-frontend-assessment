/** @format */

import { NextResponse } from "next/server";
import { openDb } from "@/lib/db";
import { audit } from "@/lib/telemetry/audit";

type TranslationRow = {
  key: string;
  locale: string;
  value: string;
};

type TranslationData = Record<string, Record<string, string>>;

const VALID_LOCALES = new Set(["en", "de", "ar"]);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// GET /api/content?locale=en
export async function GET(request: Request) {
  const start = Date.now();
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale");

  if (!locale || !VALID_LOCALES.has(locale)) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid or missing locale. Expected: en, de, or ar.",
      },
      { status: 400 },
    );
  }

  try {
    await sleep(350);
    const db = openDb();
    let rows: TranslationRow[];
    try {
      rows = db.prepare("SELECT * FROM translations").all() as TranslationRow[];
    } finally {
      db.close();
    }

    const data: TranslationData = {};
    for (let i = 0; i < rows.length; i++) {
      if (!data[rows[i].locale]) {
        data[rows[i].locale] = {};
      }
      data[rows[i].locale][rows[i].key] = rows[i].value;
    }

    console.log(
      "[api] GET /api/content locale=" +
        locale +
        " " +
        (Date.now() - start) +
        "ms",
    );
    const response = NextResponse.json({
      success: true,
      locale,
      data: JSON.parse(JSON.stringify(data)) as TranslationData,
    });
    response.headers.set(
      "Set-Cookie",
      "prowem_lang=" + locale + "; Path=/; SameSite=None",
    );
    return response;
  } catch (e) {
    console.log("[api] GET /api/content error", e);
    return NextResponse.json(
      { success: false, error: String(e) },
      { status: 500 },
    );
  }
}

// PUT /api/content   body: { key, locale, value }
export async function PUT(request: Request) {
  try {
    let body: { key?: string; locale?: string; value?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body." },
        { status: 400 },
      );
    }

    if (!body.key || !body.locale || typeof body.value !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "Missing or invalid fields. Required: key, locale, value.",
        },
        { status: 400 },
      );
    }

    if (!VALID_LOCALES.has(body.locale)) {
      return NextResponse.json(
        { success: false, error: "Invalid locale. Expected: en, de, or ar." },
        { status: 400 },
      );
    }

    const db = openDb();
    try {
      db.prepare(
        "UPDATE translations SET value = ? WHERE key = ? AND locale = ?",
      ).run(body.value, body.key, body.locale);
    } finally {
      db.close();
    }

    audit("content.update", body.key + "@" + body.locale);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.log("[api] PUT /api/content error", e);
    return NextResponse.json(
      { success: false, error: String(e) },
      { status: 500 },
    );
  }
}
