import { z } from "zod";

/**
 * Error codes and HTTP statuses per API.md §2.
 */
export const ERROR_HTTP_STATUS = {
  VALIDATION_ERROR: 422,
  UNAUTHENTICATED: 401,
  INVALID_CREDENTIALS: 401,
  COOLDOWN_ACTIVE: 429,
  ACCOUNT_LOCKED: 423,
  ACCOUNT_SUSPENDED: 403,
  ADMIN_DEACTIVATED: 403,
  DEVICE_LIMIT: 403,
  PASSWORD_CHANGE_REQUIRED: 403,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  OTP_INVALID: 400,
  OTP_EXPIRED: 400,
  OTP_COOLDOWN: 429,
  OTP_RATE_LIMITED: 429,
  EMAIL_TAKEN: 409,
  ATTEMPTS_EXHAUSTED: 403,
  ATTEMPTS_NOT_EXHAUSTED: 409,
  SESSION_ACTIVE: 409,
  DAILY_LIMIT_REACHED: 409,
  INSUFFICIENT_QUESTIONS: 422,
  EXAM_PAUSED: 409,
  EXAM_EXPIRED: 410,
  EXAM_NOT_ACTIVE: 409,
  DUPLICATE_QUESTION: 409,
  QUESTION_IN_ACTIVE_EXAM: 409,
  TOPIC_IN_USE: 409,
  SUBJECT_IN_USE: 409,
  STUDENT_LIMIT_REACHED: 422,
  ADMIN_ALREADY_VERIFIED: 409,
  UNSUPPORTED_FORMAT: 415,
  FILE_TOO_LARGE: 413,
  TOO_MANY_ROWS: 422,
  HEADER_MISMATCH: 422,
  NOT_DUE: 409,
  INTERNAL_ERROR: 500,
} as const;

export type ErrorCode = keyof typeof ERROR_HTTP_STATUS;

export const errorCodeSchema = z.enum(
  Object.keys(ERROR_HTTP_STATUS) as [ErrorCode, ...ErrorCode[]],
);

export const errorEnvelopeSchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string(),
    details: z.record(z.unknown()).optional(),
  }),
});

export type ErrorEnvelope = z.infer<typeof errorEnvelopeSchema>;
