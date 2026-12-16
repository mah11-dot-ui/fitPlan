import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(public readonly statusCode: number, message: string, public readonly code = "REQUEST_ERROR") {
    super(message);
    this.name = "HttpError";
  }
}

export function notFoundHandler(request: Request, _response: Response, next: NextFunction) {
  next(new HttpError(404, `Route not found: ${request.method} ${request.path}`, "NOT_FOUND"));
}

export function errorHandler(error: unknown, _request: Request, response: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    response.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Request validation failed", details: error.issues.map(({ path, message }) => ({ path: path.join("."), message })) } });
    return;
  }
  if (error instanceof HttpError) {
    response.status(error.statusCode).json({ error: { code: error.code, message: error.message } });
    return;
  }
  if (error && typeof error === "object" && "name" in error && error.name === "ValidationError") {
    response.status(400).json({ error: { code: "DATABASE_VALIDATION_ERROR", message: "The submitted data is invalid" } });
    return;
  }
  if (error && typeof error === "object" && "status" in error && typeof error.status === "number" && error.status >= 400 && error.status < 500) {
    response.status(error.status).json({ error: { code: "INVALID_REQUEST", message: "The request could not be processed" } });
    return;
  }
  if (error && typeof error === "object" && "name" in error && error.name === "CastError") {
    response.status(400).json({ error: { code: "INVALID_ID", message: "The requested identifier is invalid" } });
    return;
  }
  if (error && typeof error === "object" && "code" in error && error.code === 11000) {
    response.status(409).json({ error: { code: "DUPLICATE_RESOURCE", message: "A record with those unique fields already exists" } });
    return;
  }
  console.error(error);
  response.status(500).json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } });
}
