import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, UserRound, Check } from "lucide-react";
import { useAccessibility, PROFILES } from "../../context/AccessibilityContext";
import Toggle from "../../components/common/Toggle";
import Button from "../../components/common/Button";
import { saveUser } from "../../utils/user";

const STEPS = ["Your needs", "Fine-tune", "Finish"];

export default function OnboardingPage() {
  const { settings, update, applyProfile } = useAccessibility();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");

  const finish = (guest) => {
    saveUser({ name: guest ? "Guest" : name.trim() || "Traveller", guest });
    navigate("/dashboard");
  };

  return (
    <section className="max-w-3xl mx-auto px-5 sm:px-6 py-12">
      <ol className="flex items-center gap-2 mb-8" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? "step" : undefined}
            className={`flex-1 rounded-full px-3 py-2 text-center text-sm font-semibold border-2 ${
              i === step
                ? "bg-primary border-transparent"
                : i < step
                ? "border-[#087e8b] text-accent"
                : "border-app text-soft"
            }`}
          >
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div>
          <h1 className="text-3xl font-extrabold">How can we help you travel?</h1>
          <p className="text-soft mt-3">
            Pick the profile closest to you. The whole app adapts straight away, and you can change it any time.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mt-6" role="radiogroup" aria-label="Accessibility profile">
            {Object.values(PROFILES).map((p) => {
              const active = settings.profile === p.id;
              return (
                <button
                  key={p.id}
                  role="radio"
                  aria-checked={active}
                  onClick={() => applyProfile(p.id)}
                  className={`card text-left rounded-2xl border-2 p-5 bg-surface flex items-center justify-between gap-3 ${
                    active ? "border-[#087e8b] ring-2 ring-[#087e8b]/30" : "border-app hover:border-[#087e8b]"
                  }`}
                >
                  <span className="font-bold">{p.label}</span>
                  {active && <Check aria-hidden="true" className="text-accent shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 1 && (
        <div>
          <h1 className="text-3xl font-extrabold">Fine-tune your experience</h1>
          <div className="card bg-surface border border-app rounded-2xl mt-6 px-5 divide-y divide-slate-200">
            <Toggle label="Step-free routes only" description="Avoid stairs and steep gradients." checked={settings.stepFree} onChange={(v) => update({ stepFree: v })} />
            <Toggle label="Voice guidance" description="Spoken announcements and directions." checked={settings.voice} onChange={(v) => update({ voice: v })} />
            <Toggle label="Visual alerts" description="On-screen banners instead of sound." checked={settings.visualAlerts} onChange={(v) => update({ visualAlerts: v })} />
            <Toggle label="High contrast" description="Black and yellow theme." checked={settings.contrast === "high"} onChange={(v) => update({ contrast: v ? "high" : "normal" })} />
            <Toggle label="Simple mode" description="Calmer, easier-to-read layout." checked={settings.simple} onChange={(v) => update({ simple: v })} />
          </div>
          <div className="mt-6">
            <label htmlFor="textsize" className="font-semibold block mb-2">
              Text size: {settings.textScale}%
            </label>
            <input
              id="textsize"
              type="range"
              min="100"
              max="200"
              step="10"
              value={settings.textScale}
              onChange={(e) => update({ textScale: Number(e.target.value) })}
              className="w-full accent-[#087e8b] h-8"
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h1 className="text-3xl font-extrabold">You're almost ready</h1>
          <p className="text-soft mt-3">Add a name, or continue as a guest. Nothing leaves your device.</p>
          <div className="mt-6">
            <label htmlFor="name" className="font-semibold block mb-2">Your name (optional)</label>
            <div className="relative">
              <UserRound size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" aria-hidden="true" />
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="given-name"
                className="w-full rounded-xl border-2 border-app bg-surface text-app pl-10 pr-3 py-3.5"
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <Button onClick={() => finish(false)}>
              Go to my dashboard <ArrowRight size={18} aria-hidden="true" />
            </Button>
            <Button variant="secondary" onClick={() => finish(true)}>
              Continue as guest
            </Button>
          </div>
        </div>
      )}

      <div className="flex justify-between mt-10">
        <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0} className={step === 0 ? "invisible" : ""}>
          <ArrowLeft size={18} aria-hidden="true" /> Back
        </Button>
        {step < STEPS.length - 1 && (
          <Button onClick={() => setStep((s) => s + 1)}>
            Next <ArrowRight size={18} aria-hidden="true" />
          </Button>
        )}
      </div>
    </section>
  );
}