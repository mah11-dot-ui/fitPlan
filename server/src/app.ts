import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";
import { createAuth } from "./auth/auth.js";
import { env } from "./config/env.js";
import { catalogRouter } from "./routes/catalog.js";
import { createAdminRouter } from "./routes/admin.js";
import { createUserRouter } from "./routes/users.js";
import { errorHandler, notFoundHandler } from "./middlewares/errors.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true, methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"] }));
  app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-8", legacyHeaders: false }));
  const auth = createAuth();
  app.all("/api/auth/*splat", toNodeHandler(auth));
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb", strict: true }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));

  app.get("/api/v1/health", (_request, response) => {
    const connected = mongoose.connection.readyState === 1;
    response.status(connected ? 200 : 503).json({ status: connected ? "ok" : "unavailable", service: "fitlife-api", database: connected ? "connected" : "disconnected" });
  });
  app.use("/api/v1", catalogRouter);
  app.use("/api/v1/users", createUserRouter(auth));
  app.use("/api/v1/admin", createAdminRouter(auth));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
