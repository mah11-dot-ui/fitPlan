import { z } from "zod";

export const catalogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  sortBy: z.string().trim().max(40).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const idParamSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB id") });
export const slugParamSchema = z.object({ slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) });
export type CatalogQuery = z.infer<typeof catalogQuerySchema>;
