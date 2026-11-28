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
  if (process.env.DB_CLIENT?.toLowerCase() === "mariadb") {
    return import("./mariadb-store");
  }
  return import("./postgres-store");
}
