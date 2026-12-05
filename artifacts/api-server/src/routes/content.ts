import { Router, type IRouter } from "express";
import {
  AdminLoginBody,
  AdminLoginResponse,
  AdminLogoutResponse,
  ChangeAdminPasswordBody,
  ChangeAdminPasswordResponse,
  GetAdminContentResponse,
  GetAdminSessionResponse,
  GetPublicContentParams,
  GetPublicContentResponse,
  SaveAdminContentBody,
  SaveAdminContentResponse,
} from "@workspace/api-zod";
import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import bcrypt from "bcryptjs";
import type { Request, RequestHandler } from "express";
import { defaultContent } from "../lib/default-content";
import { getSiteStore } from "../lib/site-store";

const router: IRouter = Router();
const cookieName = "chauffeur_admin";
const sessionDurationMs = 8 * 60 * 60 * 1000;
const defaultPasswordHash = hashPassword("admin123");
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  if (
    stored.startsWith("$2y$") ||
    stored.startsWith("$2b$") ||
    stored.startsWith("$2a$")
  ) {
    const normalized = stored.startsWith("$2y$")
      ? `$2b$${stored.slice(4)}`
      : stored;
    return bcrypt.compareSync(password, normalized);
  }

  const [algorithm, salt, expectedHex] = stored.split("$");
  if (algorithm !== "scrypt" || !salt || !expectedHex) return false;

  const expected = Buffer.from(expectedHex, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function initializeContent(): Promise<void> {
  const store = await getSiteStore();
  await store.initialize(defaultContent, defaultPasswordHash);
}

async function currentAdmin(
  req: Request,
): Promise<{ authenticated: boolean; passwordChangeRequired: boolean }> {
  const token = req.cookies?.[cookieName];
  if (typeof token !== "string" || token.length < 32) {
    return { authenticated: false, passwordChangeRequired: false };
  }

  const store = await getSiteStore();
  if (!(await store.hasSession(hashSessionToken(token)))) {
    return { authenticated: false, passwordChangeRequired: false };
  }

  const admin = await store.getAdmin();

  return {
    authenticated: true,
    passwordChangeRequired: admin?.passwordChangeRequired ?? false,
  };
}

const requireAdmin: RequestHandler = async (req, res, next): Promise<void> => {
  await initializeContent();
  const session = await currentAdmin(req);
  if (!session.authenticated) {
    res.status(401).json({ error: "Sign-in required" });
    return;
  }
  next();
};

router.get("/content/:locale", async (req, res): Promise<void> => {
  const parsedParams = GetPublicContentParams.safeParse(req.params);
  if (!parsedParams.success) {
    res.status(400).json({ error: "Unsupported language" });
    return;
  }

  await initializeContent();
  const store = await getSiteStore();
  const bundle = GetAdminContentResponse.parse(
    (await store.getContent()) ?? defaultContent,
  );
  res.setHeader("Cache-Control", "no-store");
  res.json(GetPublicContentResponse.parse(bundle[parsedParams.data.locale]));
});

router.get("/admin/session", async (req, res): Promise<void> => {
  await initializeContent();
  res.json(GetAdminSessionResponse.parse(await currentAdmin(req)));
});

router.post("/admin/login", async (req, res): Promise<void> => {
  const parsedBody = AdminLoginBody.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: "Enter your password." });
    return;
  }

  const clientKey = req.ip ?? "unknown";
  const now = Date.now();
  const attempt = loginAttempts.get(clientKey);
  if (attempt && attempt.resetAt > now && attempt.count >= 8) {
    res.status(429).json({ error: "Too many attempts. Try again later." });
    return;
  }

  await initializeContent();
  const store = await getSiteStore();
  const admin = await store.getAdmin();

  if (!admin || !verifyPassword(parsedBody.data.password, admin.passwordHash)) {
    const nextAttempt =
      attempt && attempt.resetAt > now
        ? { count: attempt.count + 1, resetAt: attempt.resetAt }
        : { count: 1, resetAt: now + 15 * 60 * 1000 };
    loginAttempts.set(clientKey, nextAttempt);
    res.status(401).json({ error: "Incorrect password." });
    return;
  }

  loginAttempts.delete(clientKey);
  const token = randomBytes(32).toString("hex");
  await store.removeExpiredSessions();
  await store.addSession(
    hashSessionToken(token),
    new Date(now + sessionDurationMs),
  );
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure:
      req.secure ||
      req.headers["x-forwarded-proto"] === "https" ||
      process.env.NODE_ENV === "production",
    sameSite:
      req.secure ||
      req.headers["x-forwarded-proto"] === "https" ||
      process.env.NODE_ENV === "production"
        ? "none"
        : "lax",
    path: "/",
    maxAge: sessionDurationMs,
  });
  res.json(
    AdminLoginResponse.parse({
      authenticated: true,
      passwordChangeRequired: admin.passwordChangeRequired,
    }),
  );
});

router.post("/admin/logout", async (req, res): Promise<void> => {
  const token = req.cookies?.[cookieName];
  if (typeof token === "string") {
    const store = await getSiteStore();
    await store.removeSession(hashSessionToken(token));
  }
  res.clearCookie(cookieName, {
    httpOnly: true,
    secure:
      req.secure ||
      req.headers["x-forwarded-proto"] === "https" ||
      process.env.NODE_ENV === "production",
    sameSite:
      req.secure ||
      req.headers["x-forwarded-proto"] === "https" ||
      process.env.NODE_ENV === "production"
        ? "none"
        : "lax",
    path: "/",
  });
  res.json(
    AdminLogoutResponse.parse({
      authenticated: false,
      passwordChangeRequired: false,
    }),
  );
});

router.get("/admin/content", requireAdmin, async (_req, res): Promise<void> => {
  const store = await getSiteStore();
  res.json(
    GetAdminContentResponse.parse(
      (await store.getContent()) ?? defaultContent,
    ),
  );
});

router.put("/admin/content", requireAdmin, async (req, res): Promise<void> => {
  const session = await currentAdmin(req);
  if (session.passwordChangeRequired) {
    res.status(403).json({ error: "Change the temporary password first." });
    return;
  }
  const parsedBody = SaveAdminContentBody.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: parsedBody.error.message });
    return;
  }

  const store = await getSiteStore();
  await store.saveContent(parsedBody.data);
  res.setHeader("Cache-Control", "no-store");
  res.json(SaveAdminContentResponse.parse(parsedBody.data));
});

router.post(
  "/admin/password",
  requireAdmin,
  async (req, res): Promise<void> => {
    const parsedBody = ChangeAdminPasswordBody.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({ error: parsedBody.error.message });
      return;
    }

    const store = await getSiteStore();
    const admin = await store.getAdmin();
    if (!admin || !verifyPassword(parsedBody.data.currentPassword, admin.passwordHash)) {
      res.status(400).json({ error: "Current password is incorrect." });
      return;
    }

    await store.saveAdmin(hashPassword(parsedBody.data.newPassword), false);
    res.json(ChangeAdminPasswordResponse.parse({ success: true }));
  },
);

export default router;
