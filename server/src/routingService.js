const HEIGIT_API_URL = "https://api.heigit.org";

export class RoutingServiceError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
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
            ? "No route was found for these places with the selected route type. Add more location details or try another route type."
          : "The routing service could not complete this request."
      );
    }

    try {
      return await response.json();
    } catch {
      throw new RoutingServiceError("The routing service returned an invalid response.");
    }
  }

  async function geocode(text) {
    const url = new URL("/pelias/v1/search", HEIGIT_API_URL);
    url.searchParams.set("text", text);
    url.searchParams.set("size", "1");
    const result = await request(url);
    const feature = result.features?.[0];
    const coordinates = feature?.geometry?.coordinates;

    if (
      !Array.isArray(coordinates) ||
      coordinates.length < 2 ||
      !coordinates.slice(0, 2).every(Number.isFinite)
    ) {
      throw new RoutingServiceError(
        "We could not find a matching place. Add a city or country to make the location more specific.",
        422
      );
    }

    return {
      name: feature.properties?.label || text,
      coordinates: coordinates.slice(0, 2),
    };
  }

  async function plan({ from, to, stepFree }) {
    const [origin, destination] = await Promise.all([geocode(from), geocode(to)]);
    const profile = stepFree ? "wheelchair" : "foot-walking";
    const result = await request(
      `${HEIGIT_API_URL}/openrouteservice/v2/directions/${profile}/geojson`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coordinates: [origin.coordinates, destination.coordinates],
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
      origin: { name: origin.name, position: [origin.coordinates[1], origin.coordinates[0]] },
      destination: {
        name: destination.name,
        position: [destination.coordinates[1], destination.coordinates[0]],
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

  return { plan };
}
