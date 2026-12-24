import { Router, type Router as ExpressRouter } from "express";
import type { Clock } from "../lib/clock.js";

export type HealthDbCheck = () => Promise<void>;

export function createHealthRouter(clock: Clock, checkDb: HealthDbCheck): ExpressRouter {
  const router = Router();

  router.get("/health", async (_req, res, next) => {
    try {
      await checkDb();
      res.status(200).json({
        status: "ok",
        time: clock.now().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
