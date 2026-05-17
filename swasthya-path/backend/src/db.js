import Database from "better-sqlite3";
import fs from "fs";
import { fileURLToPath } from "url";
import path from "path";
import { seedSubstitutes } from "./seedData.js";
import { runMigrations } from "./migrations.js";
import { backfillSubstituteMeta } from "./substituteMeta.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "..", "data", "swasthya.db");

export function getDb() {
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  return db;
}

export function initDb() {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      user_name TEXT,
      room TEXT DEFAULT 'lobby',
      message TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS substitutes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      source_item TEXT NOT NULL,
      substitute_item TEXT NOT NULL,
      notes TEXT,
      protein_source_g REAL,
      protein_sub_g REAL,
      allergy_tag TEXT,
      image_url TEXT,
      amount_text TEXT,
      portion_child TEXT,
      portion_adult TEXT,
      portion_senior TEXT
    );
  `);

  const count = db.prepare("SELECT COUNT(*) as c FROM substitutes").get();
  if (count.c === 0) seedSubstitutes(db);

  runMigrations(db);
  backfillSubstituteMeta(db);

  const adminEmail = process.env.ADMIN_EMAIL;
  if (adminEmail) {
    db.prepare("UPDATE users SET is_admin = 1 WHERE email = ?").run(adminEmail.toLowerCase().trim());
  }

  db.close();
}
