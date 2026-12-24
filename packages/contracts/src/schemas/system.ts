import { z } from "zod";
import { isoDateTimeSchema } from "./common.js";

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  time: isoDateTimeSchema,
});

export const jobRunResponseSchema = z.object({
  status: z.enum(["completed", "already_run"]),
  run_key: z.string(),
  paused_sessions: z.number().int().min(0),
  expired_exams: z.number().int().min(0),
  expired_practice: z.number().int().min(0),
  released_student_sessions: z.number().int().min(0),
  deleted_otps: z.number().int().min(0),
});

export const yearlyResetQuerySchema = z.object({
  dry_run: z.enum(["true", "false"]).default("false"),
});

export const yearlyResetDryRunResponseSchema = z.object({
  dry_run: z.literal(true),
  admins_affected: z.number().int().min(0),
  students_to_delete: z.number().int().min(0),
});

export const yearlyResetExecutedResponseSchema = z.object({
  dry_run: z.literal(false),
  run_key: z.string(),
  admins_deactivated: z.number().int().min(0),
  students_deleted: z.number().int().min(0),
  already_run: z.boolean(),
});
