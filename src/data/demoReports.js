// DEMONSTRATION REPORTS — illustrative, not real community data.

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

export const seedReports = [
  {
    id: "seed-1",
    type: "Steps with no ramp",
    location: "River footbridge, Moi Avenue",
    description: "14 steps and no ramp. Wheelchair users must detour.",
    severity: "High",
    confirmations: 6,
    createdAt: "2026-11-28T09:30:00.000Z",
    demo: true,
  },
  {
    id: "seed-2",
    type: "Road works",
    location: "Market St",
    description: "Path narrows to about 1.1 m beside the barrier.",
    severity: "Medium",
    confirmations: 3,
    createdAt: "2026-12-02T14:10:00.000Z",
    demo: true,
  },
  {
    id: "seed-3",
    type: "Broken lift or elevator",
    location: "Central Bus Station, platform 2",
    description: "Lift out of service. Out of order sign on the door.",
    severity: "High",
    confirmations: 9,
    createdAt: "2026-12-04T07:45:00.000Z",
    demo: true,
  },
];