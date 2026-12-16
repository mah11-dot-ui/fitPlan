import { fromNodeHeaders } from "better-auth/node";
import type { RequestHandler } from "express";
import type { AppRole, Auth, AuthSession } from "./auth.js";
import { HttpError } from "../middlewares/errors.js";

export function requireAuth(auth: Auth): RequestHandler {
  return async (request, response, next) => {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(request.headers) });
    if (!session) {
      next(new HttpError(401, "Sign in is required", "UNAUTHENTICATED"));
      return;
    }
    response.locals.authSession = session;
    next();
  };
}

export function requireRole(...allowedRoles: AppRole[]): RequestHandler {
  return (_request, response, next) => {
    const session = response.locals.authSession as AuthSession | undefined;
    if (!session) {
      next(new HttpError(401, "Sign in is required", "UNAUTHENTICATED"));
      return;
    }
    if (!allowedRoles.includes(session.user.role as AppRole)) {
      next(new HttpError(403, "You do not have permission to perform this action", "FORBIDDEN"));
      return;
    }
    next();
  };
}
