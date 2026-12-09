// Small fetch wrapper. Set VITE_API_URL in a .env file to use a real backend.
// With no VITE_API_URL the app runs fully on-device ("local mode").

const BASE = import.meta.env.VITE_API_URL || "/api";

export const apiConfigured = Boolean(BASE);

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!response.ok) {
    const body = await response.json();
    throw new Error(body.error || `Request failed with status ${response.status}`);
  }
  return response.status === 204 ? null : response.json();
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body: JSON.stringify(body) }),
};