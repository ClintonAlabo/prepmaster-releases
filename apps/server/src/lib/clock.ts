/**
 * Injectable clock (ARCHITECTURE.md §4, CONVENTIONS.md §3).
 * Never call Date.now() directly in business code.
 * CLOCK_OFFSET_SECONDS is honoured only when APP_ENV === "staging".
 */
export interface Clock {
  now(): Date;
}

export function createClock(appEnv: string, offsetSeconds = 0): Clock {
  const effectiveOffsetMs = appEnv === "staging" ? offsetSeconds * 1000 : 0;
  return {
    now() {
      return new Date(Date.now() + effectiveOffsetMs);
    },
  };
}
