// Same demonstration reports the frontend ships with (ids match, so a device
// that cached them locally and a server that has them agree).
export const seedReports = [
  {
    id: "seed-1",
    type: "Steps with no ramp",
    location: "River footbridge, Moi Avenue",
    description: "14 steps and no ramp. Wheelchair users must detour.",
    severity: "High",
    confirmations: 6,
    createdAt: "2026-11-28T09:30:00.000Z",
  },
  {
    id: "seed-2",
    type: "Road works",
    location: "Market St",
    description: "Path narrows to about 1.1 m beside the barrier.",
    severity: "Medium",
    confirmations: 3,
    createdAt: "2026-12-02T14:10:00.000Z",
  },
  {
    id: "seed-3",
    type: "Broken lift or elevator",
    location: "Central Bus Station, platform 2",
    description: "Lift out of service. Out of order sign on the door.",
    severity: "High",
    confirmations: 9,
    createdAt: "2026-12-04T07:45:00.000Z",
  },
];
