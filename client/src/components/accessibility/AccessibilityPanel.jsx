import { useEffect, useRef } from "react";
import {
  Accessibility,
  X,
  Type,
  Contrast,
  Bell,
  RotateCcw,
  EyeOff,
  Ear,
  Brain,
  Users,
} from "lucide-react";
import { useAccessibility, PROFILES } from "../../context/AccessibilityContext";
import Toggle from "../common/Toggle";
import Button from "../common/Button";
import { speak, speechSupported } from "../../utils/speech";

const profileIcons = {
  default: Users,
  wheelchair: Accessibility,
  blind: EyeOff,
  deaf: Ear,
  cognitive: Brain,
  older: Users,
};

export default function AccessibilityPanel({ open, onClose }) {
  const { settings, update, applyProfile, reset } = useAccessibility();
  const closeRef = useRef(null);
  const panelRef = useRef(null);

  // Focus management: focus in on open, Escape closes, Tab stays inside.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement;
    closeRef.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll(
          'button, [href], input, select, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-title"
        className="relative bg-surface text-app w-full max-w-md h-full overflow-y-auto shadow-2xl border-l border-app"
      >
        <div className="sticky top-0 bg-surface border-b border-app px-6 py-4 flex items-center justify-between">
          <h2 id="a11y-title" className="text-xl font-bold flex items-center gap-2">
            <Accessibility aria-hidden="true" /> Accessibility
          </h2>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close accessibility settings"
            className="p-2 rounded-lg hover:bg-teal-50 hover:text-[#102a43]"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Profiles */}
          <section aria-labelledby="profiles-h">
            <h3 id="profiles-h" className="font-bold text-lg">Quick profiles</h3>
            <p className="text-sm text-soft mt-1">
              One tap configures the whole app. You can fine-tune below.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-4" role="radiogroup" aria-label="Accessibility profile">
              {Object.values(PROFILES).map((p) => {
                const Icon = profileIcons[p.id];
                const active = settings.profile === p.id;
                return (
                  <button
                    key={p.id}
                    role="radio"
                    aria-checked={active}
                    onClick={() => applyProfile(p.id)}
                    className={`text-left rounded-xl border-2 p-3 transition-colors ${
                      active
                        ? "border-[#087e8b] bg-teal-50 text-[#102a43]"
                        : "border-app hover:bg-teal-50 hover:text-[#102a43]"
                    }`}
                  >
                    <Icon size={20} aria-hidden="true" className="mb-1" />
                    <span className="text-sm font-semibold block leading-snug">{p.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Text size */}
          <section aria-labelledby="text-h">
            <h3 id="text-h" className="font-bold text-lg flex items-center gap-2">
              <Type size={20} aria-hidden="true" /> Text size
            </h3>
            <div className="flex items-center gap-4 mt-3">
              <input
                type="range"
                min="100"
                max="200"
                step="10"
                value={settings.textScale}
                onChange={(e) => update({ textScale: Number(e.target.value) })}
                aria-label="Text size percentage"
                aria-valuetext={`${settings.textScale} percent`}
                className="flex-1 accent-[#087e8b] h-8"
              />
              <output className="font-bold w-14 text-right">{settings.textScale}%</output>
            </div>
          </section>

          {/* Display */}
          <section aria-labelledby="display-h" className="divide-y divide-slate-200">
            <h3 id="display-h" className="font-bold text-lg flex items-center gap-2 pb-2">
              <Contrast size={20} aria-hidden="true" /> Display
            </h3>
            <Toggle
              label="High contrast"
              description="Black and yellow theme for low vision."
              checked={settings.contrast === "high"}
              onChange={(v) => update({ contrast: v ? "high" : "normal" })}
            />
            <Toggle
              label="Readable font"
              description="Dyslexia-friendly letter and line spacing."
              checked={settings.readableFont}
              onChange={(v) => update({ readableFont: v })}
            />
            <Toggle
              label="Reduce motion"
              description="Turns off animations and transitions."
              checked={settings.reduceMotion}
              onChange={(v) => update({ reduceMotion: v })}
            />
            <Toggle
              label="Simple mode"
              description="Hides decoration for a calmer, easier-to-read layout."
              checked={settings.simple}
              onChange={(v) => update({ simple: v })}
            />
            <Toggle
              label="Large touch targets"
              description="Bigger buttons for limited dexterity."
              checked={settings.largeTouch}
              onChange={(v) => update({ largeTouch: v })}
            />
          </section>

          {/* Journeys & alerts */}
          <section aria-labelledby="journey-h" className="divide-y divide-slate-200">
            <h3 id="journey-h" className="font-bold text-lg flex items-center gap-2 pb-2">
              <Bell size={20} aria-hidden="true" /> Journeys & alerts
            </h3>
            <Toggle
              label="Step-free routes only"
              description="Planner will avoid stairs and steep gradients."
              checked={settings.stepFree}
              onChange={(v) => update({ stepFree: v })}
            />
            <Toggle
              label="Voice guidance"
              description={
                speechSupported
                  ? "Spoken announcements and directions."
                  : "Not supported in this browser."
              }
              checked={settings.voice}
              onChange={(v) => {
                update({ voice: v });
                if (v) speak("Voice guidance is on.");
              }}
            />
            <Toggle
              label="Visual alerts"
              description="On-screen banners instead of relying on sound."
              checked={settings.visualAlerts}
              onChange={(v) => update({ visualAlerts: v })}
            />
          </section>

          <Button variant="secondary" onClick={reset} className="w-full">
            <RotateCcw size={18} aria-hidden="true" /> Reset to defaults
          </Button>
        </div>
      </aside>
    </div>
  );
}