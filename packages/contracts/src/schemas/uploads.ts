import { z } from "zod";
import { uuidSchema } from "./common.js";

export const uploadTemplateQuerySchema = z.object({
  format: z.enum(["csv", "xlsx"]),
});

export const uploadSuccessResponseSchema = z.object({
  batch_id: uuidSchema,
  status: z.literal("completed"),
  total_rows: z.number().int().min(0),
  imported: z.number().int().min(0),
  skipped_duplicates: z.number().int().min(0),
  failed: z.number().int().min(0),
  topics_created: z.number().int().min(0),
  report_url: z.string(),
});

export const headerMismatchResponseSchema = z.object({
  status: z.literal("rejected"),
  reason: z.literal("HEADER_MISMATCH"),
  expected: z.array(z.string()),
  missing: z.array(z.string()),
  unexpected: z.array(z.string()),
});
