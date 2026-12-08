// DEMONSTRATION GEOMETRY — illustrative coordinates, not surveyed paths.
// Phase 8 replaces these with real routing from OpenStreetMap.

export const MAP_CENTER = [-1.2925, 36.817];

export const START = { name: "Central Bus Station", position: [-1.2864, 36.8272] };
export const END = { name: "Regional Hospital", position: [-1.3012, 36.8073] };

export const routeLines = {
  fast: [
    [-1.2864, 36.8272],
    [-1.2895, 36.8215],
    [-1.2938, 36.8165],
    [-1.2985, 36.8112],
    [-1.3012, 36.8073],
  ],
  ramp: [
    [-1.2864, 36.8272],
    [-1.2872, 36.8225],
    [-1.2915, 36.8205],
    [-1.2962, 36.8165],
    [-1.3005, 36.8118],
    [-1.3012, 36.8073],
  ],
  bus: [
    [-1.2864, 36.8272],
    [-1.2842, 36.8205],
    [-1.2905, 36.8145],
    [-1.2978, 36.8085],
    [-1.3012, 36.8073],
  ],
  quiet: [
    [-1.2864, 36.8272],
    [-1.2888, 36.8248],
    [-1.2935, 36.8225],
    [-1.2968, 36.8142],
    [-1.3012, 36.8073],
  ],
};

export const hazardMarkers = [
  {
    id: "h1",
    routeId: "fast",
    position: [-1.2938, 36.8165],
    label: "Footbridge with 14 steps at the river crossing",
  },
  {
    id: "h2",
    routeId: "ramp",
    position: [-1.2915, 36.8205],
    label: "Road works on Market St: path narrows to 1.1 m",
  },
];