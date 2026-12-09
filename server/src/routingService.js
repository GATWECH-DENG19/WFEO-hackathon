const HEIGIT_API_URL = "https://api.heigit.org";

export class RoutingServiceError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

export function isPlace(value) {
  const coordinates = value?.coordinates;
  return (
    typeof value?.name === "string" &&
    value.name.trim().length > 0 &&
    value.name.length <= 500 &&
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    Number.isFinite(coordinates[0]) &&
    coordinates[0] >= -180 &&
    coordinates[0] <= 180 &&
    Number.isFinite(coordinates[1]) &&
    coordinates[1] >= -90 &&
    coordinates[1] <= 90
  );
}

export function createRoutingService({ apiKey, fetchImpl = fetch }) {
  async function request(url, options = {}) {
    if (!apiKey) {
      throw new RoutingServiceError(
        "Live routing is not configured. Set ORS_API_KEY on the API server.",
        503
      );
    }

    let response;
    try {
      response = await fetchImpl(url, {
        ...options,
        headers: {
          Authorization: apiKey,
          ...options.headers,
        },
        signal: AbortSignal.timeout(30000),
      });
    } catch (error) {
      const causeCode =
        error && typeof error === "object" ? error.cause?.code : undefined;
      console.error("Routing provider request failed", {
        host: new URL(url).host,
        path: new URL(url).pathname,
        name: error instanceof Error ? error.name : "UnknownError",
        code: typeof causeCode === "string" ? causeCode : undefined,
      });
      throw new RoutingServiceError("The routing service is temporarily unavailable.");
    }

    if (!response.ok) {
      console.error("Routing provider returned an error", {
        host: new URL(url).host,
        path: new URL(url).pathname,
        status: response.status,
      });
      if (response.status === 401 || response.status === 403) {
        throw new RoutingServiceError(
          "The routing provider rejected ORS_API_KEY or does not allow this service. Check the key and account permissions."
        );
      }
      throw new RoutingServiceError(
        response.status === 429
          ? "The routing service is busy. Please try again shortly."
          : response.status === 400
            ? "The selected places could not be routed with this route type. Choose different place matches or try another route type."
          : "The routing service could not complete this request."
      );
    }

    try {
      return await response.json();
    } catch {
      throw new RoutingServiceError("The routing service returned an invalid response.");
    }
  }

  async function geocodeCandidates(text) {
    const url = new URL("/pelias/v1/search", HEIGIT_API_URL);
    url.searchParams.set("text", text);
    url.searchParams.set("size", "5");
    const result = await request(url);
    const features = Array.isArray(result.features) ? result.features : [];
    return features
      .map((feature) => {
        const coordinates = feature?.geometry?.coordinates;
        const place = {
          name: feature?.properties?.label || text,
          coordinates: Array.isArray(coordinates) ? coordinates.slice(0, 2) : [],
        };
        return isPlace(place) ? place : null;
      })
      .filter(Boolean);
  }

  async function geocode(text) {
    const candidates = await geocodeCandidates(text);
    if (candidates.length === 0) {
      throw new RoutingServiceError(
        "We could not find a matching place. Add a city or country to make the location more specific.",
        422
      );
    }
    return candidates[0];
  }

  async function searchPlaces({ from, to }) {
    const [originCandidates, destinationCandidates] = await Promise.all([
      geocodeCandidates(from),
      geocodeCandidates(to),
    ]);
    return { originCandidates, destinationCandidates };
  }

  async function plan({ from, to, origin, destination, stepFree }) {
    let resolvedOrigin;
    let resolvedDestination;
    if (origin !== undefined || destination !== undefined) {
      if (!isPlace(origin) || !isPlace(destination)) {
        throw new RoutingServiceError(
          "Choose a matching place for both the start and destination.",
          400
        );
      }
      resolvedOrigin = origin;
      resolvedDestination = destination;
    } else {
      [resolvedOrigin, resolvedDestination] = await Promise.all([geocode(from), geocode(to)]);
    }

    const profile = stepFree ? "wheelchair" : "foot-walking";
    const result = await request(
      `${HEIGIT_API_URL}/openrouteservice/v2/directions/${profile}/geojson`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coordinates: [resolvedOrigin.coordinates, resolvedDestination.coordinates],
        }),
      }
    );
    const feature = result.features?.[0];
    const coordinates = feature?.geometry?.coordinates;
    const summary = feature?.properties?.summary;

    if (
      !Array.isArray(coordinates) ||
      coordinates.length < 2 ||
      !coordinates.every(
        (point) =>
          Array.isArray(point) &&
          point.length >= 2 &&
          point.slice(0, 2).every(Number.isFinite)
      ) ||
      !Number.isFinite(summary?.distance) ||
      !Number.isFinite(summary?.duration)
    ) {
      throw new RoutingServiceError("No route was found for these locations.", 422);
    }

    const instructions = (feature.properties.segments || [])
      .flatMap((segment) => segment.steps || [])
      .map((step) => step.instruction)
      .filter((instruction) => typeof instruction === "string" && instruction.trim());

    return {
      origin: {
        name: resolvedOrigin.name,
        position: [resolvedOrigin.coordinates[1], resolvedOrigin.coordinates[0]],
      },
      destination: {
        name: resolvedDestination.name,
        position: [resolvedDestination.coordinates[1], resolvedDestination.coordinates[0]],
      },
      route: {
        id: profile,
        name: stepFree ? "Wheelchair route" : "Walking route",
        minutes: Math.max(1, Math.round(summary.duration / 60)),
        distanceKm: Math.round((summary.distance / 1000) * 10) / 10,
        fare: "Free",
        suitable: true,
        stepFree,
        reasons: [stepFree ? "Wheelchair routing profile" : "Walking profile"],
        features: [],
        hazards: [],
        geometry: coordinates.map(([longitude, latitude]) => [latitude, longitude]),
        instructions,
      },
    };
  }

  return { searchPlaces, plan };
}
