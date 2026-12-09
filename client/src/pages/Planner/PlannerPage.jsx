import { useMemo, useState } from "react";
import { MapPin, Search, ArrowUpDown, Volume2, ListOrdered } from "lucide-react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { planRoutes, applyFilters, describeBest, buildDirections } from "../../services/routeService";
import { DEMO_NOTICE } from "../../data/demoData";
import { speak } from "../../utils/speech";
import Button from "../../components/common/Button";
import RouteCard from "../../components/planner/RouteCard";
import RouteMap from "../../components/map/RouteMap";

export default function PlannerPage() {
  const { settings, update, announce } = useAccessibility();
  const [from, setFrom] = useState("Central Bus Station");
  const [to, setTo] = useState("Regional Hospital");
  const [sort, setSort] = useState("best");
  const [freeOnly, setFreeOnly] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const routes = useMemo(
    () => applyFilters(planRoutes(settings), { sort, freeOnly }),
    [settings, sort, freeOnly]
  );
  const selected = routes.find((r) => r.id === selectedId);
  const directions = selected ? buildDirections(selected, from, to) : [];

  const onSearch = (e) => {
    e.preventDefault();
    setSearched(true);
    setSelectedId(null);
    announce(describeBest(routes));
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-6 py-12">
      <h1 className="text-3xl md:text-4xl font-extrabold">Journey planner</h1>
      <p className="text-soft mt-2">
        Routes are ranked using your accessibility settings.
      </p>

      <form onSubmit={onSearch} className="card bg-surface border border-app rounded-3xl p-5 sm:p-8 mt-8">
        <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div>
            <label htmlFor="from" className="font-semibold block mb-2">From</label>
            <div className="relative">
              <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" aria-hidden="true" />
              <input id="from" value={from} onChange={(e) => setFrom(e.target.value)} required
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
              <input id="to" value={to} onChange={(e) => setTo(e.target.value)} required
                className="w-full rounded-xl border-2 border-app bg-surface text-app pl-10 pr-3 py-3.5" />
            </div>
          </div>
        </div>

        <fieldset className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          <legend className="font-semibold mb-3">Preferences</legend>
          <label className="flex items-center gap-3 font-medium">
            <input type="checkbox" checked={settings.stepFree}
              onChange={(e) => update({ stepFree: e.target.checked })}
              className="h-6 w-6 accent-[#087e8b]" />
            Step-free only
          </label>
          <label className="flex items-center gap-3 font-medium">
            <input type="checkbox" checked={freeOnly}
              onChange={(e) => setFreeOnly(e.target.checked)}
              className="h-6 w-6 accent-[#087e8b]" />
            Free routes only
          </label>
          <label className="flex items-center gap-3 font-medium">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border-2 border-app bg-surface text-app px-3 py-2.5">
              <option value="best">Best for me</option>
              <option value="fastest">Fastest</option>
              <option value="shortest">Shortest distance</option>
            </select>
          </label>
        </fieldset>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Button type="submit"><Search size={18} aria-hidden="true" /> Find routes</Button>
          <p className="text-xs text-soft max-w-md">{DEMO_NOTICE}</p>
        </div>
      </form>

      {searched && (
        <div className="mt-10" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">
              {routes.length} route{routes.length === 1 ? "" : "s"} found
            </h2>
            <Button variant="secondary" onClick={() => speak(describeBest(routes))}>
              <Volume2 size={18} aria-hidden="true" /> Read best route aloud
            </Button>
          </div>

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