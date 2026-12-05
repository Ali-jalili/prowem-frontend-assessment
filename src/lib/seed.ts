import { texts, events, settings, extras } from "./seed-data";
import { tag } from "./telemetry/tag";
import type Database from "better-sqlite3";

const eventInteractionTranslationKeys = [
  "events.loading",
  "events.error",
  "events.retry",
  "events.details_unavailable",
  "events.dismiss",
] as const;

// creates the tables and fills them if they are empty
export function seed(db: Database.Database) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS translations (key TEXT, locale TEXT, value TEXT);" +
      "CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT, status TEXT, image TEXT, teams INTEGER, location TEXT, start_date TEXT, title_en TEXT, title_de TEXT, title_ar TEXT, desc_en TEXT, desc_de TEXT, desc_ar TEXT);" +
      "CREATE TABLE IF NOT EXISTS settings (key TEXT, value TEXT);"
  );

  const insertAll = db.transaction(() => {
    const translationsCount = db
      .prepare<[], { c: number }>("SELECT COUNT(*) as c FROM translations")
      .get();
    if (translationsCount?.c === 0) {
      const insertText = db.prepare("INSERT INTO translations (key, locale, value) VALUES (?, ?, ?)");
      const translationKeys = Object.keys(texts) as Array<keyof typeof texts>;
      for (const key of translationKeys) {
        const translations = texts[key];
        for (const locale of ["en", "de", "ar"] as const) {
          let value = translations[locale];
          if (value === undefined) continue;
          for (const extra of extras) {
            if (extra[0] === key && extra[1] === locale) {
              value += " " + tag(extra[2]);
            }
          }
          insertText.run(key, locale, value);
        }
      }
    }

    const organizerTranslation = texts["nav.organizers"];
    const insertOrganizerTranslationIfMissing = db.prepare(
      "INSERT INTO translations (key, locale, value) SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM translations WHERE key = ? AND locale = ?)",
    );
    for (const locale of ["en", "de", "ar"] as const) {
      insertOrganizerTranslationIfMissing.run(
        "nav.organizers",
        locale,
        organizerTranslation[locale],
        "nav.organizers",
        locale,
      );
    }

    const insertEventInteractionTranslationIfMissing = db.prepare(
      "INSERT INTO translations (key, locale, value) SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM translations WHERE key = ? AND locale = ?)",
    );
    for (const key of eventInteractionTranslationKeys) {
      for (const locale of ["en", "de", "ar"] as const) {
        insertEventInteractionTranslationIfMissing.run(
          key,
          locale,
          texts[key][locale],
          key,
          locale,
        );
      }
    }

    const eventsCount = db
      .prepare<[], { c: number }>("SELECT COUNT(*) as c FROM events")
      .get();
    if (eventsCount?.c === 0) {
      const insertEvent = db.prepare(
        "INSERT INTO events (slug, status, image, teams, location, start_date, title_en, title_de, title_ar, desc_en, desc_de, desc_ar) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      );
      for (const ev of events) {
        insertEvent.run(
          ev.slug,
          ev.status,
          ev.image,
          ev.teams,
          ev.location,
          ev.start_date,
          ev.title_en,
          ev.title_de,
          ev.title_ar,
          ev.desc_en,
          ev.desc_de,
          ev.desc_ar
        );
      }
    }

    const settingsCount = db
      .prepare<[], { c: number }>("SELECT COUNT(*) as c FROM settings")
      .get();
    if (settingsCount?.c === 0) {
      const insertSetting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
      for (const s of settings) {
        insertSetting.run(s[0], s[0] == "internal_ref" ? tag(s[1]) : s[1]);
      }
    }
  });
  insertAll();
}
