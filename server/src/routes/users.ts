import { Router } from "express";
import { requireAuth } from "../auth/middleware.js";
import type { Auth } from "../auth/auth.js";
import { User } from "../models/index.js";
import { HttpError } from "../middlewares/errors.js";

export function createUserRouter(auth: Auth) {
  const router = Router();
  router.get("/me", requireAuth(auth), async (_request, response) => {
    const session = response.locals.authSession as Auth["$Infer"]["Session"];
    const profile = await User.findOne({ authUserId: session.user.id, deletedAt: null })
      .select("-authUserId -deletedAt -__v")
      .lean()
      .exec();
    if (!profile) throw new HttpError(404, "User profile not found", "PROFILE_NOT_FOUND");
    response.json({ data: profile });
  });
  return router;
}
