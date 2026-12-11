import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openDb } from "../src/db.js";
import { createApp } from "../src/app.js";

let server, base, db;
const ORIGIN = "http://localhost:5173";
const config = {
  corsOrigins: [ORIGIN],
  voterSalt: "test",
  moderatorToken: "test-moderator-token",
  staticDir: "/nonexistent",
  trustProxy: 0,
};

before(async () => {
  db = openDb(":memory:");
  server = createApp({ db, config, limits: false }).listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://localhost:${server.address().port}/api`;
});
after(() => {
  server.close();
  db.close();
});

const post = (path, body, raw = false) =>
  fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: raw ? body : JSON.stringify(body),
  });

const valid = {
  type: "Blocked path",
  location: "Moi Avenue",
  description: "A parked lorry blocks the whole pavement.",
  severity: "Medium",
};

test("health check", async () => {
  const res = await fetch(base + "/health");
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("CSP permits the configured Google Fonts resources", async () => {
  const res = await fetch(base + "/health");
  const policy = res.headers.get("content-security-policy");
  assert.match(policy, /style-src[^;]*https:\/\/fonts\.googleapis\.com/);
  assert.match(policy, /font-src[^;]*https:\/\/fonts\.gstatic\.com/);
});

test("list returns the three seed reports in the shape the frontend expects", async () => {
  const list = await (await fetch(base + "/reports")).json();
  assert.equal(list.length, 3);
  assert.equal(list[0].id, "seed-3"); // newest first
  const r = list.find((x) => x.id === "seed-1");
  assert.deepEqual(Object.keys(r).sort(), [
    "confirmations", "createdAt", "demo", "description", "id", "location", "severity", "status", "type",
  ]);
  assert.equal(r.demo, true);
  assert.equal(r.status, "approved");
  assert.equal(r.confirmations, 6);
});

test("create: new reports stay private until approved", async () => {
  const res = await post("/reports", { ...valid, id: "evil", confirmations: 999, createdAt: "2000-01-01", demo: true });
  assert.equal(res.status, 202);
  const r = await res.json();
  assert.match(r.id, /^r-/);
  assert.notEqual(r.id, "evil");
  assert.equal(r.confirmations, 0);
  assert.notEqual(r.createdAt, "2000-01-01");
  assert.equal(r.demo, undefined);
  assert.equal(r.status, "pending");
  const list = await (await fetch(base + "/reports")).json();
  assert.equal(list.some((report) => report.id === r.id), false);

  const unauthorized = await fetch(`${base}/admin/reports`);
  assert.equal(unauthorized.status, 401);
  const authorized = await fetch(`${base}/admin/reports`, {
    headers: { Authorization: "Bearer test-moderator-token" },
  });
  assert.equal(authorized.status, 200);
  assert.ok((await authorized.json()).some((report) => report.id === r.id));

  const approved = await post(`/admin/reports/${r.id}`, { status: "approved" });
  assert.equal(approved.status, 401);
  const moderation = await fetch(`${base}/admin/reports/${r.id}`, {
    method: "POST",
    headers: {
      Authorization: "Bearer test-moderator-token",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status: "approved" }),
  });
  assert.equal(moderation.status, 200);
  assert.equal((await moderation.json()).status, "approved");
  const visible = await (await fetch(base + "/reports")).json();
  assert.ok(visible.some((report) => report.id === r.id));
});

test("create: rejects invalid input with field messages", async () => {
  const res = await post("/reports", { type: "Nope", severity: "Huge", location: " ", description: "short" });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.deepEqual(Object.keys(body.fields).sort(), ["description", "location", "severity", "type"]);
});

test("create: malformed JSON gives 400, not 500", async () => {
  const res = await post("/reports", "{oops", true);
  assert.equal(res.status, 400);
});

test("confirm: counts once per person and is idempotent", async () => {
  const first = await (await post("/reports/seed-2/confirm", {})).json();
  assert.equal(first.confirmations, 4);
  const again = await post("/reports/seed-2/confirm", {});
  assert.equal(again.status, 200);
  assert.equal((await again.json()).confirmations, 4);
});

test("confirm: unknown report is 404", async () => {
  assert.equal((await post("/reports/does-not-exist/confirm", {})).status, 404);
});

test("CORS allows the frontend origin and blocks others", async () => {
  const ok = await fetch(base + "/reports", { headers: { Origin: ORIGIN } });
  assert.equal(ok.headers.get("access-control-allow-origin"), ORIGIN);
  const bad = await fetch(base + "/reports", { headers: { Origin: "http://evil.example" } });
  assert.equal(bad.headers.get("access-control-allow-origin"), null);
});

test("unknown API route is a JSON 404", async () => {
  const res = await fetch(base + "/nothing");
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: "Not found." });
});

test("route API validates input before calling the routing provider", async () => {
  const response = await post("/routes", { from: "", to: "Nairobi", stepFree: true });
  assert.equal(response.status, 400);
  const invalidSelection = await post("/routes", {
    origin: { name: "Origin", coordinates: [200, 2] },
    destination: { name: "Destination", coordinates: [3, 4] },
    stepFree: true,
  });
  assert.equal(invalidSelection.status, 400);
});

test("place search returns candidate matches and routes the selected coordinates", async () => {
  const routeResponse = {
    origin: { name: "Origin", position: [1, 2] },
    destination: { name: "Destination", position: [3, 4] },
    route: { id: "wheelchair", geometry: [[1, 2], [3, 4]] },
  };
  const matches = {
    originCandidates: [{ name: "Origin", coordinates: [1, 2] }],
    destinationCandidates: [{ name: "Destination", coordinates: [3, 4] }],
  };
  const routeServer = createApp({
    db,
    config,
    limits: false,
    routing: {
      searchPlaces: async ({ from, to }) => {
        assert.deepEqual({ from, to }, { from: "A", to: "B" });
        return matches;
      },
      plan: async ({ origin, destination, stepFree }) => {
        assert.deepEqual({ origin, destination, stepFree }, {
          origin: matches.originCandidates[0],
          destination: matches.destinationCandidates[0],
          stepFree: true,
        });
        return routeResponse;
      },
    },
  }).listen(0);
  await new Promise((resolve) => routeServer.once("listening", resolve));
  const routeBase = `http://127.0.0.1:${routeServer.address().port}/api`;
  try {
    const placesResponse = await fetch(routeBase + "/places", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from: "A", to: "B" }),
    });
    assert.equal(placesResponse.status, 200);
    assert.deepEqual(await placesResponse.json(), matches);

    const response = await fetch(routeBase + "/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origin: matches.originCandidates[0],
        destination: matches.destinationCandidates[0],
        stepFree: true,
      }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), routeResponse);
  } finally {
    await new Promise((resolve) => routeServer.close(resolve));
  }
});
