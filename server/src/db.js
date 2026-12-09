import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seedReports } from "./seed.js";

// Each entry runs once, in order. Never edit an old one: add a new one.
const migrations = [
  (db) => {
    db.exec(`
      CREATE TABLE reports (
        id            TEXT PRIMARY KEY,
        type          TEXT NOT NULL,
        location      TEXT NOT NULL,
        description   TEXT NOT NULL,
        severity      TEXT NOT NULL CHECK (severity IN ('Low','Medium','High')),
        confirmations INTEGER NOT NULL DEFAULT 0 CHECK (confirmations >= 0),
        created_at    TEXT NOT NULL,
        demo          INTEGER NOT NULL DEFAULT 0
      );
      CREATE INDEX idx_reports_created ON reports (created_at DESC);

      -- One row per (report, anonymous voter) so a person cannot confirm twice.
      CREATE TABLE confirmations (
        report_id  TEXT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
        voter      TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (report_id, voter)
      );
    `);

    const insert = db.prepare(`
      INSERT INTO reports (id, type, location, description, severity, confirmations, created_at, demo)
      VALUES (@id, @type, @location, @description, @severity, @confirmations, @createdAt, 1)
    `);
    for (const r of seedReports) insert.run(r);
  },
  (db) => {
    db.exec(`
      ALTER TABLE reports
      ADD COLUMN status TEXT NOT NULL DEFAULT 'approved'
      CHECK (status IN ('pending', 'approved', 'rejected'));
    `);
  },
];

export function openDb(file) {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");

  const current = db.pragma("user_version", { simple: true });
  for (let v = current; v < migrations.length; v++) {
    db.transaction(() => {
      migrations[v](db);
      db.pragma(`user_version = ${v + 1}`);
    })();
  }
  return db;
}
