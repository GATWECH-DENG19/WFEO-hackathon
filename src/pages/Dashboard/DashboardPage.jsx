import { Link } from "react-router-dom";
import { Settings2, Route, MapPin, ShieldAlert } from "lucide-react";
import { useAccessibility, PROFILES } from "../../context/AccessibilityContext";
import { getUser } from "../../utils/user";

function activeFeatures(s) {
  const list = [];
  if (s.stepFree) list.push("Step-free routes");
  if (s.voice) list.push("Voice guidance");
  if (s.visualAlerts) list.push("Visual alerts");
  if (s.contrast === "high") list.push("High contrast");
  if (s.readableFont) list.push("Readable font");
  if (s.reduceMotion) list.push("Reduced motion");
  if (s.simple) list.push("Simple mode");
  if (s.largeTouch) list.push("Large touch targets");
  list.push(`Text ${s.textScale}%`);
  return list;
}

const cards = [
  { icon: Route, title: "Plan a journey", text: "Accessible route options ranked for you.", to: "/planner" },
  { icon: MapPin, title: "Map and navigation", text: "See your route and hazards on the map.", to: "/planner" },
  { icon: ShieldAlert, title: "Safety and reports", text: "Report barriers and set up a guardian.", to: "/safety" },
];

export default function DashboardPage() {
  const { settings } = useAccessibility();
  const user = getUser();
  const profileLabel = PROFILES[settings.profile]?.label ?? "Custom";

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-6 py-12">
      <h1 className="text-3xl md:text-4xl font-extrabold">
        Hello, {user?.name ?? "Guest"}
      </h1>
      <p className="text-soft mt-2">Your journeys are tuned to your needs.</p>

      <div className="card bg-surface border border-app rounded-3xl p-6 sm:p-8 mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-soft">ACTIVE PROFILE</p>
            <p className="text-xl font-bold mt-1">{profileLabel}</p>
          </div>
          <Link to="/onboarding" className="btn btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold border border-app bg-surface">
            <Settings2 size={18} aria-hidden="true" /> Change preferences
          </Link>
        </div>
        <ul className="flex flex-wrap gap-2 mt-5">
          {activeFeatures(settings).map((f) => (
            <li key={f} className="bg-teal-50 text-[#066673] rounded-full px-3 py-1 text-sm font-medium">
              {f}
            </li>
          ))}
        </ul>
      </div>

      <ul className="grid md:grid-cols-3 gap-5 mt-8">
        {cards.map(({ icon: Icon, title, text, to }) => (
          <li key={title} className="card bg-surface border border-app rounded-2xl p-6">
            <Icon className="text-accent" aria-hidden="true" />
            <h2 className="font-bold text-lg mt-3">{title}</h2>
            <p className="text-soft mt-2">{text}</p>
            {to && (
              <a href={to} className="inline-block mt-4 font-semibold text-accent underline underline-offset-4">
                Open
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}