import { z } from "zod";
import { AUDIT_ACTIONS } from "../constants.js";
import {
  dashboardActiveExamSessionSchema,
  dashboardRecentSubmissionSchema,
} from "./admin.js";
import { actorRoleSchema, isoDateTimeSchema, paginationQuerySchema, uuidSchema } from "./common.js";

export const superAdminMeResponseSchema = z.object({
  id: uuidSchema,
  full_name: z.string(),
  email: z.string().email(),
  username: z.string(),
  admin_count: z.number().int().min(0),
  student_count: z.number().int().min(0),
});

export const superAdminDashboardActiveSessionSchema = dashboardActiveExamSessionSchema.extend({
  admin_id: uuidSchema,
  admin_name: z.string(),
  institution_name: z.string(),
});

export const superAdminDashboardRecentSubmissionSchema = dashboardRecentSubmissionSchema.extend({
  admin_id: uuidSchema,
  admin_name: z.string(),
  institution_name: z.string(),
});

export const superAdminDashboardResponseSchema = z.object({
  admin_count: z.number().int().min(0),
  active_admin_count: z.number().int().min(0),
  deactivated_admin_count: z.number().int().min(0),
  unverified_admin_count: z.number().int().min(0),
  student_count: z.number().int().min(0),
  question_count: z.number().int().min(0),
  completed_exam_count: z.number().int().min(0),
  active_sessions: z.object({
    count: z.number().int().min(0),
    items: z.array(superAdminDashboardActiveSessionSchema),
  }),
  recent_submissions: z.array(superAdminDashboardRecentSubmissionSchema),
});

export const createAdminRequestSchema = z.object({
  full_name: z.string().trim().min(1).max(150),
  email: z.string().trim().email(),
  institution_name: z.string().trim().min(1).max(200),
});

export const createAdminResponseSchema = z.object({
  admin_id: uuidSchema,
});

export const verifyAdminEmailRequestSchema = z.object({
  admin_id: uuidSchema,
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});

export const adminListItemSchema = z.object({
  id: uuidSchema,
  full_name: z.string(),
  email: z.string().email(),
  institution_name: z.string(),
  admin_code: z.string().nullable(),
  intake_year: z.number().int().nullable(),
  email_verified_at: isoDateTimeSchema.nullable(),
  is_active: z.boolean(),
  must_change_password: z.boolean(),
  student_count: z.number().int().min(0),
  created_at: isoDateTimeSchema,
});

export const verifyAdminEmailResponseSchema = z.object({
  admin: adminListItemSchema,
  temp_password: z.string(),
});

export const createSubjectRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  code: z.string().trim().min(2).max(12),
});

export const updateSubjectRequestSchema = createSubjectRequestSchema.partial();

export const createTopicRequestSchema = z.object({
  subject_id: uuidSchema,
  name: z.string().trim().min(1).max(120),
});

export const updateTopicRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
});

export const auditLogQuerySchema = paginationQuerySchema.extend({
  actor: uuidSchema.optional(),
  role: actorRoleSchema.optional(),
  from: isoDateTimeSchema.optional(),
  to: isoDateTimeSchema.optional(),
  action: z.enum(AUDIT_ACTIONS).optional(),
  format: z.enum(["json", "csv"]).optional(),
});

export const auditLogEntrySchema = z.object({
  id: uuidSchema,
  actor_id: uuidSchema.nullable(),
  actor_role: actorRoleSchema,
  action: z.enum(AUDIT_ACTIONS),
  target_id: uuidSchema.nullable(),
  details: z.record(z.unknown()),
  created_at: isoDateTimeSchema,
});
