export const DEMO_NOTICE =
  "Demonstration data. Routes and obstacles are illustrative and will be replaced by OpenStreetMap and community reports.";

export const demoRoutes = [
  {
    id: "fast",
    name: "Fastest walking route",
    minutes: 18,
    distanceKm: 2.1,
    stepFree: false,
    fare: "Free",
    quiet: false,
    features: ["Shortest distance"],
    hazards: ["Footbridge with 14 steps at the river crossing"],
  },
  {
    id: "ramp",
    name: "Step-free ramp route",
    minutes: 24,
    distanceKm: 2.6,
    stepFree: true,
    fare: "Free",
    quiet: false,
    features: ["Ramps at all crossings", "Tactile paving", "Dropped kerbs"],
    hazards: ["Road works on Market St: path narrows to 1.1 m"],
  },
  {
    id: "bus",
    name: "Low-floor accessible bus",
    minutes: 31,
    distanceKm: 3.4,
    stepFree: true,
    fare: "Low",
    quiet: false,
    features: ["Boarding ramp", "Wheelchair bay", "Stop announcements + screen"],
    hazards: [],
  },
  {
    id: "quiet",
    name: "Quiet, low-traffic route",
    minutes: 27,
    distanceKm: 2.9,
    stepFree: true,
    fare: "Free",
    quiet: true,
    features: ["Level surface", "Benches every 200 m", "Low noise"],
    hazards: [],
  },
];

export const personas = [
  {
    id: "wheelchair",
    title: "Wheelchair user",
    icon: "wheelchair",
    story:
      "Turns on step-free routing. The planner rejects the footbridge and ranks ramp-equipped routes first, flagging the narrow road-works section.",
  },
  {
    id: "blind",
    title: "Blind user",
    icon: "blind",
    story:
      "Turns on voice guidance and high contrast. Results are announced aloud, with obstacle warnings read before the route summary.",
  },
  {
    id: "deaf",
    title: "Deaf user",
    icon: "deaf",
    story:
      "Turns on visual alerts. Every announcement appears as an on-screen banner with text directions, with no dependence on audio.",
  },
  {
    id: "cognitive",
    title: "Cognitive / easy read",
    icon: "cognitive",
    story:
      "Switches to simple mode, a readable font and reduced motion so each screen shows less and is calmer to follow.",
  },
];

export const targetGroups = [
  "People with physical disabilities",
  "Blind and low-vision people",
  "Deaf and hard-of-hearing people",
  "People with cognitive disabilities",
  "Older adults",
  "Children",
  "Pregnant women and carers",
  "Underserved communities",
  "People with temporary injuries",
];

export const criteria = [
  {
    name: "Innovation & Creativity",
    weight: 15,
    how: "Accessibility preferences become shared state that reshapes the UI and, in Phase 5, ranks routes.",
    proof: "Profiles + live route re-ranking",
  },
  {
    name: "Engineering Design & Technical Quality",
    weight: 20,
    how: "Context-driven architecture, reusable components, services layer ready for APIs.",
    proof: "Context, hooks, services, components",
  },
  {
    name: "Feasibility & Practical Implementation",
    weight: 20,
    how: "Runs in any modern browser; uses built-in Web Speech and open data. Nothing speculative.",
    proof: "Working demo in this page",
  },
  {
    name: "Affordability & Sustainability",
    weight: 15,
    how: "100% open-source stack, no paid map or voice API, PWA for low-bandwidth use.",
    proof: "Zero licence cost",
  },
  {
    name: "Inclusiveness, Scalability & Societal Impact",
    weight: 20,
    how: "One app for nine target groups, WCAG-oriented, community-reported obstacles.",
    proof: "Six profiles, keyboard + screen reader",
  },
  {
    name: "Prototype Functionality & Demonstration",
    weight: 10,
    how: "A repeatable three-persona demo scenario on a single page.",
    proof: "Live planner below",
  },
];

export const roadmap = [
  { n: 1, title: "Foundation", status: "done" },
  { n: 2, title: "Design system & accessibility", status: "done" },
  { n: 3, title: "Landing & onboarding", status: "active" },
  { n: 4, title: "Accessibility engine", status: "active" },
  { n: 5, title: "Journey planner", status: "next" },
  { n: 6, title: "Maps & navigation", status: "next" },
  { n: 7, title: "Safety & community", status: "next" },
  { n: 8, title: "Offline & backend", status: "next" },
  { n: 9, title: "Testing & demo", status: "next" },
];