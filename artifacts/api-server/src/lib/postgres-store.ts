import { GetAdminContentResponse } from "@workspace/api-zod";
import {
  and,
  db,
  eq,
  gt,
  lt,
  siteAdminSessionsTable,
  siteAdminTable,
  siteContentTable,
} from "@workspace/db";
import type { ContentBundle } from "@workspace/api-zod";
import type { SiteStore } from "./site-store";

export const postgresStore: SiteStore = {
  async initialize(content, initialPasswordHash) {
    await db
      .insert(siteContentTable)
      .values({ id: 1, content })
      .onConflictDoNothing();
    await db
      .insert(siteAdminTable)
      .values({
        id: 1,
        passwordHash: initialPasswordHash,
        passwordChangeRequired: true,
      })
      .onConflictDoNothing();
  },
  async getContent() {
    const [row] = await db
      .select({ content: siteContentTable.content })
      .from(siteContentTable)
      .where(eq(siteContentTable.id, 1))
      .limit(1);
    return row ? GetAdminContentResponse.parse(row.content) : null;
  },
  async saveContent(content: ContentBundle) {
    await db
      .insert(siteContentTable)
      .values({ id: 1, content })
      .onConflictDoUpdate({
        target: siteContentTable.id,
        set: { content, updatedAt: new Date() },
      });
  },
  async getAdmin() {
    const [row] = await db
      .select({
        passwordHash: siteAdminTable.passwordHash,
        passwordChangeRequired: siteAdminTable.passwordChangeRequired,
      })
      .from(siteAdminTable)
      .where(eq(siteAdminTable.id, 1))
      .limit(1);
    return row ?? null;
  },
  async saveAdmin(passwordHash: string, passwordChangeRequired: boolean) {
    await db
      .update(siteAdminTable)
      .set({ passwordHash, passwordChangeRequired, updatedAt: new Date() })
      .where(eq(siteAdminTable.id, 1));
  },
  async addSession(tokenHash: string, expiresAt: Date) {
    await db.insert(siteAdminSessionsTable).values({ tokenHash, expiresAt });
  },
  async hasSession(tokenHash: string) {
    const [row] = await db
      .select({ tokenHash: siteAdminSessionsTable.tokenHash })
      .from(siteAdminSessionsTable)
      .where(
        and(
          eq(siteAdminSessionsTable.tokenHash, tokenHash),
          gt(siteAdminSessionsTable.expiresAt, new Date()),
        ),
      )
      .limit(1);
    return Boolean(row);
  },
  async removeSession(tokenHash: string) {
    await db
      .delete(siteAdminSessionsTable)
      .where(eq(siteAdminSessionsTable.tokenHash, tokenHash));
  },
  async removeExpiredSessions() {
    await db
      .delete(siteAdminSessionsTable)
      .where(lt(siteAdminSessionsTable.expiresAt, new Date()));
  },
};

export const initialize = postgresStore.initialize;
export const getContent = postgresStore.getContent;
export const saveContent = postgresStore.saveContent;
export const getAdmin = postgresStore.getAdmin;
export const saveAdmin = postgresStore.saveAdmin;
export const addSession = postgresStore.addSession;
export const hasSession = postgresStore.hasSession;
export const removeSession = postgresStore.removeSession;
export const removeExpiredSessions = postgresStore.removeExpiredSessions;
