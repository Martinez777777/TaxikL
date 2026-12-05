import { GetAdminContentResponse } from "@workspace/api-zod";
import type { ContentBundle } from "@workspace/api-zod";
import type { SiteStore } from "./site-store";

let storedContent: ContentBundle | null = null;
let storedAdmin: {
  passwordHash: string;
  passwordChangeRequired: boolean;
} | null = null;
const sessions = new Map<string, Date>();

export const memoryStore: SiteStore = {
  async initialize(content, initialPasswordHash) {
    if (storedContent === null) {
      storedContent = structuredClone(content);
    }
    if (storedAdmin === null) {
      storedAdmin = {
        passwordHash: initialPasswordHash,
        passwordChangeRequired: true,
      };
    }
  },
  async getContent() {
    return storedContent ? GetAdminContentResponse.parse(storedContent) : null;
  },
  async saveContent(content: ContentBundle) {
    storedContent = structuredClone(content);
  },
  async getAdmin() {
    return storedAdmin ? { ...storedAdmin } : null;
  },
  async saveAdmin(passwordHash: string, passwordChangeRequired: boolean) {
    storedAdmin = { passwordHash, passwordChangeRequired };
  },
  async addSession(tokenHash: string, expiresAt: Date) {
    sessions.set(tokenHash, expiresAt);
  },
  async hasSession(tokenHash: string) {
    const expiresAt = sessions.get(tokenHash);
    if (!expiresAt) return false;
    if (expiresAt.getTime() <= Date.now()) {
      sessions.delete(tokenHash);
      return false;
    }
    return true;
  },
  async removeSession(tokenHash: string) {
    sessions.delete(tokenHash);
  },
  async removeExpiredSessions() {
    const now = Date.now();
    for (const [tokenHash, expiresAt] of sessions.entries()) {
      if (expiresAt.getTime() <= now) {
        sessions.delete(tokenHash);
      }
    }
  },
};

export const initialize = memoryStore.initialize;
export const getContent = memoryStore.getContent;
export const saveContent = memoryStore.saveContent;
export const getAdmin = memoryStore.getAdmin;
export const saveAdmin = memoryStore.saveAdmin;
export const addSession = memoryStore.addSession;
export const hasSession = memoryStore.hasSession;
export const removeSession = memoryStore.removeSession;
export const removeExpiredSessions = memoryStore.removeExpiredSessions;
