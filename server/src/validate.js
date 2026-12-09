// Keep in sync with src/data/demoReports.js in the frontend.
export const REPORT_TYPES = [
  "Steps with no ramp",
  "Broken lift or elevator",
  "Blocked path",
  "Missing dropped kerb",
  "Road works",
  "Unsafe crossing",
  "Other",
];
export const SEVERITIES = ["Low", "Medium", "High"];

// Removes control characters and collapses odd whitespace; React escapes output,
// but clean data is still better for every other consumer.
const clean = (v) =>
  typeof v === "string"
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim()
    : "";

/** Returns { value } or { errors }. Client-sent id, createdAt and confirmations are ignored. */
export function validateNewReport(body) {
  const input = body && typeof body === "object" ? body : {};
  const errors = {};

  const type = clean(input.type);
  const severity = clean(input.severity);
  const location = clean(input.location);
  const description = clean(input.description);

  if (!REPORT_TYPES.includes(type)) errors.type = "Unknown type of problem.";
  if (!SEVERITIES.includes(severity)) errors.severity = "Severity must be Low, Medium or High.";
  if (!location) errors.location = "Enter where the problem is.";
  else if (location.length > 200) errors.location = "Location must be 200 characters or fewer.";
  if (description.length < 10) errors.description = "Describe it in at least 10 characters.";
  else if (description.length > 1000) errors.description = "Description must be 1000 characters or fewer.";

  return Object.keys(errors).length
    ? { errors }
    : { value: { type, severity, location, description } };
}
