import { useEffect, useState } from "react";
import { Download } from "lucide-react";

// Shows an "Install app" button when the browser says the app can be installed.
export default function InstallButton() {
  const [promptEvent, setPromptEvent] = useState(null);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setPromptEvent(e);
    };
    const onInstalled = () => setPromptEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!promptEvent) return null;

  const install = async () => {
    promptEvent.prompt();
    await promptEvent.userChoice;
    setPromptEvent(null);
  };

  return (
    <button
      type="button"
      onClick={install}
      className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-white/60 px-5 py-3 font-semibold text-white hover:bg-white/10"
    >
      <Download size={18} aria-hidden="true" /> Install app
    </button>
  );
}