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
  await page.route("**/api/routes", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        origin: { name: "Central Bus Station", position: [-1.2864, 36.8272] },
        destination: { name: "Regional Hospital", position: [-1.3012, 36.8073] },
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
          geometry: [[-1.2864, 36.8272], [-1.3012, 36.8073]],
          instructions: ["Continue to the destination."],
        },
      }),
    })
  );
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
  await page.click("text=Find routes");
  await page.click("text=Show directions >> nth=0");
  await page.waitForTimeout(800);
  await scan(`${mode}  /planner (with results and map)`, page);
  await context.close();
}

await browser.close();
console.log(total === 0 ? "\nAll pages passed." : `\n${total} issue types found.`);
process.exit(total === 0 ? 0 : 1);