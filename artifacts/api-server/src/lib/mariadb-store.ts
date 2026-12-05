import { createPool, type Pool } from "mysql2/promise";
import type { RowDataPacket } from "mysql2";
import { GetAdminContentResponse } from "@workspace/api-zod";
import type { ContentBundle } from "@workspace/api-zod";
import { defaultContent } from "./default-content";
import type { SiteStore } from "./site-store";

function createMariaDbPool(): Pool {
  const rawUrl = process.env.MARIADB_URL;
  if (rawUrl) {
    const url = new URL(rawUrl);
    if (url.protocol !== "mysql:" && url.protocol !== "mariadb:") {
      throw new Error("MARIADB_URL must use the mysql:// or mariadb:// protocol.");
    }
    return createPool({
      host: url.hostname,
      port: Number(url.port || 3306),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.slice(1)),
      waitForConnections: true,
      connectionLimit: 5,
      charset: "utf8mb4",
      timezone: "Z",
    });
  }

  const host = process.env.MYSQL_HOST;
  const user = process.env.MYSQL_USER;
  const password = process.env.MYSQL_PASSWORD;
  const database = process.env.MYSQL_DATABASE;
  if (!host || !user || !password || !database) {
    throw new Error(
      "Set MARIADB_URL or MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE.",
    );
  }
  return createPool({
    host,
    port: Number(process.env.MYSQL_PORT || 3306),
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 5,
    charset: "utf8mb4",
    timezone: "Z",
  });
}

const pool = createMariaDbPool();

interface ContentRow extends RowDataPacket {
  content: string;
}

interface AdminRow extends RowDataPacket {
  password_hash: string;
  password_change_required: number | boolean;
}

interface SessionRow extends RowDataPacket {
  token_hash: string;
}

function parseContent(value: string): ContentBundle {
  const parsed = JSON.parse(value) as Partial<ContentBundle>;
  const merged = {
    sk: { ...defaultContent.sk, ...(parsed.sk ?? {}) },
    en: { ...defaultContent.en, ...(parsed.en ?? {}) },
    de: { ...defaultContent.de, ...(parsed.de ?? {}) },
    uk: { ...defaultContent.uk, ...(parsed.uk ?? {}) },
  };
  return GetAdminContentResponse.parse(merged);
}

export const mariaDbStore: SiteStore = {
  async initialize(content, initialPasswordHash) {
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS site_content (
        id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
        content LONGTEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS site_admin (
        id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
        password_hash VARCHAR(255) NOT NULL,
        password_change_required TINYINT(1) NOT NULL DEFAULT 1,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS site_admin_sessions (
        token_hash CHAR(64) NOT NULL PRIMARY KEY,
        expires_at DATETIME NOT NULL,
        INDEX idx_site_admin_sessions_expiry (expires_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await pool.execute(
      "INSERT IGNORE INTO site_content (id, content) VALUES (1, ?)",
      [JSON.stringify(content)],
    );
    await pool.execute(
      "INSERT IGNORE INTO site_admin (id, password_hash, password_change_required) VALUES (1, ?, 1)",
      [initialPasswordHash],
    );
  },
  async getContent() {
    const [rows] = await pool.execute<ContentRow[]>(
      "SELECT content FROM site_content WHERE id = 1 LIMIT 1",
    );
    return rows[0] ? parseContent(rows[0].content) : null;
  },
  async saveContent(content: ContentBundle) {
    await pool.execute(
      "INSERT INTO site_content (id, content) VALUES (1, ?) ON DUPLICATE KEY UPDATE content = VALUES(content), updated_at = CURRENT_TIMESTAMP",
      [JSON.stringify(content)],
    );
  },
  async getAdmin() {
    const [rows] = await pool.execute<AdminRow[]>(
      "SELECT password_hash, password_change_required FROM site_admin WHERE id = 1 LIMIT 1",
    );
    const row = rows[0];
    return row
      ? {
          passwordHash: row.password_hash,
          passwordChangeRequired: Boolean(row.password_change_required),
        }
      : null;
  },
  async saveAdmin(passwordHash: string, passwordChangeRequired: boolean) {
    await pool.execute(
      "UPDATE site_admin SET password_hash = ?, password_change_required = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
      [passwordHash, passwordChangeRequired ? 1 : 0],
    );
  },
  async addSession(tokenHash: string, expiresAt: Date) {
    await pool.execute(
      "INSERT INTO site_admin_sessions (token_hash, expires_at) VALUES (?, ?)",
      [tokenHash, expiresAt],
    );
  },
  async hasSession(tokenHash: string) {
    const [rows] = await pool.execute<SessionRow[]>(
      "SELECT token_hash FROM site_admin_sessions WHERE token_hash = ? AND expires_at > UTC_TIMESTAMP() LIMIT 1",
      [tokenHash],
    );
    return Boolean(rows[0]);
  },
  async removeSession(tokenHash: string) {
    await pool.execute(
      "DELETE FROM site_admin_sessions WHERE token_hash = ?",
      [tokenHash],
    );
  },
  async removeExpiredSessions() {
    await pool.execute(
      "DELETE FROM site_admin_sessions WHERE expires_at <= UTC_TIMESTAMP()",
    );
  },
};

export const initialize = mariaDbStore.initialize;
export const getContent = mariaDbStore.getContent;
export const saveContent = mariaDbStore.saveContent;
export const getAdmin = mariaDbStore.getAdmin;
export const saveAdmin = mariaDbStore.saveAdmin;
export const addSession = mariaDbStore.addSession;
export const hasSession = mariaDbStore.hasSession;
export const removeSession = mariaDbStore.removeSession;
export const removeExpiredSessions = mariaDbStore.removeExpiredSessions;
