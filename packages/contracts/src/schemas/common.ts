import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { ACTOR_ROLES, OPTIONS, ROLES } from "../constants.js";

extendZodWithOpenApi(z);

export const uuidSchema = z.string().uuid();
export const isoDateTimeSchema = z.string().datetime({ offset: true });
export const optionLetterSchema = z.enum(OPTIONS);
export const roleSchema = z.enum(ROLES);
export const actorRoleSchema = z.enum(ACTOR_ROLES);

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(25),
});

export function paginatedResponseSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    data: z.array(itemSchema),
    page: z.number().int().min(1),
    page_size: z.number().int().min(1).max(100),
    total: z.number().int().min(0),
  });
}

export const subjectRefSchema = z.object({
  id: uuidSchema,
  name: z.string(),
  code: z.string().optional(),
  is_compulsory: z.boolean().optional(),
});

export const topicRefSchema = z.object({
  id: uuidSchema,
  subject_id: uuidSchema,
  name: z.string(),
  created_via: z.enum(["manual", "upload"]).optional(),
});

export const messageResponseSchema = z.object({
  message: z.string(),
});
