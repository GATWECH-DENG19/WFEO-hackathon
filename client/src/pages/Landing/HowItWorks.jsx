import { SlidersHorizontal, Route, ShieldCheck } from "lucide-react";

const steps = [
  {
    icon: SlidersHorizontal,
    title: "Tell us how you travel",
    text: "Pick a profile or fine-tune text size, contrast, voice and alerts. The whole app adapts straight away.",
  },
  {
    icon: Route,
    title: "Plan a journey that fits",
    text: "Routes are ranked for your needs, with step-free options, hazard warnings, a map and text or spoken directions.",
  },
  {
    icon: ShieldCheck,
    title: "Travel with support",
    text: "Report obstacles, confirm what others found, and message a trusted guardian if you need help.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="max-w-7xl mx-auto px-5 sm:px-6 py-14">
      <div className="max-w-2xl">
        <p className="text-accent font-bold text-sm tracking-wide">HOW IT WORKS</p>
        <h2 className="text-3xl md:text-4xl font-extrabold mt-2">Three steps to a journey that fits you</h2>
      </div>
      <ol className="grid md:grid-cols-3 gap-5 mt-8">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="card bg-surface border border-app rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <span className="bg-primary rounded-xl p-2.5">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="text-sm font-bold text-soft">STEP {i + 1}</span>
            </div>
            <h3 className="font-bold text-lg mt-4">{title}</h3>
            <p className="text-soft mt-2 leading-relaxed">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}