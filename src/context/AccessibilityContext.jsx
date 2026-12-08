import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { speak, stopSpeaking } from "../utils/speech";

export const PROFILES = {
  default: { id: "default", label: "Standard", settings: {} },
  wheelchair: {
    id: "wheelchair",
    label: "Wheelchair / reduced mobility",
    settings: { stepFree: true, largeTouch: true, textScale: 110 },
  },
  blind: {
    id: "blind",
    label: "Blind / low vision",
    settings: { voice: true, textScale: 150, contrast: "high" },
  },
  deaf: {
    id: "deaf",
    label: "Deaf / hard of hearing",
    settings: { visualAlerts: true, voice: false },
  },
  cognitive: {
    id: "cognitive",
    label: "Cognitive / easy read",
    settings: { simple: true, readableFont: true, reduceMotion: true, textScale: 120 },
  },
  older: {
    id: "older",
    label: "Older adult",
    settings: { textScale: 130, largeTouch: true, stepFree: true },
  },
};

const DEFAULTS = {
  profile: "default",
  textScale: 100,
  contrast: "normal",
  reduceMotion: false,
  readableFont: false,
  simple: false,
  largeTouch: false,
  voice: false,
  visualAlerts: false,
  stepFree: false,
};

const STORAGE_KEY = "im-accessibility-v1";

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

const AccessibilityContext = createContext(null);

export function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(load);
  const [announcement, setAnnouncement] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* storage unavailable */
    }
  }, [settings]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--text-scale", `${settings.textScale}%`);
    root.dataset.contrast = settings.contrast;
    root.dataset.font = settings.readableFont ? "readable" : "default";
    root.dataset.motion = settings.reduceMotion ? "reduce" : "full";
    root.dataset.simple = String(settings.simple);
    root.dataset.touch = settings.largeTouch ? "large" : "default";
  }, [settings]);

  const announce = useCallback(
    (message) => {
      setAnnouncement("");
      setTimeout(() => setAnnouncement(message), 30);
      if (settings.voice) speak(message);
      if (settings.visualAlerts) setToast({ message, id: Date.now() });
    },
    [settings.voice, settings.visualAlerts]
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const update = useCallback((patch) => {
    setSettings((s) => ({ ...s, ...patch, profile: patch.profile ?? "custom" }));
  }, []);

  const applyProfile = useCallback((id) => {
    const profile = PROFILES[id];
    if (!profile) return;
    stopSpeaking();
    const next = { ...DEFAULTS, ...profile.settings, profile: id };
    setSettings(next);
    const msg = `${profile.label} profile applied.`;
    setAnnouncement("");
    setTimeout(() => setAnnouncement(msg), 30);
    if (next.voice) speak(msg);
    if (next.visualAlerts) setToast({ message: msg, id: Date.now() });
  }, []);

  const reset = useCallback(() => {
    stopSpeaking();
    setSettings(DEFAULTS);
  }, []);

  const value = useMemo(
    () => ({
      settings,
      update,
      applyProfile,
      reset,
      announce,
      toast,
      dismissToast: () => setToast(null),
    }),
    [settings, update, applyProfile, reset, announce, toast]
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
      <div className="sr-only-live" aria-live="polite" role="status">
        {announcement}
      </div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error("useAccessibility must be used inside AccessibilityProvider");
  return ctx;
}