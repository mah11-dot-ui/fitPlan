import "dotenv/config";
import { createServer } from "node:http";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

async function start() {
  await connectDatabase();
  const server = createServer(createApp());
  server.listen(env.PORT, () => console.info(`FitLife API listening on port ${env.PORT}`));
  const shutdown = (signal: string) => {
    console.info(`${signal} received; closing server`);
    server.close(() => { void mongoose.disconnect().finally(() => process.exit(0)); });
  };
  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch(error => {
  console.error("FitLife API startup failed", error);
  process.exitCode = 1;
});
