import mongoose from "mongoose";
import { betterAuth } from "better-auth";
import { captcha } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { env } from "../config/env.js";
import { User } from "../models/index.js";

const roles = ["member", "trainer", "admin"] as const;
const captchaPlugins = env.RECAPTCHA_VERSION === "disabled" ? [] : [captcha({
  provider: "google-recaptcha",
  secretKey: env.RECAPTCHA_VERSION === "v2" ? env.RECAPTCHA_V2_SECRET_KEY! : env.RECAPTCHA_V3_SECRET_KEY!,
  ...(env.RECAPTCHA_VERSION === "v3" ? { minScore: 0.5, expectedAction: "auth" } : {}),
  allowedHostnames: env.RECAPTCHA_ALLOWED_HOSTNAMES,
})];

async function synchronizeProfile(user: { id: string; email: string; name: string; role?: string | null; image?: string | null }) {
  const role = roles.includes(user.role as (typeof roles)[number]) ? user.role as (typeof roles)[number] : "member";
  await User.updateOne(
    { authUserId: user.id },
    { $set: { email: user.email, displayName: user.name, role, ...(user.image ? { avatarUrl: user.image } : {}) } },
    { upsert: true, runValidators: true },
  ).exec();
}

export function createAuth() {
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB must be connected before Better Auth is initialized");

  return betterAuth({
    appName: "FitLife",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.CLIENT_ORIGIN],
    database: mongodbAdapter(db),
    emailAndPassword: { enabled: true, requireEmailVerification: false },
    plugins: captchaPlugins,
    user: {
      additionalFields: {
        role: { type: roles, required: true, defaultValue: "member", input: false },
      },
    },
    databaseHooks: {
      user: {
        create: { after: synchronizeProfile },
        update: { after: synchronizeProfile },
      },
    },
    advanced: { useSecureCookies: env.NODE_ENV === "production" },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type AuthSession = Auth["$Infer"]["Session"];
export type AppRole = (typeof roles)[number];
