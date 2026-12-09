// Accessibility check: scans every page with axe-core (WCAG 2.0/2.1 A and AA).
// Usage: npm run build, then npm run preview, then in a second terminal: npm run a11y
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";

const BASE = process.env.BASE_URL || "http://localhost:4173";
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}
);
let total = 0;

async function scan(label, page) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  total += violations.length;
  if (!violations.length) {
    console.log(`PASS  ${label}`);
    return;
  }
  console.log(`FAIL  ${label}  (${violations.length} issue types)`);
  for (const v of violations) {
    console.log(`  - [${v.impact}] ${v.id}: ${v.help}`);
    for (const n of v.nodes.slice(0, 3)) console.log(`      ${n.target.join(" ")}`);
  }
}

for (const mode of ["standard", "high-contrast"]) {
  const context = await browser.newContext();
  const page = await context.newPage();
  let routeRequested = false;
  await page.route("**/api/places", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        originCandidates: [
          { name: "Hauptbahnhof, Freudenstadt, Germany", coordinates: [8.428, 48.46] },
          { name: "Berlin Hauptbahnhof, Berlin, Germany", coordinates: [13.369, 52.525] },
        ],
        destinationCandidates: [
          { name: "Berlin, Germany", coordinates: [13.4, 52.5] },
          { name: "Brandenburg Gate, Berlin, Germany", coordinates: [13.377, 52.516] },
        ],
      }),
    })
  );
  await page.route("**/api/routes", (route) => {
    routeRequested = true;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        origin: { name: "Berlin Hauptbahnhof, Berlin, Germany", position: [52.525, 13.369] },
        destination: { name: "Brandenburg Gate, Berlin, Germany", position: [52.516, 13.377] },
        route: {
          id: "wheelchair",
          name: "Wheelchair route",
          minutes: 24,
          distanceKm: 2.6,
          fare: "Free",
          suitable: true,
          stepFree: true,
          reasons: ["Wheelchair routing profile"],
          features: [],
          hazards: [],
          geometry: [[13.369, 52.525], [13.377, 52.516]],
          instructions: ["Continue to the destination."],
        },
      }),
    });
  });
  await page.goto(BASE + "/");
  if (mode === "high-contrast") {
    await page.evaluate(() => {
      localStorage.setItem("im-accessibility-v1", JSON.stringify({ contrast: "high", textScale: 150 }));
    });
  }

  for (const route of ["/", "/onboarding", "/dashboard", "/safety"]) {
    await page.goto(BASE + route);
    await page.waitForTimeout(400);
    await scan(`${mode}  ${route}`, page);
  }

  await page.goto(BASE + "/planner");
  await page.getByLabel("From").fill("Berlin Hauptbahnhof, Germany");
  await page.getByLabel("To").fill("Brandenburg Gate, Berlin, Germany");
  await page.getByRole("button", { name: "Find routes" }).click();
  await page.getByRole("heading", { name: "Choose matching locations" }).waitFor();
  if (routeRequested) {
    throw new Error("Directions were requested before the user selected matched places.");
  }
  if (await page.getByRole("button", { name: "Show directions" }).count()) {
    throw new Error("Route details were visible before the user selected matched places.");
  }
  await page.getByText("Hauptbahnhof, Freudenstadt, Germany").waitFor();
  await scan(`${mode}  /planner (choose places)`, page);
  await page.getByRole("button", { name: "Edit search" }).click();
  if (await page.getByRole("heading", { name: "Choose matching locations" }).count()) {
    throw new Error("Editing the search did not clear the place matches.");
  }
  await page.getByRole("button", { name: "Find routes" }).click();
  await page.getByRole("heading", { name: "Choose matching locations" }).waitFor();
  await page.getByLabel("Berlin Hauptbahnhof, Berlin, Germany").check();
  await page.getByLabel("Brandenburg Gate, Berlin, Germany").check();
  await page.getByRole("button", { name: "Confirm places and find route" }).click();
  await page.getByRole("button", { name: "Show directions" }).waitFor();
  if (!routeRequested) {
    throw new Error("Directions were not requested after the user selected both places.");
  }
  await page.getByRole("button", { name: "Show directions" }).click();
  await page.waitForTimeout(800);
  await scan(`${mode}  /planner (with results and map)`, page);
  await context.close();
}

await browser.close();
console.log(total === 0 ? "\nAll pages passed." : `\n${total} issue types found.`);
process.exit(total === 0 ? 0 : 1);