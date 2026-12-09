import { useMemo, useState } from "react";
import {
  Accessibility,
  EyeOff,
  Ear,
  Brain,
  MapPin,
  Search,
  Clock,
  Ruler,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Volume2,
} from "lucide-react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { personas, DEMO_NOTICE } from "../../data/demoData";
import { planRoutes, describeBest } from "../../services/routeService";
import { speak } from "../../utils/speech";
import Button from "../../components/common/Button";

const icons = { wheelchair: Accessibility, blind: EyeOff, deaf: Ear, cognitive: Brain };

export default function DemoSection() {
  const { settings, applyProfile, announce } = useAccessibility();
  const [from, setFrom] = useState("Central Bus Station");
  const [to, setTo] = useState("Regional Hospital");
  const [searched, setSearched] = useState(false);

  const routes = useMemo(() => planRoutes(settings), [settings]);

  const onSearch = (e) => {
    e.preventDefault();
    setSearched(true);
    announce(describeBest(routes));
  };

  return (
    <section id="demo" className="max-w-7xl mx-auto px-5 sm:px-6 py-14">
      <div className="max-w-2xl">
        <p className="text-accent font-bold text-sm tracking-wide">LIVE DEMONSTRATION</p>
        <h2 className="text-3xl md:text-4xl font-extrabold mt-2">
          Pick a person. Watch the whole app adapt.
        </h2>
        <p className="text-soft mt-4 leading-relaxed">
          Select a profile, then plan a journey. The same planner behaves differently for
          each user, with no separate versions.
        </p>
      </div>

      <div
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8"
        role="radiogroup"
        aria-label="Choose a demonstration persona"
      >
        {personas.map((p) => {
          const Icon = icons[p.icon];
          const active = settings.profile === p.id;
          return (
            <button
              key={p.id}
              role="radio"
              aria-checked={active}
              onClick={() => applyProfile(p.id)}
              className={`card text-left rounded-2xl border-2 p-5 bg-surface transition-colors ${
                active ? "border-[#087e8b] ring-2 ring-[#087e8b]/30" : "border-app hover:border-[#087e8b]"
              }`}
            >
              <Icon size={28} className="text-accent" aria-hidden="true" />
              <span className="block font-bold text-lg mt-3">{p.title}</span>
              <span className="block text-sm text-soft mt-2 leading-relaxed">{p.story}</span>
            </button>
          );
        })}
      </div>

      <div className="card bg-surface border border-app rounded-3xl mt-8 p-5 sm:p-8">
        <form onSubmit={onSearch} className="grid md:grid-cols-[1fr_1fr_auto] gap-4 items-end">
          <div>
            <label htmlFor="from" className="font-semibold block mb-2">Starting point</label>
            <div className="relative">
              <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" aria-hidden="true" />
              <input
                id="from"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full rounded-xl border-2 border-app bg-surface text-app pl-10 pr-3 py-3.5"
              />
            </div>
          </div>
          <div>
            <label htmlFor="to" className="font-semibold block mb-2">Destination</label>
            <div className="relative">
              <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" aria-hidden="true" />
              <input
                id="to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full rounded-xl border-2 border-app bg-surface text-app pl-10 pr-3 py-3.5"
              />
            </div>
          </div>
          <Button type="submit" className="w-full md:w-auto">
            <Search size={18} aria-hidden="true" /> Plan journey
          </Button>
        </form>

        <p className="text-xs text-soft mt-4">{DEMO_NOTICE}</p>

        {searched && (
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl font-bold">
                Routes for you
                {settings.stepFree && (
                  <span className="ml-3 text-sm font-semibold bg-teal-100 text-[#066673] rounded-full px-3 py-1 align-middle">
                    Step-free only
                  </span>
                )}
              </h3>
              <Button variant="secondary" onClick={() => speak(describeBest(routes))}>
                <Volume2 size={18} aria-hidden="true" /> Read aloud
              </Button>
            </div>

            <ol className="mt-5 space-y-4">
              {routes.map((r, i) => (
                <li
                  key={r.id}
                  className={`rounded-2xl border-2 p-5 ${
                    r.suitable ? "border-app" : "border-dashed border-app opacity-75"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-lg flex items-center gap-2">
                        {i === 0 && r.suitable && (
                          <span className="text-xs font-bold bg-[#066673] text-white rounded-full px-2.5 py-1">
                            BEST FOR YOU
                          </span>
                        )}
                        {r.name}
                      </p>
                      <p className="text-sm text-soft mt-1 flex flex-wrap gap-x-5 gap-y-1">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={15} aria-hidden="true" /> {r.minutes} min
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Ruler size={15} aria-hidden="true" /> {r.distanceKm} km
                        </span>
                        <span>Fare: {r.fare}</span>
                      </p>
                    </div>
                    <p
                      className={`inline-flex items-center gap-1.5 font-semibold text-sm ${
                        r.suitable ? "text-accent" : "text-red-500"
                      }`}
                    >
                      {r.suitable ? (
                        <>
                          <CheckCircle2 size={18} aria-hidden="true" /> Suitable
                        </>
                      ) : (
                        <>
                          <XCircle size={18} aria-hidden="true" /> Not suitable
                        </>
                      )}
                    </p>
                  </div>

                  <ul className="mt-3 text-sm flex flex-wrap gap-2">
                    {r.reasons.map((x) => (
                      <li key={x} className="bg-teal-50 text-[#066673] rounded-full px-3 py-1 font-medium">
                        {x}
                      </li>
                    ))}
                    {r.features.map((x) => (
                      <li key={x} className="border border-app rounded-full px-3 py-1">
                        {x}
                      </li>
                    ))}
                  </ul>

                  {r.hazards.map((h) => (
                    <p key={h} className="mt-3 flex items-start gap-2 text-sm font-semibold text-amber-600">
                      <AlertTriangle size={17} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <span className="sr-only-live">Warning: </span>
                        {h}
                      </span>
                    </p>
                  ))}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}