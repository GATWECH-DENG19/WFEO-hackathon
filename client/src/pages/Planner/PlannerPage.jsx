import { useRef, useState } from "react";
import { MapPin, Search, ArrowUpDown, Volume2, ListOrdered } from "lucide-react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { fetchPlaces, fetchRoute, describeBest, buildDirections } from "../../services/routeService";
import { speak } from "../../utils/speech";
import Button from "../../components/common/Button";
import RouteCard from "../../components/planner/RouteCard";
import RouteMap from "../../components/map/RouteMap";

function PlaceCandidateList({ title, name, candidates, selectedIndex, onSelect }) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-semibold mb-3">{title}</legend>
      {candidates.length ? (
        <div className="space-y-2">
          {candidates.map((place, index) => (
            <label
              key={`${place.name}-${index}`}
              className="flex items-start gap-3 rounded-xl border border-app p-3 cursor-pointer"
            >
              <input
                type="radio"
                name={name}
                value={index}
                checked={selectedIndex === index}
                onChange={() => onSelect(index)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#087e8b]"
              />
              <span>{place.name}</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="text-soft">
          No matches found. Add a city or country to this location and search again.
        </p>
      )}
    </fieldset>
  );
}

export default function PlannerPage() {
  const { settings, update, announce } = useAccessibility();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [routes, setRoutes] = useState([]);
  const [placeMatches, setPlaceMatches] = useState(null);
  const [selectedOriginIndex, setSelectedOriginIndex] = useState(null);
  const [selectedDestinationIndex, setSelectedDestinationIndex] = useState(null);
  const [resolvedPlaces, setResolvedPlaces] = useState(null);
  const [locationsConfirmed, setLocationsConfirmed] = useState(false);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [routeError, setRouteError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const fromInputRef = useRef(null);

  const selected = routes.find((r) => r.id === selectedId);
  const directions = selected ? buildDirections(selected, from, to) : [];

  const clearResults = () => {
    setRoutes([]);
    setPlaceMatches(null);
    setSelectedOriginIndex(null);
    setSelectedDestinationIndex(null);
    setResolvedPlaces(null);
    setLocationsConfirmed(false);
    setSearched(false);
    setRouteError("");
    setSelectedId(null);
  };

  const onSearch = async (e) => {
    e.preventDefault();
    setSearched(true);
    setSelectedId(null);
    setLocationsConfirmed(false);
    setLoading(true);
    setLoadingMessage("Finding matching places...");
    setRouteError("");
    setRoutes([]);
    setPlaceMatches(null);
    setSelectedOriginIndex(null);
    setSelectedDestinationIndex(null);
    setResolvedPlaces(null);
    announce("Searching for matching places.");

    try {
      const matches = await fetchPlaces({ from, to });
      setPlaceMatches(matches);
      if (!matches.originCandidates.length || !matches.destinationCandidates.length) {
        announce("No matches found for one or more locations. Add a city or country and search again.");
      } else {
        announce("Choose the matching start and destination places before finding a route.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not find matching places. Please try again.";
      setRouteError(message);
      announce(message);
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const findRoute = async () => {
    const origin = placeMatches?.originCandidates[selectedOriginIndex];
    const destination = placeMatches?.destinationCandidates[selectedDestinationIndex];
    if (!origin || !destination) return;

    setLoading(true);
    setLoadingMessage("Calculating your route...");
    setRouteError("");
    setRoutes([]);
    setResolvedPlaces(null);
    setLocationsConfirmed(false);
    setSelectedId(null);

    try {
      const result = await fetchRoute({ origin, destination, stepFree: settings.stepFree });
      const route = {
        ...result.route,
        origin: result.origin,
        destination: result.destination,
        originName: result.origin.name,
        destinationName: result.destination.name,
      };
      setRoutes([route]);
      setResolvedPlaces({ from: result.origin.name, to: result.destination.name });
      announce(describeBest([route]));
      setLocationsConfirmed(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not find a route. Please try again.";
      setRouteError(message);
      announce(message);
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
    clearResults();
  };

  const changeMatches = () => {
    setRoutes([]);
    setResolvedPlaces(null);
    setLocationsConfirmed(false);
    setSelectedId(null);
    announce("Choose the matched places you want to use for this route.");
  };

  const editLocations = () => {
    clearResults();
    fromInputRef.current?.focus();
    announce("Edit the locations and search again.");
  };

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-6 py-12">
      <h1 className="text-3xl md:text-4xl font-extrabold">Journey planner</h1>
      <p className="text-soft mt-2">
        Find a global route using OpenStreetMap data. Step-free preferences use the wheelchair routing profile.
      </p>

      <form onSubmit={onSearch} className="card bg-surface border border-app rounded-3xl p-5 sm:p-8 mt-8">
        <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div>
            <label htmlFor="from" className="font-semibold block mb-2">From</label>
            <div className="relative">
              <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" aria-hidden="true" />
              <input id="from" ref={fromInputRef} value={from}
                onChange={(e) => { setFrom(e.target.value); clearResults(); }} required disabled={loading}
                placeholder="Place or street address, city, country"
                className="w-full rounded-xl border-2 border-app bg-surface text-app pl-10 pr-3 py-3.5" />
            </div>
          </div>
          <Button variant="secondary" onClick={swap} disabled={loading}
            aria-label="Swap start and destination" className="md:mb-0">
            <ArrowUpDown size={18} aria-hidden="true" />
          </Button>
          <div>
            <label htmlFor="to" className="font-semibold block mb-2">To</label>
            <div className="relative">
              <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" aria-hidden="true" />
              <input id="to" value={to} disabled={loading}
                onChange={(e) => { setTo(e.target.value); clearResults(); }} required
                placeholder="Place or street address, city, country"
                className="w-full rounded-xl border-2 border-app bg-surface text-app pl-10 pr-3 py-3.5" />
            </div>
          </div>
        </div>

        <fieldset className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          <legend className="font-semibold mb-3">Preferences</legend>
          <label className="flex items-center gap-3 font-medium">
            <input type="checkbox" checked={settings.stepFree}
              disabled={loading}
              onChange={(e) => { update({ stepFree: e.target.checked }); clearResults(); }}
              className="h-6 w-6 accent-[#087e8b]" />
            Step-free only
          </label>
        </fieldset>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={loading}>
            <Search size={18} aria-hidden="true" /> {loading ? "Searching..." : "Find routes"}
          </Button>
          <p className="text-xs text-soft max-w-md">
            Place names are sent to OpenRouteService for lookup. Include a city and country, then confirm
            the matched places. Coverage varies, and wheelchair routing is not a guarantee of safe or accessible conditions.
          </p>
        </div>
      </form>

      {loading && <p role="status" className="mt-8 text-soft">{loadingMessage}</p>}
      {routeError && (
        <p role="alert" className="mt-8 rounded-xl border border-red-500 bg-red-50 p-4 text-red-800">
          {routeError}
        </p>
      )}

      {searched && !loading && placeMatches && !locationsConfirmed && (
        <section className="card bg-surface border border-app rounded-3xl p-6 sm:p-8 mt-10"
          aria-labelledby="place-matches-heading">
          <h2 id="place-matches-heading" className="text-2xl font-bold">Choose matching locations</h2>
          <p className="mt-2 text-soft">
            Select the exact start and destination. The route will use these places only after you confirm.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <PlaceCandidateList
              title="Start location matches"
              name="origin-candidate"
              candidates={placeMatches.originCandidates}
              selectedIndex={selectedOriginIndex}
              onSelect={setSelectedOriginIndex}
            />
            <PlaceCandidateList
              title="Destination matches"
              name="destination-candidate"
              candidates={placeMatches.destinationCandidates}
              selectedIndex={selectedDestinationIndex}
              onSelect={setSelectedDestinationIndex}
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={findRoute}
              disabled={selectedOriginIndex === null || selectedDestinationIndex === null}>
              Confirm places and find route
            </Button>
            <Button variant="secondary" onClick={editLocations}>Edit search</Button>
          </div>
        </section>
      )}

      {searched && !loading && locationsConfirmed && resolvedPlaces && (
        <div className="mt-10" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">
              {routes.length} route{routes.length === 1 ? "" : "s"} found
            </h2>
            <Button variant="secondary" onClick={() => speak(describeBest(routes))}>
              <Volume2 size={18} aria-hidden="true" /> Read best route aloud
            </Button>
          </div>
          <p className="mt-2 text-sm text-soft">
            Selected: {resolvedPlaces.from} to {resolvedPlaces.to}
          </p>
          <Button variant="secondary" className="mt-4" onClick={changeMatches}>
            Change matched places
          </Button>

          {routes.length === 0 ? (
            <p className="mt-6 text-soft">No routes match. Try turning off a filter.</p>
          ) : (
            <ol className="mt-5 space-y-4">
              {routes.map((r, i) => (
                <RouteCard
                  key={r.id}
                  route={r}
                  best={i === 0 && r.suitable}
                  selected={r.id === selectedId}
                  onSelect={(id) => setSelectedId(id === selectedId ? null : id)}
                />
              ))}
            </ol>
          )}

          {routes.length > 0 && <RouteMap routes={routes} selectedId={selectedId} />}

          {selected && (
            <section className="card bg-surface border border-app rounded-3xl p-6 sm:p-8 mt-8" aria-labelledby="dir-h">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="dir-h" className="text-xl font-bold flex items-center gap-2">
                  <ListOrdered aria-hidden="true" /> Directions: {selected.name}
                </h2>
                <Button variant="secondary" onClick={() => speak(directions.join(" "))}>
                  <Volume2 size={18} aria-hidden="true" /> Read aloud
                </Button>
              </div>
              <ol className="list-decimal pl-6 mt-4 space-y-2 leading-relaxed">
                {directions.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
    </section>
  );
}