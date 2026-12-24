/**
 * Shared product constants referenced from PROJECT.md (BR-xx) and API.md.
 */

/** BR-A1: 32-symbol PIN alphabet (digits 2–9 and uppercase A–Z except I and O). */
export const PIN_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const PIN_LENGTH = 6;

/** BR-E1 / BR-E9 */
export const FULL_EXAM_TOTAL_QUESTIONS = 180;
export const FULL_EXAM_ENGLISH_COUNT = 60;
export const FULL_EXAM_OTHER_SUBJECT_COUNT = 40;
export const FULL_EXAM_DURATION_SECONDS = 7200;
export const MAX_ATTEMPTS_PER_CYCLE = 7;

export const PRACTICE_QUESTION_COUNT = 50;
export const PRACTICE_DURATION_SECONDS = 3600;

/** BR-C1: Calculator is available on Mathematics (MTH) and Physics (PHY) only. */
export const CALCULATOR_SUBJECT_CODES = ["MTH", "PHY"] as const;

/** API.md §8: Single source of truth for bulk question upload. */
export const UPLOAD_EXPECTED_HEADERS = [
  "subject",
  "topic",
  "question_text",
  "option_a",
  "option_b",
  "option_c",
  "option_d",
  "correct_option",
] as const;

export const UPLOAD_MAX_FILE_BYTES = 5 * 1024 * 1024;
export const UPLOAD_MAX_ROWS = 2000;
export const QUESTION_TEXT_MAX_LENGTH = 2000;
export const QUESTION_OPTION_MAX_LENGTH = 500;

export const UPLOAD_ERROR_REASONS = [
  "MISSING_FIELD",
  "FIELD_TOO_LONG",
  "UNKNOWN_SUBJECT",
  "EMPTY_TOPIC",
  "INVALID_CORRECT_OPTION",
  "DUPLICATE_IN_POOL",
] as const;
export type UploadErrorReason = (typeof UPLOAD_ERROR_REASONS)[number];

/** BR-K2: Process denylist delivered to Student app at session start. */
export const KIOSK_SCAN_INTERVAL_SECONDS = 15;
export const KIOSK_PROCESS_DENYLIST = [
  "chrome",
  "msedge",
  "firefox",
  "brave",
  "opera",
  "safari",
  "whatsapp",
  "telegram",
  "discord",
  "slack",
  "teams",
  "zoom",
  "anydesk",
  "teamviewer",
  "rustdesk",
  "obs",
  "obs64",
  "bandicam",
  "camtasia",
  "loom",
  "chatgpt",
  "claude",
  "copilot",
] as const;

export const ROLES = ["super_admin", "admin", "student"] as const;
export type Role = (typeof ROLES)[number];

export const ACTOR_ROLES = ["super_admin", "admin", "student", "system"] as const;
export type ActorRole = (typeof ACTOR_ROLES)[number];

export const OPTIONS = ["A", "B", "C", "D"] as const;
export type OptionLetter = (typeof OPTIONS)[number];

/** BR-U1: Audit log actions. */
export const AUDIT_ACTIONS = [
  "login",
  "logout",
  "login_failed",
  "account_locked",
  "session_released",
  "password_changed",
  "password_reset",
  "otp_requested",
  "admin_created",
  "admin_verified",
  "admin_deleted",
  "admin_deactivated",
  "admin_reactivated",
  "admin_devices_logged_out",
  "student_created",
  "student_updated",
  "student_pin_regenerated",
  "student_mock_quota_reset",
  "student_unlocked",
  "student_suspended",
  "student_unsuspended",
  "student_force_logout",
  "student_deleted",
  "subject_created",
  "subject_updated",
  "subject_deleted",
  "topic_created",
  "topic_updated",
  "topic_deleted",
  "topic_auto_created",
  "question_created",
  "question_edited",
  "question_deleted",
  "question_bulk_upload",
  "exam_started",
  "exam_paused",
  "exam_resumed",
  "exam_submitted",
  "exam_expired",
  "practice_started",
  "practice_paused",
  "practice_resumed",
  "practice_submitted",
  "practice_expired",
  "yearly_reset",
  "yearly_reset_dry_run",
  "job_run",
  "kiosk_process_flag",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];
