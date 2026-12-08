import { useState } from "react";
import { ShieldCheck, LocateFixed, Siren } from "lucide-react";
import useLocalStorage from "../../hooks/useLocalStorage";
import { useAccessibility } from "../../context/AccessibilityContext";
import Button from "../common/Button";

export default function GuardianPanel() {
  const { announce } = useAccessibility();
  const [guardian, setGuardian] = useLocalStorage("im-guardian-v1", { name: "", phone: "" });
  const [status, setStatus] = useState("");

  const ready = guardian.phone.trim().length >= 5;

  // Opens the phone's messaging app with a prefilled text. Nothing is sent automatically.
  const openSms = (body) => {
    const phone = guardian.phone.replace(/[^\d+]/g, "");
    window.location.href = `sms:${phone}?body=${encodeURIComponent(body)}`;
  };

  const shareLocation = () => {
    if (!navigator.geolocation) {
      setStatus("Location is not available in this browser.");
      return;
    }
    setStatus("Finding your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const link = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;
        setStatus("Opening your messaging app.");
        announce("Opening your messaging app with your location.");
        openSms(`I am travelling. My location: ${link}`);
      },
      () => setStatus("Could not get your location. Check browser permissions."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const needHelp = () => {
    announce("Opening your messaging app to ask your guardian for help.");
    openSms("I need help. Please call me.");
  };

  const field = "w-full rounded-xl border-2 border-app bg-surface text-app px-3 py-3.5";

  return (
    <section aria-labelledby="guardian-h" className="card bg-surface border border-app rounded-3xl p-5 sm:p-8">
      <h2 id="guardian-h" className="text-xl font-bold flex items-center gap-2">
        <ShieldCheck aria-hidden="true" className="text-accent" /> Guardian assistance
      </h2>
      <p className="text-soft mt-1 text-sm">
        Choose someone you trust. Their details stay on this device.
      </p>

      <div className="grid md:grid-cols-2 gap-5 mt-6">
        <div>
          <label htmlFor="g-name" className="font-semibold block mb-2">Guardian name</label>
          <input
            id="g-name"
            value={guardian.name}
            onChange={(e) => setGuardian({ ...guardian, name: e.target.value })}
            autoComplete="off"
            className={field}
          />
        </div>
        <div>
          <label htmlFor="g-phone" className="font-semibold block mb-2">Guardian phone</label>
          <input
            id="g-phone"
            type="tel"
            value={guardian.phone}
            onChange={(e) => setGuardian({ ...guardian, phone: e.target.value })}
            autoComplete="off"
            className={field}
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <Button variant="secondary" onClick={shareLocation} disabled={!ready}>
          <LocateFixed size={18} aria-hidden="true" /> Share my location
        </Button>
        <Button onClick={needHelp} disabled={!ready}>
          <Siren size={18} aria-hidden="true" /> I need help
        </Button>
      </div>

      {!ready && <p className="text-sm text-soft mt-3">Enter a phone number to turn these buttons on.</p>}
      {status && <p role="status" className="text-sm font-semibold mt-3">{status}</p>}

      <p className="text-xs text-soft mt-5">
        These buttons open your phone's messaging app with a ready-made text. Nothing is sent
        automatically. In an emergency, call your local emergency number.
      </p>
    </section>
  );
}