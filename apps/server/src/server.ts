import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDb } from "@prepmaster/db";
import { sql } from "drizzle-orm";
import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { createClock } from "./lib/clock.js";
import { createLogger } from "./lib/logger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const env = loadEnv();
const logger = createLogger(env.LOG_LEVEL);
const clock = createClock(env.APP_ENV, env.CLOCK_OFFSET_SECONDS);
const { db, client } = createDb(env.DATABASE_URL);

const app = createApp({
  env,
  clock,
  logger,
  checkDb: async () => {
    await db.execute(sql`SELECT 1`);
  },
});

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.APP_ENV }, "PrepMaster server listening");
});

async function shutdown(signal: string) {
  logger.info({ signal }, "Shutting down server");
  server.close(async () => {
    await client.end();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
