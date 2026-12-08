import { Users, CheckCircle2, Clock3 } from "lucide-react";

// Honest coverage: what is built today versus planned.
const groups = [
  { name: "People with physical disabilities", how: "Wheelchair profile, step-free routes", ready: true },
  { name: "Blind and low-vision people", how: "Voice guidance, high contrast, large text", ready: true },
  { name: "Deaf and hard-of-hearing people", how: "Visual alerts and text directions", ready: true },
  { name: "People with cognitive disabilities", how: "Simple mode, readable font, reduced motion", ready: true },
  { name: "Older adults", how: "Larger text and touch targets, step-free routes", ready: true },
  { name: "Pregnant women, carers and people with temporary injuries", how: "Step-free routes", ready: true },
  { name: "Underserved communities", how: "Free to use, works offline", ready: true },
  { name: "Children", how: "Child-friendly profile planned", ready: false },
];

export function UsersSection() {
  return (
    <section id="users" className="max-w-7xl mx-auto px-5 sm:px-6 py-14">
      <div className="card bg-surface border border-app rounded-3xl p-6 sm:p-10">
        <div className="flex items-center gap-3">
          <Users className="text-accent" aria-hidden="true" />
          <h2 className="text-2xl md:text-3xl font-extrabold">Who it helps</h2>
        </div>
        <ul className="grid sm:grid-cols-2 gap-3 mt-7">
          {groups.map((g) => (
            <li key={g.name} className="flex items-start gap-3 rounded-xl bg-teal-50 text-[#102a43] px-4 py-3">
              {g.ready ? (
                <CheckCircle2 size={20} className="text-[#066673] shrink-0 mt-0.5" aria-label="Available now" />
              ) : (
                <Clock3 size={20} className="text-[#92400e] shrink-0 mt-0.5" aria-label="Planned" />
              )}
              <span>
                <span className="font-semibold block">{g.name}</span>
                <span className="text-sm">{g.how}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}