import { useEffect, useRef } from "react";
import { WifiOff } from "lucide-react";
import useOnlineStatus from "../../hooks/useOnlineStatus";
import { useAccessibility } from "../../context/AccessibilityContext";

// Tells the user when the connection drops or returns, using the same
// channels as the rest of the app (screen reader, voice, visual alert).
export default function OfflineBanner() {
  const online = useOnlineStatus();
  const { announce } = useAccessibility();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    announce(
      online
        ? "You are back online."
        : "You are offline. Saved routes, reports and settings still work."
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  if (online) return null;

  return (
    <div
      role="status"
      className="bg-[#b45309] text-white px-5 py-3 text-center font-semibold flex items-center justify-center gap-2"
    >
      <WifiOff size={18} aria-hidden="true" />
      You are offline. Saved routes, reports and settings still work.
    </div>
  );
}