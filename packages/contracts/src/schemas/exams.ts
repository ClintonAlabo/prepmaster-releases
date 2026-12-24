import { z } from "zod";
import { KIOSK_SCAN_INTERVAL_SECONDS } from "../constants.js";
import {
  isoDateTimeSchema,
  optionLetterSchema,
  subjectRefSchema,
  uuidSchema,
} from "./common.js";

export const kioskPolicySchema = z.object({
  process_denylist: z.array(z.string()),
  scan_interval_seconds: z.number().int().positive().default(KIOSK_SCAN_INTERVAL_SECONDS),
});

export const activeSessionSummarySchema = z.object({
  id: uuidSchema,
  kind: z.enum(["exam", "practice"]),
  status: z.enum(["in_progress", "paused"]),
  remaining_seconds: z.number().int().min(0),
});

export const studentMeResponseSchema = z.object({
  id: uuidSchema,
  full_name: z.string(),
  registration_number: z.string(),
  subjects: z.array(subjectRefSchema),
  attempts_used: z.number().int().min(0).max(7),
  total_attempts_allowed: z.number().int().positive(),
  attempt_cycle: z.number().int().min(1),
  status: z.enum(["active", "exhausted", "suspended"]),
  daily_start_available: z.boolean(),
  next_start_at: isoDateTimeSchema.nullable(),
  active_session: activeSessionSummarySchema.nullable(),
});

export const examStartResponseSchema = z.object({
  exam_id: uuidSchema,
  remaining_seconds: z.number().int().positive(),
  question_count: z.number().int().positive(),
  subjects: z.array(subjectRefSchema),
  kiosk_policy: kioskPolicySchema,
});

export const practiceStartRequestSchema = z.object({
  subject_id: uuidSchema,
});

export const practiceStartResponseSchema = z.object({
  practice_id: uuidSchema,
  remaining_seconds: z.number().int().positive(),
  question_count: z.number().int().positive(),
  kiosk_policy: kioskPolicySchema,
});

export const sessionQuestionItemSchema = z.object({
  question_id: uuidSchema,
  subject_id: uuidSchema,
  position: z.number().int().min(1),
  question_text: z.string(),
  option_a: z.string(),
  option_b: z.string(),
  option_c: z.string(),
  option_d: z.string(),
  is_flagged: z.boolean(),
  is_visited: z.boolean(),
  is_skipped: z.boolean(),
});

export const sessionAnswerItemSchema = z.object({
  question_id: uuidSchema,
  selected_option: optionLetterSchema,
});

export const sessionResumeResponseSchema = z.object({
  status: z.enum(["in_progress", "paused"]),
  remaining_seconds: z.number().int().min(0),
  questions: z.array(sessionQuestionItemSchema),
  answers: z.array(sessionAnswerItemSchema),
});

export const saveAnswerRequestSchema = z.object({
  question_id: uuidSchema,
  selected_option: optionLetterSchema,
});

export const saveAnswerResponseSchema = z.object({
  saved: z.literal(true),
  remaining_seconds: z.number().int().min(0),
});

export const updateQuestionStateRequestSchema = z
  .object({
    is_flagged: z.boolean().optional(),
    is_visited: z.boolean().optional(),
    is_skipped: z.boolean().optional(),
  })
  .refine(
    (v) => v.is_flagged !== undefined || v.is_visited !== undefined || v.is_skipped !== undefined,
    { message: "At least one state field must be provided" },
  );

export const updateQuestionStateResponseSchema = z.object({
  question_id: uuidSchema,
  is_flagged: z.boolean(),
  is_visited: z.boolean(),
  is_skipped: z.boolean(),
  remaining_seconds: z.number().int().min(0),
});

export const heartbeatResponseSchema = z.object({
  status: z.enum(["in_progress", "paused", "completed", "expired"]),
  remaining_seconds: z.number().int().min(0),
  submit_reason: z.enum(["manual", "time_up", "expired"]).optional(),
});

export const submitSessionRequestSchema = z.object({
  reason: z.literal("manual").default("manual"),
});

export const subjectScoreSchema = z.object({
  subject_id: uuidSchema,
  name: z.string(),
  correct: z.number().int().min(0),
  total: z.number().int().min(0),
  score: z.number().int().min(0).max(100),
});

export const topicScoreSchema = z.object({
  topic_id: uuidSchema,
  name: z.string(),
  subject_id: uuidSchema,
  correct: z.number().int().min(0),
  total: z.number().int().min(0),
});

export const examSubmitResponseSchema = z.object({
  status: z.enum(["completed", "expired"]),
  total_score: z.number().int().min(0).max(400),
  subject_scores: z.array(subjectScoreSchema),
  topic_scores: z.array(topicScoreSchema),
});

export const practiceSubmitResponseSchema = z.object({
  correct: z.number().int().min(0).max(50),
  total: z.number().int().positive(),
  percentage: z.number().int().min(0).max(100),
  topic_scores: z.array(topicScoreSchema),
});

export const kioskFlagRequestSchema = z.object({
  process_name: z.string().trim().min(1).max(200),
});

export const resultReviewItemSchema = z.object({
  question_id: uuidSchema,
  subject_id: uuidSchema,
  position: z.number().int().min(1),
  question_text: z.string(),
  option_a: z.string(),
  option_b: z.string(),
  option_c: z.string(),
  option_d: z.string(),
  selected_option: optionLetterSchema.nullable(),
  correct_option: optionLetterSchema,
  is_correct: z.boolean(),
});

export const examResultDetailSchema = z.object({
  session_id: uuidSchema,
  type: z.literal("exam"),
  exam_number: z.number().int().min(1).max(7),
  attempt_cycle: z.number().int().min(1),
  total_score: z.number().int().min(0).max(400),
  subject_scores: z.array(subjectScoreSchema),
  topic_scores: z.array(topicScoreSchema),
  questions: z.array(resultReviewItemSchema),
  unavailable_questions: z.number().int().min(0),
  submitted_at: isoDateTimeSchema,
});

export const practiceResultSummarySchema = z.object({
  session_id: uuidSchema,
  type: z.literal("practice"),
  subject_id: uuidSchema,
  correct: z.number().int().min(0),
  total: z.number().int().positive(),
  percentage: z.number().int().min(0).max(100),
  topic_scores: z.array(topicScoreSchema),
  submitted_at: isoDateTimeSchema,
});
