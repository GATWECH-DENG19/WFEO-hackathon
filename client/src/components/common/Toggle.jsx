import { useId } from "react";

export default function Toggle({ label, description, checked, onChange }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <label htmlFor={id} className="font-semibold text-app block">
          {label}
        </label>
        {description && (
          <p id={`${id}-d`} className="text-sm text-soft mt-0.5">
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-d` : undefined}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-14 h-8 rounded-full border-2 transition-colors ${
          checked ? "bg-[#066673] border-[#066673]" : "bg-slate-300 border-slate-500"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white transition-transform ${
            checked ? "translate-x-6" : ""
          }`}
        />
        <span className="sr-only-live">{checked ? "On" : "Off"}</span>
      </button>
    </div>
  );
}