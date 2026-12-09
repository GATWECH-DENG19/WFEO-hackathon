import { Router } from "express";
import rateLimit from "express-rate-limit";
import { isPlace, RoutingServiceError } from "../routingService.js";

export function routingRouter({ routing, limits = true }) {
  const router = Router();
  const limiter = limits
    ? rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 30,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: { error: "Too many route requests. Please try again later." },
      })
    : (req, res, next) => next();

  router.post("/places", limiter, async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const from = typeof body.from === "string" ? body.from.trim() : "";
    const to = typeof body.to === "string" ? body.to.trim() : "";

    if (!from || !to || from.length > 200 || to.length > 200) {
      return res.status(400).json({ error: "Enter start and destination locations (200 characters max)." });
    }

    try {
      res.set("Cache-Control", "no-store");
      res.json(await routing.searchPlaces({ from, to }));
    } catch (error) {
      if (error instanceof RoutingServiceError) {
        return res.status(error.status).json({ error: error.message });
      }
      throw error;
    }
  });

  router.post("/routes", limiter, async (req, res) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const from = typeof body.from === "string" ? body.from.trim() : "";
    const to = typeof body.to === "string" ? body.to.trim() : "";
    const hasSelectedPlaces = body.origin !== undefined || body.destination !== undefined;

    if (hasSelectedPlaces && (!isPlace(body.origin) || !isPlace(body.destination))) {
      return res.status(400).json({ error: "Select a match for both the start and destination." });
    }
    if (!hasSelectedPlaces && (!from || !to || from.length > 200 || to.length > 200)) {
      return res.status(400).json({ error: "Enter start and destination locations (200 characters max)." });
    }
    if (typeof body.stepFree !== "boolean") {
      return res.status(400).json({ error: "Choose whether the route must be step-free." });
    }

    try {
      res.set("Cache-Control", "no-store");
      res.json(
        await routing.plan({
          from,
          to,
          origin: body.origin,
          destination: body.destination,
          stepFree: body.stepFree,
        })
      );
    } catch (error) {
      if (error instanceof RoutingServiceError) {
        return res.status(error.status).json({ error: error.message });
      }
      throw error;
    }
  });

  return router;
}
