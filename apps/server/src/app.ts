import { buildOpenApiDocument } from "@prepmaster/contracts/openapi";
import cors from "cors";
import express, { type Application } from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import swaggerUi from "swagger-ui-express";
import type pino from "pino";
import type { Env } from "./config/env.js";
import type { Clock } from "./lib/clock.js";
import { createErrorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { createHealthRouter, type HealthDbCheck } from "./routes/health.js";

export interface AppDependencies {
  env: Env;
  clock: Clock;
  logger: pino.Logger;
  checkDb: HealthDbCheck;
}

export function createApp({ env, clock, logger, checkDb }: AppDependencies): Application {
  const app = express();

  app.use(requestIdMiddleware);
  app.use(helmet());
  // Electron apps send no browser origin; deny browser CORS by default (ARCHITECTURE.md §4).
  app.use(cors({ origin: false }));
  app.use(express.json({ limit: "1mb" }));
  app.use(
    pinoHttp({
      logger,
      customProps: (req) => ({ requestId: req.requestId }),
    }),
  );

  app.use(createHealthRouter(clock, checkDb));

  // Swagger UI on local and staging only (API.md, ARCHITECTURE.md §4).
  if (env.APP_ENV === "local" || env.APP_ENV === "staging") {
    const openApiDoc = buildOpenApiDocument();
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiDoc));
  }

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));

  return app;
}
