import { z } from "zod";
import { PIN_LENGTH } from "../constants.js";
import { subjectRefSchema, uuidSchema } from "./common.js";

export const studentLoginRequestSchema = z.object({
  registration_number: z.string().trim().min(1),
  pin: z.string().trim().length(PIN_LENGTH),
  device_id: z.string().trim().min(1).max(128),
});

export const adminLoginRequestSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
  device_id: z.string().trim().min(1).max(128),
});

export const superAdminLoginRequestSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
  device_id: z.string().trim().min(1).max(128),
});

export const refreshTokenRequestSchema = z.object({
  refresh_token: z.string().min(1),
});

export const tokenPairSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
});

export const studentAuthSummarySchema = z.object({
  id: uuidSchema,
  full_name: z.string(),
  registration_number: z.string(),
  subjects: z.array(subjectRefSchema),
  attempts_used: z.number().int().min(0).max(7),
  total_attempts_allowed: z.number().int().positive(),
  attempt_cycle: z.number().int().min(1),
  status: z.enum(["active", "exhausted", "suspended"]),
});

export const studentLoginResponseSchema = tokenPairSchema.extend({
  student: studentAuthSummarySchema,
});

export const adminAuthSummarySchema = z.object({
  id: uuidSchema,
  full_name: z.string(),
  email: z.string().email(),
  institution_name: z.string(),
  admin_code: z.string().nullable(),
  intake_year: z.number().int().nullable(),
  must_change_password: z.boolean(),
});

export const adminLoginResponseSchema = tokenPairSchema.extend({
  admin: adminAuthSummarySchema,
  must_change_password: z.boolean(),
});

export const superAdminAuthSummarySchema = z.object({
  id: uuidSchema,
  full_name: z.string(),
  email: z.string().email(),
  username: z.string(),
});

export const superAdminLoginResponseSchema = tokenPairSchema.extend({
  super_admin: superAdminAuthSummarySchema,
});

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Za-z]/, "Password must contain at least one letter")
  .regex(/\d/, "Password must contain at least one digit");

export const changePasswordRequestSchema = z.object({
  current_password: z.string().min(1),
  new_password: passwordSchema,
});

export const forgotPasswordRequestSchema = z.object({
  email: z.string().trim().email(),
});

export const verifyOtpRequestSchema = z.object({
  email: z.string().trim().email(),
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});

export const verifyOtpResponseSchema = z.object({
  reset_token: z.string(),
});

export const resetPasswordRequestSchema = z.object({
  reset_token: z.string().min(1),
  new_password: passwordSchema,
});
