import path from "node:path";
import { fileURLToPath } from "node:url";

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function list(value, fallback) {
  return (value ?? fallback)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function loadConfig(env = process.env) {
  return {
    port: Number(env.PORT) || 4000,
    dbPath: path.resolve(serverRoot, env.DB_PATH || "data/inclusive-mobility.db"),
    corsOrigins: list(
      env.CORS_ORIGIN,
      "http://localhost:5173,http://localhost:4173,http://127.0.0.1:5173,http://127.0.0.1:4173"
    ),
    staticDir: path.resolve(serverRoot, env.STATIC_DIR || "../dist"),
    trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) || env.TRUST_PROXY : 0,
    voterSalt: env.VOTER_SALT || "dev-only-salt",
    orsApiKey: env.ORS_API_KEY || "",
    moderatorToken: env.MODERATOR_TOKEN || "",
  };
}
