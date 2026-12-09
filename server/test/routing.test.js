import { test } from "node:test";
import assert from "node:assert/strict";
import { createRoutingService, RoutingServiceError } from "../src/routingService.js";

test("routing geocodes global place names and requests the wheelchair profile", async () => {
  const calls = [];
  const routing = createRoutingService({
    apiKey: "test-key",
    fetchImpl: async (url, options) => {
      calls.push({ url: new URL(url), options });
      if (new URL(url).pathname === "/pelias/v1/search") {
        const start = new URL(url).searchParams.get("text") === "Start";
        const coordinates = start ? [36.8, -1.3] : [36.9, -1.2];
        return {
          ok: true,
          json: async () => ({
            features: [{ geometry: { coordinates }, properties: { label: start ? "Start, City" : "End, City" } }],
          }),
        };
      }

      return {
        ok: true,
        json: async () => ({
          features: [
            {
              geometry: { coordinates: [[36.8, -1.3], [36.85, -1.25]] },
              properties: {
                summary: { distance: 1250, duration: 900 },
                segments: [{ steps: [{ instruction: "Continue north" }] }],
              },
            },
          ],
        }),
      };
    },
  });

  const result = await routing.plan({ from: "Start", to: "End", stepFree: true });
  const geocodeCall = calls.find(({ url }) => url.pathname === "/pelias/v1/search");
  const directionCall = calls.find(({ url }) => url.pathname.includes("/directions/"));
  assert.equal(geocodeCall.url.origin, "https://api.heigit.org");
  assert.equal(directionCall.url.origin, "https://api.heigit.org");
  assert.equal(directionCall.url.pathname, "/openrouteservice/v2/directions/wheelchair/geojson");
  assert.equal(directionCall.options.headers.Authorization, "test-key");
  assert.deepEqual(result.route.geometry, [[-1.3, 36.8], [-1.25, 36.85]]);
  assert.equal(result.route.distanceKm, 1.3);
  assert.equal(result.route.instructions[0], "Continue north");
  assert.deepEqual(result.origin.position, [-1.3, 36.8]);
});

test("routing refuses requests until an ORS key is configured", async () => {
  const routing = createRoutingService({ apiKey: "" });
  await assert.rejects(
    routing.plan({ from: "Start", to: "End", stepFree: false }),
    (error) => error instanceof RoutingServiceError && error.status === 503
  );
});

test("routing reports rejected API keys distinctly", async () => {
  const routing = createRoutingService({
    apiKey: "test-key",
    fetchImpl: async () => ({ ok: false, status: 401 }),
  });

  await assert.rejects(
    routing.plan({ from: "Start", to: "End", stepFree: false }),
    (error) =>
      error instanceof RoutingServiceError &&
      error.status === 502 &&
      error.message.includes("rejected ORS_API_KEY")
  );
});

test("routing explains when the provider cannot route the selected places", async () => {
  const routing = createRoutingService({
    apiKey: "test-key",
    fetchImpl: async (url) => {
      if (new URL(url).pathname === "/pelias/v1/search") {
        return {
          ok: true,
          json: async () => ({
            features: [
              {
                geometry: { coordinates: [13.4, 52.5] },
                properties: { label: "Berlin, Germany" },
              },
            ],
          }),
        };
      }

      return { ok: false, status: 400 };
    },
  });

  await assert.rejects(
    routing.plan({ from: "Start", to: "End", stepFree: false }),
    (error) =>
      error instanceof RoutingServiceError &&
      error.message.includes("Add more location details")
  );
});
