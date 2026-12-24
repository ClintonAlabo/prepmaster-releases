import { sql } from "drizzle-orm";
import {
  boolean,
  char,
  check,
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const citext = customType<{ data: string }>({
  dataType() {
    return "citext";
  },
});

export interface SubjectScoreEntry {
  subject_id: string;
  name: string;
  correct: number;
  total: number;
  score: number;
}

export interface TopicScoreEntry {
  topic_id: string;
  name: string;
  subject_id: string;
  correct: number;
  total: number;
}

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    role: text("role").notNull(),
    full_name: text("full_name").notNull(),
    email: citext("email").notNull().unique(),
    username: citext("username").unique(),
    institution_name: text("institution_name"),
    password_hash: text("password_hash"),
    email_verified_at: timestamp("email_verified_at", { withTimezone: true }),
    must_change_password: boolean("must_change_password").notNull().default(false),
    is_active: boolean("is_active").notNull().default(false),
    failed_attempts: integer("failed_attempts").notNull().default(0),
    locked_until: timestamp("locked_until", { withTimezone: true }),
    lock_email_sent_at: timestamp("lock_email_sent_at", { withTimezone: true }),
    admin_code: text("admin_code").unique(),
    intake_year: integer("intake_year"),
    student_counter: integer("student_counter").notNull().default(0),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("users_role_check", sql`${t.role} IN ('admin', 'super_admin')`),
    check("users_student_counter_check", sql`${t.student_counter} BETWEEN 0 AND 999`),
    uniqueIndex("users_single_super_admin_idx")
      .on(t.role)
      .where(sql`${t.role} = 'super_admin'`),
  ],
);

export const students = pgTable(
  "students",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    full_name: text("full_name").notNull(),
    registration_number: text("registration_number").notNull().unique(),
    pin_hash: text("pin_hash").notNull(),
    created_by_admin_id: uuid("created_by_admin_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    attempts_used: integer("attempts_used").notNull().default(0),
    total_attempts_allowed: integer("total_attempts_allowed").notNull().default(7),
    attempt_cycle: integer("attempt_cycle").notNull().default(1),
    status: text("status").notNull().default("active"),
    failed_attempts: integer("failed_attempts").notNull().default(0),
    cooldown_until: timestamp("cooldown_until", { withTimezone: true }),
    locked_until: timestamp("locked_until", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("students_attempts_used_check", sql`${t.attempts_used} BETWEEN 0 AND 7`),
    check("students_attempt_cycle_check", sql`${t.attempt_cycle} >= 1`),
    check("students_status_check", sql`${t.status} IN ('active', 'exhausted', 'suspended')`),
    index("students_created_by_admin_idx").on(t.created_by_admin_id),
  ],
);

export const subjects = pgTable(
  "subjects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: citext("name").notNull().unique(),
    code: citext("code").notNull().unique(),
    is_compulsory: boolean("is_compulsory").notNull().default(false),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
);

export const student_subjects = pgTable(
  "student_subjects",
  {
    student_id: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    subject_id: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.student_id, t.subject_id] })],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    user_id: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    student_id: uuid("student_id").references(() => students.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    refresh_token_hash: text("refresh_token_hash").notNull(),
    previous_refresh_token_hash: text("previous_refresh_token_hash"),
    device_id: text("device_id").notNull(),
    last_seen_at: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),
    revoked_at: timestamp("revoked_at", { withTimezone: true }),
    revoked_reason: text("revoked_reason"),
  },
  (t) => [
    check(
      "sessions_actor_xor_check",
      sql`(${t.user_id} IS NOT NULL AND ${t.student_id} IS NULL) OR (${t.user_id} IS NULL AND ${t.student_id} IS NOT NULL)`,
    ),
    check("sessions_role_check", sql`${t.role} IN ('super_admin', 'admin', 'student')`),
    check(
      "sessions_revoked_reason_check",
      sql`${t.revoked_reason} IS NULL OR ${t.revoked_reason} IN ('logout', 'stale', 'admin_force', 'device_replaced', 'password_change', 'deactivated', 'suspended', 'reuse_detected')`,
    ),
    index("sessions_user_revoked_idx").on(t.user_id, t.revoked_at),
    index("sessions_student_revoked_idx").on(t.student_id, t.revoked_at),
  ],
);

export const otps = pgTable(
  "otps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    email: citext("email").notNull(),
    purpose: text("purpose").notNull(),
    code_hmac: text("code_hmac").notNull(),
    expires_at: timestamp("expires_at", { withTimezone: true }).notNull(),
    attempts: integer("attempts").notNull().default(0),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "otps_purpose_check",
      sql`${t.purpose} IN ('admin_verify', 'admin_reset', 'super_admin_reset')`,
    ),
    index("otps_email_purpose_idx").on(t.email, t.purpose),
  ],
);

export const otp_requests = pgTable(
  "otp_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: citext("email").notNull(),
    ip: text("ip").notNull(),
    purpose: text("purpose").notNull(),
    requested_at: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("otp_requests_email_requested_idx").on(t.email, t.requested_at),
    index("otp_requests_ip_requested_idx").on(t.ip, t.requested_at),
  ],
);

export const topics = pgTable(
  "topics",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subject_id: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    created_via: text("created_via").notNull().default("manual"),
    created_by_id: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("topics_created_via_check", sql`${t.created_via} IN ('manual', 'upload')`),
    uniqueIndex("topics_subject_lower_name_idx").on(t.subject_id, sql`lower(${t.name})`),
  ],
);

export const questions = pgTable(
  "questions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subject_id: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    topic_id: uuid("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "restrict" }),
    question_text: text("question_text").notNull(),
    option_a: text("option_a").notNull(),
    option_b: text("option_b").notNull(),
    option_c: text("option_c").notNull(),
    option_d: text("option_d").notNull(),
    correct_option: char("correct_option", { length: 1 }).notNull(),
    created_by_id: uuid("created_by_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    created_by_role: text("created_by_role").notNull(),
    text_norm_hash: text("text_norm_hash").notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("questions_text_len_check", sql`char_length(${t.question_text}) BETWEEN 1 AND 2000`),
    check("questions_opt_a_len_check", sql`char_length(${t.option_a}) BETWEEN 1 AND 500`),
    check("questions_opt_b_len_check", sql`char_length(${t.option_b}) BETWEEN 1 AND 500`),
    check("questions_opt_c_len_check", sql`char_length(${t.option_c}) BETWEEN 1 AND 500`),
    check("questions_opt_d_len_check", sql`char_length(${t.option_d}) BETWEEN 1 AND 500`),
    check("questions_correct_opt_check", sql`${t.correct_option} IN ('A', 'B', 'C', 'D')`),
    check("questions_created_by_role_check", sql`${t.created_by_role} IN ('admin', 'super_admin')`),
    index("questions_owner_subject_idx").on(t.created_by_id, t.subject_id),
    index("questions_role_subject_idx").on(t.created_by_role, t.subject_id),
    index("questions_dup_lookup_idx").on(t.created_by_id, t.subject_id, t.text_norm_hash),
  ],
);

export const exams = pgTable(
  "exams",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    student_id: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    attempt_cycle: integer("attempt_cycle").notNull().default(1),
    exam_number: integer("exam_number").notNull(),
    status: text("status").notNull().default("in_progress"),
    started_at: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    last_heartbeat_at: timestamp("last_heartbeat_at", { withTimezone: true }).notNull().defaultNow(),
    paused_at: timestamp("paused_at", { withTimezone: true }),
    expires_at: timestamp("expires_at", { withTimezone: true }),
    remaining_seconds: integer("remaining_seconds").notNull().default(7200),
    question_count: integer("question_count").notNull().default(180),
    submitted_at: timestamp("submitted_at", { withTimezone: true }),
    submit_reason: text("submit_reason"),
    total_score: integer("total_score"),
    subject_scores: jsonb("subject_scores").$type<SubjectScoreEntry[]>(),
    topic_scores: jsonb("topic_scores").$type<TopicScoreEntry[]>(),
  },
  (t) => [
    check("exams_attempt_cycle_check", sql`${t.attempt_cycle} >= 1`),
    check("exams_number_check", sql`${t.exam_number} BETWEEN 1 AND 7`),
    check(
      "exams_status_check",
      sql`${t.status} IN ('in_progress', 'paused', 'completed', 'expired')`,
    ),
    check(
      "exams_submit_reason_check",
      sql`${t.submit_reason} IS NULL OR ${t.submit_reason} IN ('manual', 'time_up', 'expired')`,
    ),
    check("exams_total_score_check", sql`${t.total_score} IS NULL OR ${t.total_score} BETWEEN 0 AND 400`),
    uniqueIndex("exams_student_cycle_number_idx").on(t.student_id, t.attempt_cycle, t.exam_number),
    uniqueIndex("exams_one_active_per_student_idx")
      .on(t.student_id)
      .where(sql`${t.status} IN ('in_progress', 'paused')`),
  ],
);

export const exam_questions = pgTable(
  "exam_questions",
  {
    exam_id: uuid("exam_id")
      .notNull()
      .references(() => exams.id, { onDelete: "cascade" }),
    question_id: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    subject_id: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
    is_flagged: boolean("is_flagged").notNull().default(false),
    is_visited: boolean("is_visited").notNull().default(false),
    is_skipped: boolean("is_skipped").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.exam_id, t.question_id] })],
);

export const exam_answers = pgTable(
  "exam_answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    exam_id: uuid("exam_id")
      .notNull()
      .references(() => exams.id, { onDelete: "cascade" }),
    question_id: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    selected_option: char("selected_option", { length: 1 }).notNull(),
    is_correct: boolean("is_correct").notNull(),
    answered_at: timestamp("answered_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("exam_answers_selected_opt_check", sql`${t.selected_option} IN ('A', 'B', 'C', 'D')`),
    uniqueIndex("exam_answers_exam_question_idx").on(t.exam_id, t.question_id),
  ],
);

export const practice_sessions = pgTable(
  "practice_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    student_id: uuid("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    subject_id: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    status: text("status").notNull().default("in_progress"),
    started_at: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    last_heartbeat_at: timestamp("last_heartbeat_at", { withTimezone: true }).notNull().defaultNow(),
    paused_at: timestamp("paused_at", { withTimezone: true }),
    expires_at: timestamp("expires_at", { withTimezone: true }),
    remaining_seconds: integer("remaining_seconds").notNull().default(3600),
    question_count: integer("question_count").notNull().default(50),
    submitted_at: timestamp("submitted_at", { withTimezone: true }),
    submit_reason: text("submit_reason"),
    correct_count: integer("correct_count"),
    percentage: integer("percentage"),
    topic_scores: jsonb("topic_scores").$type<TopicScoreEntry[]>(),
  },
  (t) => [
    check(
      "practice_sessions_status_check",
      sql`${t.status} IN ('in_progress', 'paused', 'completed', 'expired')`,
    ),
    check(
      "practice_sessions_submit_reason_check",
      sql`${t.submit_reason} IS NULL OR ${t.submit_reason} IN ('manual', 'time_up', 'expired')`,
    ),
    uniqueIndex("practice_one_active_per_student_idx")
      .on(t.student_id)
      .where(sql`${t.status} IN ('in_progress', 'paused')`),
  ],
);

export const practice_questions = pgTable(
  "practice_questions",
  {
    practice_id: uuid("practice_id")
      .notNull()
      .references(() => practice_sessions.id, { onDelete: "cascade" }),
    question_id: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    subject_id: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
    is_flagged: boolean("is_flagged").notNull().default(false),
    is_visited: boolean("is_visited").notNull().default(false),
    is_skipped: boolean("is_skipped").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.practice_id, t.question_id] })],
);

export const practice_answers = pgTable(
  "practice_answers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    practice_id: uuid("practice_id")
      .notNull()
      .references(() => practice_sessions.id, { onDelete: "cascade" }),
    question_id: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    selected_option: char("selected_option", { length: 1 }).notNull(),
    is_correct: boolean("is_correct").notNull(),
    answered_at: timestamp("answered_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("practice_answers_selected_opt_check", sql`${t.selected_option} IN ('A', 'B', 'C', 'D')`),
    uniqueIndex("practice_answers_practice_question_idx").on(t.practice_id, t.question_id),
  ],
);

export const audit_logs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actor_id: uuid("actor_id"),
    actor_role: text("actor_role").notNull(),
    action: text("action").notNull(),
    target_id: uuid("target_id"),
    details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "audit_logs_actor_role_check",
      sql`${t.actor_role} IN ('super_admin', 'admin', 'student', 'system')`,
    ),
    index("audit_logs_created_at_idx").on(t.created_at),
    index("audit_logs_actor_id_idx").on(t.actor_id),
    index("audit_logs_action_idx").on(t.action),
  ],
);

export const question_upload_batches = pgTable(
  "question_upload_batches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    uploaded_by_id: uuid("uploaded_by_id").notNull(),
    uploaded_by_role: text("uploaded_by_role").notNull(),
    file_name: text("file_name").notNull(),
    file_size: integer("file_size").notNull(),
    total_rows: integer("total_rows").notNull().default(0),
    imported: integer("imported").notNull().default(0),
    skipped_duplicates: integer("skipped_duplicates").notNull().default(0),
    failed: integer("failed").notNull().default(0),
    topics_created: integer("topics_created").notNull().default(0),
    status: text("status").notNull(),
    reject_reason: text("reject_reason"),
    created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check(
      "question_upload_batches_role_check",
      sql`${t.uploaded_by_role} IN ('admin', 'super_admin')`,
    ),
    check(
      "question_upload_batches_status_check",
      sql`${t.status} IN ('completed', 'rejected')`,
    ),
  ],
);

export const question_upload_errors = pgTable(
  "question_upload_errors",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    batch_id: uuid("batch_id")
      .notNull()
      .references(() => question_upload_batches.id, { onDelete: "cascade" }),
    sheet_name: text("sheet_name").notNull().default(""),
    row_number: integer("row_number").notNull(),
    raw_row: jsonb("raw_row").$type<Record<string, unknown>>().notNull(),
    error_reason: text("error_reason").notNull(),
  },
  (t) => [
    check(
      "question_upload_errors_reason_check",
      sql`${t.error_reason} IN ('MISSING_FIELD', 'FIELD_TOO_LONG', 'UNKNOWN_SUBJECT', 'EMPTY_TOPIC', 'INVALID_CORRECT_OPTION', 'DUPLICATE_IN_POOL')`,
    ),
    index("question_upload_errors_batch_idx").on(t.batch_id),
  ],
);

export const system_job_runs = pgTable(
  "system_job_runs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    job_name: text("job_name").notNull(),
    run_key: text("run_key").notNull(),
    status: text("status").notNull(),
    started_at: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    finished_at: timestamp("finished_at", { withTimezone: true }),
    details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
  },
  (t) => [
    check("system_job_runs_job_check", sql`${t.job_name} IN ('daily_sweep', 'yearly_reset')`),
    check("system_job_runs_status_check", sql`${t.status} IN ('running', 'completed', 'failed')`),
    uniqueIndex("system_job_runs_name_key_idx").on(t.job_name, t.run_key),
  ],
);
