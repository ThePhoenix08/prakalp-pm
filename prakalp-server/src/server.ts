import { cleanup, lifecycle } from "./app/lifecycle.ts";
import app from "./app.ts";
import { logger } from "./config/logger.ts";
import { CONSTANTS } from "./config/constants.ts";
import "./express.d.ts";

import type { Server } from "node:http";

const PORT: Number = CONSTANTS.PORT || 3000;

async function shutdown(server: Server) {
  logger.info("SIGTERM received. Shutting down.");

  try {
    await cleanup();
    server.close(() => {
      logger.info("HTTP server closed.");
      process.exit(0);
    })
  } catch (error) {
    logger.error("Error during shutdown: ", error);
    process.exit(1);
  }
}

async function startup() {
  await lifecycle();
  const server = app.listen(PORT, () => console.log(`Running server on localhost:${PORT}`));
  process.on("SIGINT", () => shutdown(server))
  process.on("SIGTERM", () => shutdown(server))
}

startup();

process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err);
});
process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err);
});