import "dotenv/config";
import { loadConfig } from "./config.js";
import { openDb } from "./db.js";
import { createApp } from "./app.js";

const config = loadConfig();
if (config.voterSalt === "dev-only-salt" && process.env.NODE_ENV === "production") {
  console.warn("WARNING: set VOTER_SALT to a long random value in production.");
}
if (!config.moderatorToken && process.env.NODE_ENV === "production") {
  console.warn("WARNING: set MODERATOR_TOKEN to enable report moderation in production.");
}

const db = openDb(config.dbPath);
const server = createApp({ db, config }).listen(config.port, () => {
  console.log(`Inclusive Mobility API on http://localhost:${config.port}/api`);
  console.log(`Database: ${config.dbPath}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
