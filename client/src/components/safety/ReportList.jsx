import { useState } from "react";
import { ThumbsUp, MapPin } from "lucide-react";
import { REPORT_TYPES } from "../../data/demoReports";

const severityStyle = {
  High: "bg-red-100 text-red-800",
  Medium: "bg-amber-100 text-amber-800",
  Low: "bg-teal-100 text-[#066673]",
};

export default function ReportList({ reports, onConfirm }) {
  const [filter, setFilter] = useState("All");
  const [confirmed, setConfirmed] = useState([]);

  const shown = [...reports]
    .filter((r) => filter === "All" || r.type === filter)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const confirm = (id) => {
    if (confirmed.includes(id)) return;
    setConfirmed((c) => [...c, id]);
    onConfirm(id);
  };

  return (
    <section aria-labelledby="reports-h">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="reports-h" className="text-xl font-bold">
          Community reports ({shown.length})
        </h2>
        <label className="flex items-center gap-3 font-medium">
          Show
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border-2 border-app bg-surface text-app px-3 py-2.5"
          >
            <option>All</option>
            {REPORT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="mt-5 text-soft">No reports of this type yet.</p>
      ) : (
        <ul className="mt-5 space-y-4" aria-live="polite">
          {shown.map((r) => (
            <li key={r.id} className="card bg-surface border border-app rounded-2xl p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs font-bold rounded-full px-2.5 py-1 ${severityStyle[r.severity]}`}>
                  {r.severity.toUpperCase()}
                </span>
                <h3 className="font-bold">{r.type}</h3>
                {r.demo && <span className="text-xs text-soft">(demo data)</span>}
                {r.status === "pending" && (
                  <span className="text-xs font-semibold bg-amber-100 text-amber-900 rounded-full px-2.5 py-1">
                    Awaiting review
                  </span>
                )}
              </div>
              <p className="text-sm text-soft mt-2 flex items-center gap-1">
                <MapPin size={15} aria-hidden="true" /> {r.location}
                <span aria-hidden="true"> · </span>
                {new Date(r.createdAt).toLocaleDateString()}
              </p>
              <p className="mt-3 leading-relaxed">{r.description}</p>
              <button
                type="button"
                onClick={() => confirm(r.id)}
                disabled={confirmed.includes(r.id) || r.status === "pending"}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-app px-4 py-2.5 font-semibold hover:bg-teal-50 hover:text-[#102a43] disabled:opacity-60"
              >
                <ThumbsUp size={17} aria-hidden="true" />
                {r.status === "pending"
                  ? "Not available until approved"
                  : confirmed.includes(r.id)
                    ? "Confirmed"
                    : "I saw this too"} ({r.confirmations})
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}