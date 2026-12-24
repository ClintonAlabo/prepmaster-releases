import { describe, expect, it } from "vitest";
import { ERROR_HTTP_STATUS } from "./errors.js";
import { buildOpenApiDocument } from "./openapi.js";
import {
  adminDashboardResponseSchema,
  superAdminDashboardResponseSchema,
  updateQuestionStateRequestSchema,
} from "./schemas/index.js";

describe("contracts", () => {
  it("includes ATTEMPTS_NOT_EXHAUSTED as HTTP 409", () => {
    expect(ERROR_HTTP_STATUS.ATTEMPTS_NOT_EXHAUSTED).toBe(409);
  });

  it("requires at least one flag/visited/skipped field on question state update", () => {
    expect(updateQuestionStateRequestSchema.safeParse({}).success).toBe(false);
    expect(updateQuestionStateRequestSchema.safeParse({ is_flagged: true }).success).toBe(true);
    expect(
      updateQuestionStateRequestSchema.safeParse({ is_visited: true, is_skipped: true }).success,
    ).toBe(true);
  });

  it("validates admin and super-admin dashboard shapes", () => {
    expect(
      adminDashboardResponseSchema.safeParse({
        student_count: 10,
        active_student_count: 8,
        question_count: 250,
        completed_exam_count: 12,
        active_sessions: { count: 0, items: [] },
        recent_submissions: [],
      }).success,
    ).toBe(true);

    expect(
      superAdminDashboardResponseSchema.safeParse({
        admin_count: 2,
        active_admin_count: 2,
        deactivated_admin_count: 0,
        unverified_admin_count: 0,
        student_count: 10,
        question_count: 500,
        completed_exam_count: 12,
        active_sessions: { count: 0, items: [] },
        recent_submissions: [],
      }).success,
    ).toBe(true);
  });

  it("generates an OpenAPI 3.1 document including the new endpoints", () => {
    const doc = buildOpenApiDocument();
    expect(doc.openapi).toBe("3.1.0");
    expect(doc.paths?.["/api/admin/students/{id}/reset-attempts"]).toBeDefined();
    expect(doc.paths?.["/api/admin/dashboard"]).toBeDefined();
    expect(doc.paths?.["/api/super-admin/dashboard"]).toBeDefined();
    expect(doc.paths?.["/api/exams/{id}/questions/{question_id}/state"]).toBeDefined();
    expect(doc.paths?.["/api/practice/{id}/questions/{question_id}/state"]).toBeDefined();
  });
});
