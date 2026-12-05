import express from "express";
import fs from "node:fs/promises";
import path from "node:path";

try {
  process.loadEnvFile();
} catch {
  // .env is optional
}

import app from "./artifacts/api-server/src/app";
import { defaultContent } from "./artifacts/api-server/src/lib/default-content";
import { logger } from "./artifacts/api-server/src/lib/logger";
import {
  injectSeoMeta,
  resolveLocale,
  resolveOrigin,
} from "./artifacts/api-server/src/lib/seo";
import { getSiteStore } from "./artifacts/api-server/src/lib/site-store";

const port = Number(process.env.PORT || 3000);

function isHtmlPageRequest(req: express.Request): boolean {
  if (req.method !== "GET") return false;
  const p = req.path;
  if (
    p.startsWith("/api/") ||
    p === "/api" ||
    p === "/robots.txt" ||
    p === "/sitemap.xml" ||
    p.startsWith("/@") ||
    p.startsWith("/src/") ||
    p.startsWith("/node_modules/") ||
    p.startsWith("/assets/") ||
    p.startsWith("/images/")
  ) {
    return false;
  }
  return !/\.[a-z0-9]{1,8}$/i.test(p);
}

async function loadSeoContext(req: express.Request) {
  const locale = resolveLocale(req.query.lang);
  const origin = resolveOrigin(req);
  const isAdmin = req.path === "/admin" || req.path.startsWith("/admin/");
  let content = defaultContent[locale];
  try {
    const store = await getSiteStore();
    const bundle = await store.getContent();
    if (bundle?.[locale]) {
      content = bundle[locale];
    }
  } catch (err) {
    logger.warn({ err }, "Could not load SEO content from store; using defaults");
  }
  return { content, locale, origin, pathname: req.path, isAdmin };
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const indexHtmlPath = path.resolve(
      import.meta.dirname,
      "artifacts/sofer-web/index.html",
    );
    const vite = await createViteServer({
      configFile: path.resolve(
        import.meta.dirname,
        "artifacts/sofer-web/vite.config.ts",
      ),
      server: {
        middlewareMode: true,
        hmr: false,
        allowedHosts: true,
      },
      appType: "spa",
    });

    app.use(async (req, res, next) => {
      if (!isHtmlPageRequest(req)) {
        next();
        return;
      }
      try {
        const rawHtml = await fs.readFile(indexHtmlPath, "utf-8");
        const seo = await loadSeoContext(req);
        const withSeo = injectSeoMeta(rawHtml, seo);
        const transformed = await vite.transformIndexHtml(
          req.originalUrl,
          withSeo,
        );
        res.status(200).type("text/html; charset=utf-8").send(transformed);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const publicDir = path.resolve(
      import.meta.dirname,
      "artifacts/sofer-web/dist/public",
    );
    const distIndexPath = path.join(publicDir, "index.html");

    app.use(express.static(publicDir, { index: false }));
    app.get("*path", async (req, res, next) => {
      try {
        const rawHtml = await fs.readFile(distIndexPath, "utf-8");
        const seo = await loadSeoContext(req);
        res
          .status(200)
          .type("text/html; charset=utf-8")
          .send(injectSeoMeta(rawHtml, seo));
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(port, "0.0.0.0", (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }
    logger.info({ port }, "Server listening on http://0.0.0.0:" + port);
  });
}

startServer().catch((err) => {
  logger.error({ err }, "Failed to start server");
  process.exit(1);
});
