import { api, apiConfigured } from "./api";
import { seedReports } from "../data/demoReports";

// The ONLY place that knows where reports are stored.
// Local mode: this device's browser storage.
// Backend mode (VITE_API_URL set): the API, with the last good copy cached
// on the device so the list still works offline.

const KEY = "im-reports-v1";

function readLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : seedReports;
  } catch {
    return seedReports;
  }
}

function writeLocal(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable */
  }
}

export const reportService = {
  async list() {
    if (apiConfigured) {
      try {
        const list = await api.get("/reports");
        const pending = readLocal().filter((report) => report.status === "pending" || report.pending);
        const merged = [
          ...pending.filter((report) => !list.some((item) => item.id === report.id)),
          ...list,
        ];
        writeLocal(merged);
        return merged;
      } catch {
        /* offline or server down: use the cached copy */
      }
    }
    return readLocal();
  },

  async add(report) {
    let saved = report;
    if (apiConfigured) {
      try {
        saved = await api.post("/reports", report);
      } catch {
        saved = { ...report, pending: true, status: "pending" };
      }
    }
    writeLocal([saved, ...readLocal()]);
    return saved;
  },

  async confirm(id) {
    if (apiConfigured) {
      try {
        await api.post(`/reports/${id}/confirm`, {});
      } catch {
        /* keep the local confirmation */
      }
    }
    writeLocal(
      readLocal().map((r) => (r.id === id ? { ...r, confirmations: r.confirmations + 1 } : r))
    );
  },
};