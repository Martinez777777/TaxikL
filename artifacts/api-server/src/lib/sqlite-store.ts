import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { GetAdminContentResponse } from "@workspace/api-zod";
import type { ContentBundle } from "@workspace/api-zod";
import { defaultContent } from "./default-content";
import type { SiteStore } from "./site-store";

const dbPath = path.resolve(
  process.cwd(),
  process.env.SQLITE_DB_PATH || ".local/sofer-test.db",
);
mkdirSync(path.dirname(dbPath), { recursive: true });

const sqlite = new DatabaseSync(dbPath);
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS site_content (
    id INTEGER NOT NULL PRIMARY KEY,
    content TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS site_admin (
    id INTEGER NOT NULL PRIMARY KEY,
    password_hash TEXT NOT NULL,
    password_change_required INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS site_admin_sessions (
    token_hash TEXT NOT NULL PRIMARY KEY,
    expires_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_site_admin_sessions_expiry
    ON site_admin_sessions (expires_at);
`);

function parseContent(raw: string): ContentBundle {
  const parsed = JSON.parse(raw) as Partial<ContentBundle>;
  const merged = {
    sk: { ...defaultContent.sk, ...(parsed.sk ?? {}) },
    en: { ...defaultContent.en, ...(parsed.en ?? {}) },
    de: { ...defaultContent.de, ...(parsed.de ?? {}) },
    uk: { ...defaultContent.uk, ...(parsed.uk ?? {}) },
  };
  return GetAdminContentResponse.parse(merged);
}

export const sqliteStore: SiteStore = {
  async initialize(content, initialPasswordHash) {
    sqlite
      .prepare("INSERT OR IGNORE INTO site_content (id, content) VALUES (1, ?)")
      .run(JSON.stringify(content));
    sqlite
      .prepare(
        "INSERT OR IGNORE INTO site_admin (id, password_hash, password_change_required) VALUES (1, ?, 1)",
      )
      .run(initialPasswordHash);
  },
  async getContent() {
    const row = sqlite
      .prepare("SELECT content FROM site_content WHERE id = 1 LIMIT 1")
      .get() as { content: string } | undefined;
    return row ? parseContent(row.content) : null;
  },
  async saveContent(content: ContentBundle) {
    sqlite
      .prepare(
        `INSERT INTO site_content (id, content, updated_at)
         VALUES (1, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(id) DO UPDATE SET
           content = excluded.content,
           updated_at = CURRENT_TIMESTAMP`,
      )
      .run(JSON.stringify(content));
  },
  async getAdmin() {
    const row = sqlite
      .prepare(
        "SELECT password_hash, password_change_required FROM site_admin WHERE id = 1 LIMIT 1",
      )
      .get() as
      | { password_hash: string; password_change_required: number }
      | undefined;
    return row
      ? {
          passwordHash: row.password_hash,
          passwordChangeRequired: Boolean(row.password_change_required),
        }
      : null;
  },
  async saveAdmin(passwordHash: string, passwordChangeRequired: boolean) {
    sqlite
      .prepare(
        "UPDATE site_admin SET password_hash = ?, password_change_required = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
      )
      .run(passwordHash, passwordChangeRequired ? 1 : 0);
  },
  async addSession(tokenHash: string, expiresAt: Date) {
    sqlite
      .prepare(
        "INSERT OR REPLACE INTO site_admin_sessions (token_hash, expires_at) VALUES (?, ?)",
      )
      .run(tokenHash, expiresAt.toISOString());
  },
  async hasSession(tokenHash: string) {
    const row = sqlite
      .prepare(
        "SELECT token_hash FROM site_admin_sessions WHERE token_hash = ? AND expires_at > ? LIMIT 1",
      )
      .get(tokenHash, new Date().toISOString()) as
      | { token_hash: string }
      | undefined;
    return Boolean(row);
  },
  async removeSession(tokenHash: string) {
    sqlite
      .prepare("DELETE FROM site_admin_sessions WHERE token_hash = ?")
      .run(tokenHash);
  },
  async removeExpiredSessions() {
    sqlite
      .prepare("DELETE FROM site_admin_sessions WHERE expires_at <= ?")
      .run(new Date().toISOString());
  },
};

export const initialize = sqliteStore.initialize;
export const getContent = sqliteStore.getContent;
export const saveContent = sqliteStore.saveContent;
export const getAdmin = sqliteStore.getAdmin;
export const saveAdmin = sqliteStore.saveAdmin;
export const addSession = sqliteStore.addSession;
export const hasSession = sqliteStore.hasSession;
export const removeSession = sqliteStore.removeSession;
export const removeExpiredSessions = sqliteStore.removeExpiredSessions;
