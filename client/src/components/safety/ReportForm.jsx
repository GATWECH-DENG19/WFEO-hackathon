import { useState } from "react";
import { Send } from "lucide-react";
import { REPORT_TYPES, SEVERITIES } from "../../data/demoReports";
import Button from "../common/Button";

const empty = { type: REPORT_TYPES[0], location: "", description: "", severity: "Medium" };

export default function ReportForm({ onAdd }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.location.trim()) next.location = "Enter where the problem is.";
    if (form.description.trim().length < 10) next.description = "Describe it in at least 10 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;

    onAdd({
      id: `r-${Date.now()}`,
      ...form,
      location: form.location.trim(),
      description: form.description.trim(),
      confirmations: 0,
      createdAt: new Date().toISOString(),
    });
    setForm(empty);
  };

  const field = "w-full rounded-xl border-2 border-app bg-surface text-app px-3 py-3.5";

  return (
    <form onSubmit={submit} noValidate className="card bg-surface border border-app rounded-3xl p-5 sm:p-8">
      <h2 className="text-xl font-bold">Report an obstacle</h2>
      <p className="text-soft mt-1 text-sm">
        Help others avoid barriers. Reports are reviewed before they appear publicly.
      </p>

      <div className="grid md:grid-cols-2 gap-5 mt-6">
        <div>
          <label htmlFor="type" className="font-semibold block mb-2">Type of problem</label>
          <select id="type" value={form.type} onChange={set("type")} className={field}>
            {REPORT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="loc" className="font-semibold block mb-2">Location</label>
          <input
            id="loc"
            value={form.location}
            onChange={set("location")}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={errors.location ? "loc-err" : undefined}
            className={field}
          />
          {errors.location && (
            <p id="loc-err" className="text-red-500 text-sm font-semibold mt-1">{errors.location}</p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="desc" className="font-semibold block mb-2">What is the problem?</label>
        <textarea
          id="desc"
          rows={3}
          value={form.description}
          onChange={set("description")}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "desc-err" : undefined}
          className={field}
        />
        {errors.description && (
          <p id="desc-err" className="text-red-500 text-sm font-semibold mt-1">{errors.description}</p>
        )}
      </div>

      <fieldset className="mt-5">
        <legend className="font-semibold mb-2">How serious is it?</legend>
        <div className="flex flex-wrap gap-5">
          {SEVERITIES.map((s) => (
            <label key={s} className="flex items-center gap-2 font-medium">
              <input
                type="radio"
                name="severity"
                value={s}
                checked={form.severity === s}
                onChange={set("severity")}
                className="h-5 w-5 accent-[#087e8b]"
              />
              {s}
            </label>
          ))}
        </div>
      </fieldset>

      <Button type="submit" className="mt-6">
        <Send size={18} aria-hidden="true" /> Submit report
      </Button>
    </form>
  );
}