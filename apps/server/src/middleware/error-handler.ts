import { ERROR_HTTP_STATUS, type ErrorCode } from "@prepmaster/contracts";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import type pino from "pino";

export class AppError extends Error {
  public readonly status: number;

  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: Record<string, unknown>,
    statusOverride?: number,
  ) {
    super(message);
    this.name = "AppError";
    this.status = statusOverride ?? ERROR_HTTP_STATUS[code];
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Resource not found",
    },
  });
}

export function createErrorHandler(logger: pino.Logger) {
  return (err: unknown, req: Request, res: Response, _next: NextFunction): void => {
    if (err instanceof AppError) {
      res.status(err.status).json({
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        },
      });
      return;
    }

    if (err instanceof ZodError) {
      res.status(422).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed",
          details: { fields: err.flatten().fieldErrors },
        },
      });
      return;
    }

    logger.error({ err, requestId: req.requestId }, "Unhandled server error");
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Internal server error",
        details: { request_id: req.requestId },
      },
    });
  };
}
