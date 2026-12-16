import { z } from "zod";

const environmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:3000"),
  MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/fitlife"),
  BETTER_AUTH_URL: z.string().url().default("http://localhost:4000"),
  BETTER_AUTH_SECRET: z.string().min(32),
  RECAPTCHA_VERSION: z.enum(["disabled", "v2", "v3"]).default("disabled"),
  RECAPTCHA_V2_SECRET_KEY: z.string().optional(),
  RECAPTCHA_V3_SECRET_KEY: z.string().optional(),
  RECAPTCHA_ALLOWED_HOSTNAMES: z.string().default("localhost,127.0.0.1"),
}).superRefine((value, context) => {
  if (value.NODE_ENV === "production" && value.RECAPTCHA_VERSION === "disabled") {
    context.addIssue({ code: "custom", path: ["RECAPTCHA_VERSION"], message: "Enable v2 or v3 in production" });
  }
  if (value.RECAPTCHA_VERSION === "v2" && !value.RECAPTCHA_V2_SECRET_KEY) {
    context.addIssue({ code: "custom", path: ["RECAPTCHA_V2_SECRET_KEY"], message: "Required when RECAPTCHA_VERSION=v2" });
  }
  if (value.RECAPTCHA_VERSION === "v3" && !value.RECAPTCHA_V3_SECRET_KEY) {
    context.addIssue({ code: "custom", path: ["RECAPTCHA_V3_SECRET_KEY"], message: "Required when RECAPTCHA_VERSION=v3" });
  }
});

const parsedEnvironment = environmentSchema.parse(process.env);
export const env = {
  ...parsedEnvironment,
  RECAPTCHA_ALLOWED_HOSTNAMES: parsedEnvironment.RECAPTCHA_ALLOWED_HOSTNAMES.split(",").map((hostname) => hostname.trim()).filter(Boolean),
};
