import pino from "pino";

/**
 * Structured logger (CONVENTIONS.md §3).
 * Redacts secrets, credentials, OTPs, PINs, tokens, and authorization headers.
 */
export function createLogger(level: string) {
  return pino({
    level,
    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers['x-job-token']",
        "password",
        "current_password",
        "new_password",
        "temp_password",
        "pin",
        "otp",
        "refresh_token",
        "access_token",
        "reset_token",
        "*.password",
        "*.pin",
        "*.otp",
        "*.refresh_token",
        "*.access_token",
        "*.reset_token",
      ],
      censor: "[REDACTED]",
    },
  });
}
