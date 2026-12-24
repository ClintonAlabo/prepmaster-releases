import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
} from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { errorEnvelopeSchema } from "./errors.js";
import {
  adminDashboardResponseSchema,
  adminListItemSchema,
  adminLoginRequestSchema,
  adminLoginResponseSchema,
  adminMeResponseSchema,
  auditLogEntrySchema,
  auditLogQuerySchema,
  changePasswordRequestSchema,
  createAdminRequestSchema,
  createAdminResponseSchema,
  createQuestionRequestSchema,
  createStudentRequestSchema,
  createStudentResponseSchema,
  createSubjectRequestSchema,
  createTopicRequestSchema,
  dashboardQuerySchema,
  examResultDetailSchema,
  examStartResponseSchema,
  examSubmitResponseSchema,
  forgotPasswordRequestSchema,
  headerMismatchResponseSchema,
  healthResponseSchema,
  heartbeatResponseSchema,
  jobRunResponseSchema,
  kioskFlagRequestSchema,
  messageResponseSchema,
  paginatedResponseSchema,
  paginationQuerySchema,
  practiceResultSummarySchema,
  practiceStartRequestSchema,
  practiceStartResponseSchema,
  practiceSubmitResponseSchema,
  questionItemSchema,
  refreshTokenRequestSchema,
  regeneratePinResponseSchema,
  resetPasswordRequestSchema,
  resetStudentAttemptsResponseSchema,
  saveAnswerRequestSchema,
  saveAnswerResponseSchema,
  sessionResumeResponseSchema,
  studentLoginRequestSchema,
  studentLoginResponseSchema,
  studentMeResponseSchema,
  studentRecordSchema,
  subjectRefSchema,
  submitSessionRequestSchema,
  superAdminDashboardResponseSchema,
  superAdminLoginRequestSchema,
  superAdminLoginResponseSchema,
  superAdminMeResponseSchema,
  tokenPairSchema,
  topicRefSchema,
  updateQuestionRequestSchema,
  updateQuestionStateRequestSchema,
  updateQuestionStateResponseSchema,
  updateStudentRequestSchema,
  updateSubjectRequestSchema,
  updateTopicRequestSchema,
  uploadSuccessResponseSchema,
  uploadTemplateQuerySchema,
  uuidSchema,
  verifyAdminEmailRequestSchema,
  verifyAdminEmailResponseSchema,
  verifyOtpRequestSchema,
  verifyOtpResponseSchema,
  yearlyResetDryRunResponseSchema,
  yearlyResetExecutedResponseSchema,
  yearlyResetQuerySchema,
} from "./schemas/index.js";

export function buildOpenApiDocument(): ReturnType<OpenApiGeneratorV31["generateDocument"]> {
  const registry = new OpenAPIRegistry();

  registry.registerComponent("securitySchemes", "bearerAuth", {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
  });

  registry.registerComponent("securitySchemes", "jobToken", {
    type: "apiKey",
    in: "header",
    name: "X-Job-Token",
  });

  const errorResp = (description: string) => ({
    description,
    content: { "application/json": { schema: errorEnvelopeSchema } },
  });

  // System
  registry.registerPath({
    method: "get",
    path: "/health",
    tags: ["System"],
    responses: {
      200: {
        description: "Service healthy",
        content: { "application/json": { schema: healthResponseSchema } },
      },
      500: errorResp("Database unreachable"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/system/jobs/run",
    tags: ["System"],
    security: [{ jobToken: [] }],
    responses: {
      200: {
        description: "Daily sweep executed",
        content: { "application/json": { schema: jobRunResponseSchema } },
      },
      401: errorResp("Invalid job token"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/system/yearly-reset",
    tags: ["System"],
    security: [{ jobToken: [] }, { bearerAuth: [] }],
    request: { query: yearlyResetQuerySchema },
    responses: {
      200: {
        description: "Dry run or yearly reset result",
        content: {
          "application/json": {
            schema: z.union([
              yearlyResetDryRunResponseSchema,
              yearlyResetExecutedResponseSchema,
            ]),
          },
        },
      },
      409: errorResp("NOT_DUE"),
    },
  });

  // Auth
  registry.registerPath({
    method: "post",
    path: "/api/student/auth/login",
    tags: ["Auth"],
    request: {
      body: { content: { "application/json": { schema: studentLoginRequestSchema } } },
    },
    responses: {
      200: {
        description: "Student logged in",
        content: { "application/json": { schema: studentLoginResponseSchema } },
      },
      401: errorResp("INVALID_CREDENTIALS"),
      403: errorResp("ACCOUNT_SUSPENDED or DEVICE_LIMIT"),
      423: errorResp("ACCOUNT_LOCKED"),
      429: errorResp("COOLDOWN_ACTIVE or RATE_LIMITED"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/admin/auth/login",
    tags: ["Auth"],
    request: {
      body: { content: { "application/json": { schema: adminLoginRequestSchema } } },
    },
    responses: {
      200: {
        description: "Admin logged in",
        content: { "application/json": { schema: adminLoginResponseSchema } },
      },
      401: errorResp("INVALID_CREDENTIALS"),
      403: errorResp("ADMIN_DEACTIVATED or DEVICE_LIMIT"),
      423: errorResp("ACCOUNT_LOCKED"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/super-admin/auth/login",
    tags: ["Auth"],
    request: {
      body: { content: { "application/json": { schema: superAdminLoginRequestSchema } } },
    },
    responses: {
      200: {
        description: "Super Admin logged in",
        content: { "application/json": { schema: superAdminLoginResponseSchema } },
      },
      401: errorResp("INVALID_CREDENTIALS"),
      403: errorResp("DEVICE_LIMIT"),
      423: errorResp("ACCOUNT_LOCKED"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/auth/refresh",
    tags: ["Auth"],
    request: {
      body: { content: { "application/json": { schema: refreshTokenRequestSchema } } },
    },
    responses: {
      200: {
        description: "Rotated token pair",
        content: { "application/json": { schema: tokenPairSchema } },
      },
      401: errorResp("UNAUTHENTICATED"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/auth/logout",
    tags: ["Auth"],
    security: [{ bearerAuth: [] }],
    responses: { 204: { description: "Logged out" } },
  });

  registry.registerPath({
    method: "post",
    path: "/api/auth/ping",
    tags: ["Auth"],
    security: [{ bearerAuth: [] }],
    responses: { 204: { description: "Session refreshed" } },
  });

  for (const role of ["admin", "super-admin"] as const) {
    registry.registerPath({
      method: "post",
      path: `/api/${role}/auth/change-password`,
      tags: ["Auth"],
      security: [{ bearerAuth: [] }],
      request: {
        body: { content: { "application/json": { schema: changePasswordRequestSchema } } },
      },
      responses: {
        200: {
          description: "Password changed",
          content: { "application/json": { schema: messageResponseSchema } },
        },
      },
    });

    registry.registerPath({
      method: "post",
      path: `/api/${role}/auth/forgot-password`,
      tags: ["Auth"],
      request: {
        body: { content: { "application/json": { schema: forgotPasswordRequestSchema } } },
      },
      responses: {
        200: {
          description: "Generic success message",
          content: { "application/json": { schema: messageResponseSchema } },
        },
      },
    });

    registry.registerPath({
      method: "post",
      path: `/api/${role}/auth/verify-otp`,
      tags: ["Auth"],
      request: {
        body: { content: { "application/json": { schema: verifyOtpRequestSchema } } },
      },
      responses: {
        200: {
          description: "OTP verified",
          content: { "application/json": { schema: verifyOtpResponseSchema } },
        },
        400: errorResp("OTP_INVALID or OTP_EXPIRED"),
      },
    });

    registry.registerPath({
      method: "post",
      path: `/api/${role}/auth/reset-password`,
      tags: ["Auth"],
      request: {
        body: { content: { "application/json": { schema: resetPasswordRequestSchema } } },
      },
      responses: {
        200: {
          description: "Password reset",
          content: { "application/json": { schema: messageResponseSchema } },
        },
      },
    });
  }

  // Super Admin
  registry.registerPath({
    method: "get",
    path: "/api/super-admin/me",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    responses: {
      200: {
        description: "Super Admin profile",
        content: { "application/json": { schema: superAdminMeResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/api/super-admin/dashboard",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    request: { query: dashboardQuerySchema },
    responses: {
      200: {
        description: "System-wide dashboard statistics (full exams only)",
        content: { "application/json": { schema: superAdminDashboardResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/super-admin/admins/create",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      body: { content: { "application/json": { schema: createAdminRequestSchema } } },
    },
    responses: {
      201: {
        description: "Unverified Admin created and OTP emailed",
        content: { "application/json": { schema: createAdminResponseSchema } },
      },
      409: errorResp("EMAIL_TAKEN"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/super-admin/admins/verify-email",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      body: { content: { "application/json": { schema: verifyAdminEmailRequestSchema } } },
    },
    responses: {
      200: {
        description: "Admin verified; temp password shown once",
        content: { "application/json": { schema: verifyAdminEmailResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/api/super-admin/admins",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    request: { query: paginationQuerySchema },
    responses: {
      200: {
        description: "Admins list",
        content: { "application/json": { schema: paginatedResponseSchema(adminListItemSchema) } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/super-admin/subjects",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      body: { content: { "application/json": { schema: createSubjectRequestSchema } } },
    },
    responses: {
      201: {
        description: "Subject created",
        content: { "application/json": { schema: subjectRefSchema } },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/api/super-admin/subjects/{id}",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema }),
      body: { content: { "application/json": { schema: updateSubjectRequestSchema } } },
    },
    responses: {
      200: {
        description: "Subject updated",
        content: { "application/json": { schema: subjectRefSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/super-admin/topics",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      body: { content: { "application/json": { schema: createTopicRequestSchema } } },
    },
    responses: {
      201: {
        description: "Topic created",
        content: { "application/json": { schema: topicRefSchema } },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/api/super-admin/topics/{id}",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema }),
      body: { content: { "application/json": { schema: updateTopicRequestSchema } } },
    },
    responses: {
      200: {
        description: "Topic updated",
        content: { "application/json": { schema: topicRefSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/api/super-admin/audit-logs",
    tags: ["Super Admin"],
    security: [{ bearerAuth: [] }],
    request: { query: auditLogQuerySchema },
    responses: {
      200: {
        description: "Audit log page or CSV stream",
        content: { "application/json": { schema: paginatedResponseSchema(auditLogEntrySchema) } },
      },
    },
  });

  // Admin
  registry.registerPath({
    method: "get",
    path: "/api/admin/me",
    tags: ["Admin"],
    security: [{ bearerAuth: [] }],
    responses: {
      200: {
        description: "Admin profile",
        content: { "application/json": { schema: adminMeResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/api/admin/dashboard",
    tags: ["Admin"],
    security: [{ bearerAuth: [] }],
    request: { query: dashboardQuerySchema },
    responses: {
      200: {
        description: "Admin-scoped dashboard statistics (full exams only)",
        content: { "application/json": { schema: adminDashboardResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/admin/students/create",
    tags: ["Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      body: { content: { "application/json": { schema: createStudentRequestSchema } } },
    },
    responses: {
      201: {
        description: "Student created; PIN shown once",
        content: { "application/json": { schema: createStudentResponseSchema } },
      },
      422: errorResp("STUDENT_LIMIT_REACHED or VALIDATION_ERROR"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/api/admin/my-students",
    tags: ["Admin"],
    security: [{ bearerAuth: [] }],
    request: { query: paginationQuerySchema },
    responses: {
      200: {
        description: "Admin's students",
        content: { "application/json": { schema: paginatedResponseSchema(studentRecordSchema) } },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/api/admin/students/{id}",
    tags: ["Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema }),
      body: { content: { "application/json": { schema: updateStudentRequestSchema } } },
    },
    responses: {
      200: {
        description: "Student name updated",
        content: { "application/json": { schema: studentRecordSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/admin/students/{id}/regenerate-pin",
    tags: ["Admin"],
    security: [{ bearerAuth: [] }],
    request: { params: z.object({ id: uuidSchema }) },
    responses: {
      200: {
        description: "New PIN returned once",
        content: { "application/json": { schema: regeneratePinResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/admin/students/{id}/reset-attempts",
    tags: ["Admin"],
    security: [{ bearerAuth: [] }],
    request: { params: z.object({ id: uuidSchema }) },
    responses: {
      200: {
        description: "Exhausted student's mock quota reset for a new cycle of 7 attempts",
        content: { "application/json": { schema: resetStudentAttemptsResponseSchema } },
      },
      409: errorResp("ATTEMPTS_NOT_EXHAUSTED or SESSION_ACTIVE"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/admin/questions",
    tags: ["Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      body: { content: { "application/json": { schema: createQuestionRequestSchema } } },
    },
    responses: {
      201: {
        description: "Question created",
        content: { "application/json": { schema: questionItemSchema } },
      },
      409: errorResp("DUPLICATE_QUESTION"),
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/api/admin/questions/{id}",
    tags: ["Admin"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema }),
      body: { content: { "application/json": { schema: updateQuestionRequestSchema } } },
    },
    responses: {
      200: {
        description: "Question updated",
        content: { "application/json": { schema: questionItemSchema } },
      },
    },
  });

  // Bulk uploads
  for (const role of ["admin", "super-admin"] as const) {
    registry.registerPath({
      method: "post",
      path: `/api/${role}/questions/upload`,
      tags: ["Uploads"],
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Upload summary",
          content: { "application/json": { schema: uploadSuccessResponseSchema } },
        },
        422: {
          description: "Header mismatch or too many rows",
          content: { "application/json": { schema: headerMismatchResponseSchema } },
        },
      },
    });

    registry.registerPath({
      method: "get",
      path: `/api/${role}/questions/upload-template`,
      tags: ["Uploads"],
      security: [{ bearerAuth: [] }],
      request: { query: uploadTemplateQuerySchema },
      responses: { 200: { description: "Template file download (.csv or .xlsx)" } },
    });
  }

  // Student, Exams, Practice, Results
  registry.registerPath({
    method: "get",
    path: "/api/student/me",
    tags: ["Student"],
    security: [{ bearerAuth: [] }],
    responses: {
      200: {
        description: "Student dashboard profile",
        content: { "application/json": { schema: studentMeResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/exams/start",
    tags: ["Exams"],
    security: [{ bearerAuth: [] }],
    responses: {
      200: {
        description: "Full exam started",
        content: { "application/json": { schema: examStartResponseSchema } },
      },
      403: errorResp("ATTEMPTS_EXHAUSTED"),
      409: errorResp("SESSION_ACTIVE or DAILY_LIMIT_REACHED"),
      422: errorResp("INSUFFICIENT_QUESTIONS"),
    },
  });

  registry.registerPath({
    method: "get",
    path: "/api/exams/{id}/resume",
    tags: ["Exams"],
    security: [{ bearerAuth: [] }],
    request: { params: z.object({ id: uuidSchema }) },
    responses: {
      200: {
        description: "Session resumed with saved answers and flag/skip/visited state",
        content: { "application/json": { schema: sessionResumeResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/exams/{id}/answer",
    tags: ["Exams"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema }),
      body: { content: { "application/json": { schema: saveAnswerRequestSchema } } },
    },
    responses: {
      200: {
        description: "Answer saved",
        content: { "application/json": { schema: saveAnswerResponseSchema } },
      },
      409: errorResp("EXAM_PAUSED"),
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/api/exams/{id}/questions/{question_id}/state",
    tags: ["Exams"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema, question_id: uuidSchema }),
      body: { content: { "application/json": { schema: updateQuestionStateRequestSchema } } },
    },
    responses: {
      200: {
        description: "Question flag/visited/skipped state updated",
        content: { "application/json": { schema: updateQuestionStateResponseSchema } },
      },
      409: errorResp("EXAM_PAUSED"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/exams/{id}/heartbeat",
    tags: ["Exams"],
    security: [{ bearerAuth: [] }],
    request: { params: z.object({ id: uuidSchema }) },
    responses: {
      200: {
        description: "Heartbeat accepted",
        content: { "application/json": { schema: heartbeatResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/exams/{id}/submit",
    tags: ["Exams"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema }),
      body: { content: { "application/json": { schema: submitSessionRequestSchema } } },
    },
    responses: {
      200: {
        description: "Exam submitted and scored",
        content: { "application/json": { schema: examSubmitResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/exams/{id}/kiosk-flag",
    tags: ["Exams"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema }),
      body: { content: { "application/json": { schema: kioskFlagRequestSchema } } },
    },
    responses: { 204: { description: "Flag recorded" } },
  });

  registry.registerPath({
    method: "post",
    path: "/api/practice/start",
    tags: ["Practice"],
    security: [{ bearerAuth: [] }],
    request: {
      body: { content: { "application/json": { schema: practiceStartRequestSchema } } },
    },
    responses: {
      200: {
        description: "Practice session started",
        content: { "application/json": { schema: practiceStartResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/api/practice/{id}/questions/{question_id}/state",
    tags: ["Practice"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema, question_id: uuidSchema }),
      body: { content: { "application/json": { schema: updateQuestionStateRequestSchema } } },
    },
    responses: {
      200: {
        description: "Practice question flag/visited/skipped state updated",
        content: { "application/json": { schema: updateQuestionStateResponseSchema } },
      },
      409: errorResp("EXAM_PAUSED"),
    },
  });

  registry.registerPath({
    method: "post",
    path: "/api/practice/{id}/submit",
    tags: ["Practice"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ id: uuidSchema }),
      body: { content: { "application/json": { schema: submitSessionRequestSchema } } },
    },
    responses: {
      200: {
        description: "Practice submitted (summary only)",
        content: { "application/json": { schema: practiceSubmitResponseSchema } },
      },
    },
  });

  registry.registerPath({
    method: "get",
    path: "/api/results/my-results/{session_id}",
    tags: ["Results"],
    security: [{ bearerAuth: [] }],
    request: {
      params: z.object({ session_id: uuidSchema }),
      query: z.object({ type: z.enum(["exam", "practice"]).optional() }),
    },
    responses: {
      200: {
        description: "Full exam review detail or practice summary only",
        content: {
          "application/json": {
            schema: z.union([examResultDetailSchema, practiceResultSummarySchema]),
          },
        },
      },
    },
  });

  const generator = new OpenApiGeneratorV31(registry.definitions);
  return generator.generateDocument({
    openapi: "3.1.0",
    info: {
      title: "PrepMaster API",
      version: "1.0.0",
      description:
        "Generated from Zod schemas in @prepmaster/contracts (source of truth: API.md).",
    },
  });
}
