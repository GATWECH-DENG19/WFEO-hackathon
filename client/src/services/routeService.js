import { api } from "./api";
import { demoRoutes } from "../data/demoData";

export async function fetchPlaces({ from, to }) {
  return api.post("/places", { from, to });
}

export async function fetchRoute({ origin, destination, stepFree }) {
  return api.post("/routes", { origin, destination, stepFree });
}

export function planRoutes(settings) {
  const ranked = demoRoutes.map((route) => {
    let score = 100 - route.minutes;
    const reasons = [];
    let suitable = true;

    if (settings.stepFree) {
      if (!route.stepFree) {
        suitable = false;
        score -= 100;
        reasons.push("Contains steps, not step-free");
      } else {
        score += 20;
        reasons.push("Step-free");
      }
    }

    if (settings.simple && route.quiet) {
      score += 10;
      reasons.push("Calm, low-traffic");
    }

    if (route.hazards.length) score -= 5 * route.hazards.length;

    return { ...route, suitable, score, reasons };
  });

  return ranked.sort((a, b) => b.score - a.score);
}

export function describeBest(routes) {
  const best = routes.find((r) => r.suitable);
  if (!best) return "No suitable route found for your needs.";
  const hazard = best.hazards[0] ? ` Warning: ${best.hazards[0]}.` : "";
  return `Best route: ${best.name}, ${best.minutes} minutes, ${best.distanceKm} kilometres.${hazard}`;
}
/** Apply sort and filters; unsuitable routes always sink to the bottom. */
export function applyFilters(routes, { sort = "best", freeOnly = false } = {}) {
  let list = freeOnly ? routes.filter((r) => r.fare === "Free") : [...routes];

  if (sort === "fastest") list.sort((a, b) => a.minutes - b.minutes);
  if (sort === "shortest") list.sort((a, b) => a.distanceKm - b.distanceKm);

  return [...list.filter((r) => r.suitable), ...list.filter((r) => !r.suitable)];
}

/** Text directions (also readable aloud, and useful for deaf users). */
export function buildDirections(route, from, to) {
  if (route.instructions?.length) {
    return [
      `Start at ${route.originName || from}.`,
      ...route.instructions,
      `Arrive at ${route.destinationName || to}.`,
    ];
  }

  return [
    `Start at ${from}.`,
    ...route.features.map((f) => `Along the way: ${f}.`),
    ...route.hazards.map((h) => `Caution: ${h}.`),
    `Arrive at ${to} in about ${route.minutes} minutes.`,
  ];
}