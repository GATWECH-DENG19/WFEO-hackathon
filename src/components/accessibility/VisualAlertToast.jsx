import { BellRing, X } from "lucide-react";
import { useAccessibility } from "../../context/AccessibilityContext";

export default function VisualAlertToast() {
  const { toast, dismissToast } = useAccessibility();
  if (!toast) return null;
  return (
    <div
      key={toast.id}
      role="alert"
      className="toast-in fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 bg-[#102a43] text-white border-2 border-amber-400 rounded-2xl px-5 py-4 shadow-2xl max-w-[90vw]"
    >
      <BellRing className="text-amber-400 shrink-0" aria-hidden="true" />
      <p className="font-semibold">{toast.message}</p>
      <button
        onClick={dismissToast}
        aria-label="Dismiss alert"
        className="p-1 rounded hover:bg-white/10"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}