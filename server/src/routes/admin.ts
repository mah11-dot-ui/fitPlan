import { Router } from "express";
import { z } from "zod";
import type { Auth } from "../auth/auth.js";
import { requireAuth, requireRole } from "../auth/middleware.js";
import { User } from "../models/index.js";

const querySchema = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20) });

export function createAdminRouter(auth: Auth) {
  const router = Router();
  router.get("/users", requireAuth(auth), requireRole("admin"), async (request, response) => {
    const { page, limit } = querySchema.parse(request.query);
    const filter = { deletedAt: null };
    const skip = (page - 1) * limit;
    const [items, totalItems] = await Promise.all([
      User.find(filter).select("-authUserId -deletedAt -__v").sort({ createdAt: -1 }).skip(skip).limit(limit).lean().exec(),
      User.countDocuments(filter).exec(),
    ]);
    response.json({ data: { items, pagination: { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) } } });
  });
  return router;
}
