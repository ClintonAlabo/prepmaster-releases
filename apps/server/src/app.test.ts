import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { createClock } from "./lib/clock.js";
import { createLogger } from "./lib/logger.js";

describe("server skeleton", () => {
  const fixedClock = { now: () => new Date("2026-12-19T12:00:00.000Z") };

  it("returns ok from GET /health with request id header", async () => {
    const app = createApp({
      env: loadEnv({ APP_ENV: "local", LOG_LEVEL: "silent" }),
      clock: fixedClock,
      logger: createLogger("silent"),
      checkDb: async () => {},
    });

    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", time: "2026-12-19T12:00:00.000Z" });
    expect(res.headers["x-request-id"]).toBeTruthy();
  });

  it("returns API.md error envelope for unknown routes", async () => {
    const app = createApp({
      env: loadEnv({ APP_ENV: "local", LOG_LEVEL: "silent" }),
      clock: createClock("local"),
      logger: createLogger("silent"),
      checkDb: async () => {},
    });

    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: {
        code: "NOT_FOUND",
        message: "Resource not found",
      },
    });
  });

  it("disables Swagger UI in production", async () => {
    const app = createApp({
      env: loadEnv({ APP_ENV: "production", LOG_LEVEL: "silent" }),
      clock: fixedClock,
      logger: createLogger("silent"),
      checkDb: async () => {},
    });

    const res = await request(app).get("/api/docs/");
    expect(res.status).toBe(404);
  });

  it("honours CLOCK_OFFSET_SECONDS only in staging", () => {
    const localClock = createClock("local", 3600);
    const stagingClock = createClock("staging", 3600);
    const diffMs = stagingClock.now().getTime() - localClock.now().getTime();
    expect(diffMs).toBeGreaterThan(3_599_000);
    expect(diffMs).toBeLessThan(3_601_000);
  });
});
