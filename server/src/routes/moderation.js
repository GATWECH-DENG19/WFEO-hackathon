import crypto from "node:crypto";
import { Router } from "express";
import rateLimit from "express-rate-limit";

function isAuthorized(req, token) {
  const authorization = req.get("authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const actual = Buffer.from(supplied);
  const expected = Buffer.from(token || "");
  if (!expected.length || actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export function moderationRouter({ store, token, limits = true }) {
  const router = Router();
  const limiter = limits
    ? rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 20,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: { error: "Too many moderation requests. Please try again later." },
      })
    : (req, res, next) => next();

  router.use(limiter, (req, res, next) => {
    if (!token) return res.status(503).json({ error: "Moderation is not configured." });
    if (!isAuthorized(req, token)) return res.status(401).json({ error: "Unauthorized." });
    next();
  });

  router.get("/reports", (req, res) => {
    const status = req.query.status || "pending";
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid moderation status." });
    }
    res.json(store.listForModeration(status));
  });

  router.post("/reports/:id", (req, res) => {
    const status = req.body?.status;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Status must be approved or rejected." });
    }
    const report = store.moderate(req.params.id, status);
    if (!report) return res.status(404).json({ error: "Pending report not found." });
    res.json(report);
  });

  return router;
}
