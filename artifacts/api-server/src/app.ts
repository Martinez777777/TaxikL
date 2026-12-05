import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { renderRobotsTxt, renderSitemapXml, resolveOrigin } from "./lib/seo";

const app: Express = express();
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/robots.txt", (req, res) => {
  const origin = resolveOrigin(req);
  res.type("text/plain; charset=utf-8").send(renderRobotsTxt(origin));
});

app.get("/sitemap.xml", (req, res) => {
  const origin = resolveOrigin(req);
  res.type("application/xml; charset=utf-8").send(renderSitemapXml(origin));
});

app.use("/api", router);

export default app;
