import { useEffect, useState } from "react";
import { useAccessibility } from "../../context/AccessibilityContext";
import { reportService } from "../../services/reportService";
import ReportForm from "../../components/safety/ReportForm";
import ReportList from "../../components/safety/ReportList";
import GuardianPanel from "../../components/safety/GuardianPanel";

export default function SafetyPage() {
  const { announce } = useAccessibility();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    reportService.list().then((list) => {
      if (alive) {
        setReports(list);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const addReport = async (report) => {
    try {
      const saved = await reportService.add(report);
      setReports((list) => [saved, ...list]);
      announce(
        saved.pending
          ? "Report saved on this device. It could not reach the server."
          : "Report submitted and awaiting review. Thank you."
      );
    } catch {
      announce("Could not save the report. Please try again.");
    }
  };

  const confirmReport = async (id) => {
    await reportService.confirm(id);
    setReports((list) =>
      list.map((r) => (r.id === id ? { ...r, confirmations: r.confirmations + 1 } : r))
    );
  };

  return (
    <section className="max-w-5xl mx-auto px-5 sm:px-6 py-12 space-y-10">
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold">Safety and community</h1>
        <p className="text-soft mt-2">
          Report barriers, confirm what others found and set up a guardian for help.
        </p>
      </div>
      <ReportForm onAdd={addReport} />
      {loading ? (
        <p role="status" className="text-soft">Loading reports...</p>
      ) : (
        <ReportList reports={reports} onConfirm={confirmReport} />
      )}
      <GuardianPanel />
    </section>
  );
}