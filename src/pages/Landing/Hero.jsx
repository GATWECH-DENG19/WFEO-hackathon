import { ArrowRight, Accessibility, Route } from "lucide-react";
import Button from "../../components/common/Button";

export default function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-6 pt-14 pb-12 md:pt-20 md:pb-16">
      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12 items-center">
        <div>
          <p className="inline-flex items-center gap-2 bg-surface border border-app rounded-full px-4 py-2 text-sm font-semibold">
            <Accessibility size={18} aria-hidden="true" className="text-accent" />
            WFEO 2027 · Inclusive Mobility
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] mt-6">
            One app. <span className="text-accent">Every</span> way of travelling.
          </h1>
          <p className="text-lg text-soft mt-6 max-w-xl leading-relaxed">
            Inclusive Mobility adapts itself to you. Choose how you move, see or hear, and
            the whole platform, including route ranking, voice and alerts, reconfigures.
            No separate apps for separate needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-9">
            <Button as="a" href="#demo">
              Try the live demo <ArrowRight size={19} aria-hidden="true" />
            </Button>
            <Button as="a" href="#how" variant="secondary">
              How it works
            </Button>
          </div>
          <dl className="grid grid-cols-3 gap-4 mt-12 max-w-lg">
            {[
              ["5", "accessibility profiles"],
              ["7", "user groups supported today"],
              ["0", "paid APIs required"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="text-3xl font-extrabold text-accent">{n}</dt>
                <dd className="text-sm text-soft mt-1">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Decorative preview card */}
        <div className="decor relative" aria-hidden="true">
          <div className="bg-primary rounded-3xl p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <Route size={22} />
              <span className="font-semibold">Best route for you</span>
            </div>
            <div className="bg-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-lg">Step-free ramp route</span>
                <span className="text-sm">24 min</span>
              </div>
              <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-amber-400" />
              </div>
              <ul className="text-sm space-y-2 opacity-95">
                <li>✓ Ramps at all crossings</li>
                <li>✓ Tactile paving</li>
                <li>⚠ Narrow path, Market St</li>
              </ul>
            </div>
            <p className="text-xs mt-4 opacity-80">Illustration · demonstration data</p>
          </div>
          <div className="pulse-soft absolute -top-4 -right-4 bg-amber-400 text-[#0b2239] font-bold text-sm rounded-full px-4 py-2 shadow-lg">
            Adapts to you
          </div>
        </div>
      </div>
    </section>
  );
}