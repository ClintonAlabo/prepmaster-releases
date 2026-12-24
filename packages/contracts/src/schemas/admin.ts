import { z } from "zod";
import {
  QUESTION_OPTION_MAX_LENGTH,
  QUESTION_TEXT_MAX_LENGTH,
} from "../constants.js";
import { isoDateTimeSchema, optionLetterSchema, subjectRefSchema, uuidSchema } from "./common.js";

export const adminMeResponseSchema = z.object({
  id: uuidSchema,
  full_name: z.string(),
  email: z.string().email(),
  institution_name: z.string(),
  admin_code: z.string().nullable(),
  intake_year: z.number().int().nullable(),
  student_count: z.number().int().min(0),
  must_change_password: z.boolean(),
});

export const dashboardActiveExamSessionSchema = z.object({
  exam_id: uuidSchema,
  student_id: uuidSchema,
  full_name: z.string(),
  registration_number: z.string(),
  exam_number: z.number().int().min(1).max(7),
  status: z.enum(["in_progress", "paused"]),
  remaining_seconds: z.number().int().min(0),
  started_at: isoDateTimeSchema,
  last_heartbeat_at: isoDateTimeSchema,
});

export const dashboardRecentSubmissionSchema = z.object({
  exam_id: uuidSchema,
  student_id: uuidSchema,
  full_name: z.string(),
  registration_number: z.string(),
  exam_number: z.number().int().min(1).max(7),
  total_score: z.number().int().min(0).max(400),
  submit_reason: z.enum(["manual", "time_up", "expired"]),
  submitted_at: isoDateTimeSchema,
  duration_seconds: z.number().int().min(0),
});

export const dashboardQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(25).default(10),
});

export const adminDashboardResponseSchema = z.object({
  student_count: z.number().int().min(0),
  active_student_count: z.number().int().min(0),
  question_count: z.number().int().min(0),
  completed_exam_count: z.number().int().min(0),
  active_sessions: z.object({
    count: z.number().int().min(0),
    items: z.array(dashboardActiveExamSessionSchema),
  }),
  recent_submissions: z.array(dashboardRecentSubmissionSchema),
});

export const createStudentRequestSchema = z.object({
  full_name: z.string().trim().min(1).max(150),
  subject_ids: z.array(uuidSchema).length(3),
});

export const studentRecordSchema = z.object({
  id: uuidSchema,
  full_name: z.string(),
  registration_number: z.string(),
  subjects: z.array(subjectRefSchema),
  attempts_used: z.number().int().min(0).max(7),
  total_attempts_allowed: z.number().int().positive(),
  attempt_cycle: z.number().int().min(1),
  status: z.enum(["active", "exhausted", "suspended"]),
  locked_until: isoDateTimeSchema.nullable(),
  created_at: isoDateTimeSchema,
});

export const createStudentResponseSchema = z.object({
  student: studentRecordSchema,
  pin: z.string(),
});

export const updateStudentRequestSchema = z.object({
  full_name: z.string().trim().min(1).max(150),
});

export const regeneratePinResponseSchema = z.object({
  pin: z.string(),
});

export const resetStudentAttemptsResponseSchema = z.object({
  student: studentRecordSchema,
});

export const questionItemSchema = z.object({
  id: uuidSchema,
  subject_id: uuidSchema,
  topic_id: uuidSchema,
  question_text: z.string().min(1).max(QUESTION_TEXT_MAX_LENGTH),
  option_a: z.string().min(1).max(QUESTION_OPTION_MAX_LENGTH),
  option_b: z.string().min(1).max(QUESTION_OPTION_MAX_LENGTH),
  option_c: z.string().min(1).max(QUESTION_OPTION_MAX_LENGTH),
  option_d: z.string().min(1).max(QUESTION_OPTION_MAX_LENGTH),
  correct_option: optionLetterSchema,
  created_by_id: uuidSchema,
  created_by_role: z.enum(["admin", "super_admin"]),
  read_only: z.boolean().optional(),
  created_at: isoDateTimeSchema,
  updated_at: isoDateTimeSchema,
});

export const createQuestionRequestSchema = z.object({
  subject_id: uuidSchema,
  topic_id: uuidSchema,
  question_text: z.string().trim().min(1).max(QUESTION_TEXT_MAX_LENGTH),
  option_a: z.string().trim().min(1).max(QUESTION_OPTION_MAX_LENGTH),
  option_b: z.string().trim().min(1).max(QUESTION_OPTION_MAX_LENGTH),
  option_c: z.string().trim().min(1).max(QUESTION_OPTION_MAX_LENGTH),
  option_d: z.string().trim().min(1).max(QUESTION_OPTION_MAX_LENGTH),
  correct_option: optionLetterSchema,
});

export const updateQuestionRequestSchema = createQuestionRequestSchema
  .omit({ subject_id: true })
  .partial();
