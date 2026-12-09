import crypto from "node:crypto";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { validateNewReport } from "../validate.js";

export function reportsRouter({ store, voterSalt, limits = true }) {
  const router = Router();

  const limiter = (limit) =>
    limits
      ? rateLimit({
          windowMs: 15 * 60 * 1000,
          limit,
          standardHeaders: "draft-7",
          legacyHeaders: false,
          message: { error: "Too many requests. Please try again later." },
        })
      : (req, res, next) => next();

  // Anonymous, salted hash of the client IP: lets us allow one confirmation per
  // person without storing the address itself.
  const voterOf = (req) =>
    crypto.createHash("sha256").update(`${voterSalt}:${req.ip}`).digest("hex");

  router.get("/reports", (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json(store.list());
  });

  router.post("/reports", limiter(30), (req, res) => {
    const { value, errors } = validateNewReport(req.body);
    if (errors) return res.status(400).json({ error: "Invalid report.", fields: errors });
    res.status(201).json(store.create(value));
  });

  // Idempotent: confirming twice returns the current report, not an error.
  router.post("/reports/:id/confirm", limiter(120), (req, res) => {
    const report = store.confirm(req.params.id, voterOf(req));
    if (!report) return res.status(404).json({ error: "Report not found." });
    res.json(report);
  });

  return router;
}
