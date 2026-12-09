import InstallButton from "./InstallButton";

export default function Footer() {
  return (
    <footer className="bg-[#0b2239] text-white mt-8">
      <div className="max-w-7xl mx-auto px-6 py-10 text-center">
        <p className="font-bold text-lg">Inclusive Mobility</p>
        <p className="text-slate-300 text-sm mt-2">
          Engineering accessible journeys for everyone.
        </p>
        <InstallButton />
        <p className="text-slate-300 text-xs mt-5">
          WFEO 2027 Hackathon Prototype · Demonstration data is clearly labelled and not live transport data.
        </p>
      </div>
    </footer>
  );
}