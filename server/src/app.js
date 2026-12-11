import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { createReportStore } from "./reportStore.js";
import { createRoutingService } from "./routingService.js";
import { moderationRouter } from "./routes/moderation.js";
import { routingRouter } from "./routes/routing.js";
import { reportsRouter } from "./routes/reports.js";

const TILES = ["https://tile.openstreetmap.org", "https://*.tile.openstreetmap.org"];

export function createApp({ db, config, limits = true, routing }) {
  const app = express();
  app.disable("x-powered-by");
  if (config.trustProxy) app.set("trust proxy", config.trustProxy);

  app.use(
    helmet({
      // The API is called from other origins (the Vite dev server).
      crossOriginResourcePolicy: { policy: "cross-origin" },
      // Matches what the frontend loads: own files, Leaflet's inline styles, OSM map tiles.
      contentSecurityPolicy: {
        directives: {
          "default-src": ["'self'"],
          "script-src": ["'self'"],
          "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          "font-src": ["'self'", "https://fonts.gstatic.com"],
          "img-src": ["'self'", "data:", "blob:", ...TILES],
          "connect-src": ["'self'", ...TILES],
          "worker-src": ["'self'"],
          "manifest-src": ["'self'"],
          "object-src": ["'none'"],
          "frame-ancestors": ["'none'"],
        },
      },
    })
  );

  const store = createReportStore(db);
  const routeService = routing || createRoutingService({ apiKey: config.orsApiKey });

  app.get("/api/health", (req, res) => {
    db.prepare("SELECT 1").get();
    res.json({ status: "ok" });
  });

  app.use(
    "/api",
    cors({ origin: config.corsOrigins, methods: ["GET", "POST"], maxAge: 600 }),
    express.json({ limit: "10kb" }),
    routingRouter({ routing: routeService, limits }),
    reportsRouter({ store, voterSalt: config.voterSalt, limits })
  );
  app.use(
    "/api/admin",
    express.json({ limit: "10kb" }),
    moderationRouter({ store, token: config.moderatorToken, limits })
  );
  app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));

  // Optionally serve the built frontend, so one process hosts the whole app.
  const indexFile = path.join(config.staticDir, "index.html");
  if (fs.existsSync(indexFile)) {
    app.use(
      express.static(config.staticDir, {
        index: false,
        setHeaders(res, file) {
          const name = path.basename(file);
          // Always revalidate these, or users get stuck on old app versions.
          if (["sw.js", "index.html", "manifest.webmanifest"].includes(name)) {
            res.setHeader("Cache-Control", "no-cache");
          } else if (file.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          }
        },
      })
    );
    // Single-page-app fallback for routes like /planner. Missing files with an
    // extension (e.g. a stale /assets/x.js) must 404, never return HTML.
    app.use((req, res, next) => {
      if (!["GET", "HEAD"].includes(req.method) || path.extname(req.path)) return next();
      res.set("Cache-Control", "no-cache").sendFile(indexFile);
    });
  }

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Malformed JSON." });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request too large." });
    console.error(err);
    res.status(500).json({ error: "Something went wrong." });
  });

  return app;
}
