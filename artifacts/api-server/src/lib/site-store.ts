import type { ContentBundle } from "@workspace/api-zod";

export interface SiteStore {
  initialize(content: ContentBundle, initialPasswordHash: string): Promise<void>;
  getContent(): Promise<ContentBundle | null>;
  saveContent(content: ContentBundle): Promise<void>;
  getAdmin(): Promise<{
    passwordHash: string;
    passwordChangeRequired: boolean;
  } | null>;
  saveAdmin(passwordHash: string, passwordChangeRequired: boolean): Promise<void>;
  addSession(tokenHash: string, expiresAt: Date): Promise<void>;
  hasSession(tokenHash: string): Promise<boolean>;
  removeSession(tokenHash: string): Promise<void>;
  removeExpiredSessions(): Promise<void>;
}

export async function getSiteStore(): Promise<SiteStore> {
  if (
    process.env.DB_CLIENT?.toLowerCase() === "mariadb" ||
    process.env.MARIADB_URL ||
    process.env.MYSQL_HOST
  ) {
    return import("./mariadb-store");
  }
  if (process.env.DATABASE_URL) {
    return import("./postgres-store");
  }
  try {
    return await import("./sqlite-store");
  } catch {
    return import("./memory-store");
  }
}
