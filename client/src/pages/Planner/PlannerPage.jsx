import { useRef, useState } from "react";
import { MapPin, Search, ArrowUpDown, Volume2, ListOrdered } from "lucide-react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { fetchRoute, describeBest, buildDirections } from "../../services/routeService";
import { speak } from "../../utils/speech";
import Button from "../../components/common/Button";
import RouteCard from "../../components/planner/RouteCard";
import RouteMap from "../../components/map/RouteMap";

export default function PlannerPage() {
  const { settings, update, announce } = useAccessibility();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [routes, setRoutes] = useState([]);
  const [resolvedPlaces, setResolvedPlaces] = useState(null);
  const [locationsConfirmed, setLocationsConfirmed] = useState(false);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [routeError, setRouteError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const fromInputRef = useRef(null);

  const selected = routes.find((r) => r.id === selectedId);
  const directions = selected ? buildDirections(selected, from, to) : [];

  const clearResults = () => {
    setRoutes([]);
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
    setRouteError("");
    setRoutes([]);
    setResolvedPlaces(null);
    announce("Searching for routes.");

    try {
      const result = await fetchRoute({ from, to, stepFree: settings.stepFree });
      const route = {
        ...result.route,
        origin: result.origin,
        destination: result.destination,
        originName: result.origin.name,
        destinationName: result.destination.name,
      };
      setRoutes([route]);
      setResolvedPlaces({ from: result.origin.name, to: result.destination.name });
      announce("Please confirm the matched locations before viewing the route.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not find a route. Please try again.";
      setRouteError(message);
      announce(message);
    } finally {
      setLoading(false);
    }
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
    clearResults();
  };

  const confirmLocations = () => {
    setLocationsConfirmed(true);
    announce(describeBest(routes));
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
                onChange={(e) => { setFrom(e.target.value); clearResults(); }} required
                placeholder="Place or street address, city, country"
                className="w-full rounded-xl border-2 border-app bg-surface text-app pl-10 pr-3 py-3.5" />
            </div>
          </div>
          <Button variant="secondary" onClick={swap} aria-label="Swap start and destination" className="md:mb-0">
            <ArrowUpDown size={18} aria-hidden="true" />
          </Button>
          <div>
            <label htmlFor="to" className="font-semibold block mb-2">To</label>
            <div className="relative">
              <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" aria-hidden="true" />
              <input id="to" value={to}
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

      {loading && <p role="status" className="mt-8 text-soft">Finding places and calculating a route...</p>}
      {routeError && (
        <p role="alert" className="mt-8 rounded-xl border border-red-500 bg-red-50 p-4 text-red-800">
          {routeError}
        </p>
      )}

      {searched && !loading && !routeError && resolvedPlaces && (
        <div className="mt-10" aria-live="polite">
          {!locationsConfirmed ? (
            <section className="card bg-surface border border-app rounded-3xl p-6 sm:p-8"
              aria-labelledby="confirm-places-heading">
              <h2 id="confirm-places-heading" className="text-2xl font-bold">
                Confirm the matched locations
              </h2>
              <p className="mt-2 text-soft">
                Check that these are the places you intended. Route details stay hidden until you confirm.
              </p>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="font-semibold">From</dt>
                  <dd className="mt-1">{resolvedPlaces.from}</dd>
                </div>
                <div>
                  <dt className="font-semibold">To</dt>
                  <dd className="mt-1">{resolvedPlaces.to}</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button onClick={confirmLocations}>Confirm locations</Button>
                <Button variant="secondary" onClick={editLocations}>Edit locations</Button>
              </div>
            </section>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-bold">
                  {routes.length} route{routes.length === 1 ? "" : "s"} found
                </h2>
                <Button variant="secondary" onClick={() => speak(describeBest(routes))}>
                  <Volume2 size={18} aria-hidden="true" /> Read best route aloud
                </Button>
              </div>
              <p className="mt-2 text-sm text-soft">
                Confirmed: {resolvedPlaces.from} to {resolvedPlaces.to}
              </p>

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
            </>
          )}
        </div>
      )}
    </section>
  );
}