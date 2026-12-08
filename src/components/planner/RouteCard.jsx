import { Clock, Ruler, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

export default function RouteCard({ route, best, selected, onSelect }) {
  return (
    <li
      className={`rounded-2xl border-2 p-5 bg-surface ${
        selected ? "border-[#087e8b] ring-2 ring-[#087e8b]/30" : "border-app"
      } ${route.suitable ? "" : "border-dashed opacity-75"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-bold text-lg flex flex-wrap items-center gap-2">
            {best && (
              <span className="text-xs font-bold bg-[#066673] text-white rounded-full px-2.5 py-1">
                BEST FOR YOU
              </span>
            )}
            {route.name}
          </p>
          <p className="text-sm text-soft mt-1 flex flex-wrap gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <Clock size={15} aria-hidden="true" /> {route.minutes} min
            </span>
            <span className="inline-flex items-center gap-1">
              <Ruler size={15} aria-hidden="true" /> {route.distanceKm} km
            </span>
            <span>Fare: {route.fare}</span>
          </p>
        </div>
        <p
          className={`inline-flex items-center gap-1.5 font-semibold text-sm ${
            route.suitable ? "text-accent" : "text-red-500"
          }`}
        >
          {route.suitable ? (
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
        {route.reasons.map((x) => (
          <li key={x} className="bg-teal-50 text-[#066673] rounded-full px-3 py-1 font-medium">
            {x}
          </li>
        ))}
        {route.features.map((x) => (
          <li key={x} className="border border-app rounded-full px-3 py-1">
            {x}
          </li>
        ))}
      </ul>

      {route.hazards.map((h) => (
        <p key={h} className="mt-3 flex items-start gap-2 text-sm font-semibold text-amber-600">
          <AlertTriangle size={17} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <span className="sr-only-live">Warning: </span>
            {h}
          </span>
        </p>
      ))}

      <button
        type="button"
        onClick={() => onSelect(route.id)}
        aria-pressed={selected}
        className="mt-4 rounded-xl border-2 border-app px-4 py-2.5 font-semibold hover:bg-teal-50 hover:text-[#102a43]"
      >
        {selected ? "Hide directions" : "Show directions"}
      </button>
    </li>
  );
}