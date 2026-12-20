import app from "@/app";
import { dbDisconnect } from "@/configs/db";
import logger from "@/configs/logger";
import redisClient from "@/configs/redis";
import { createServer } from "node:http";

// create server
const server = createServer(app);

const SHUTDOWN_TIMEOUT_MS = 20000;

let shuttingDown = false;
/**
 * Closes the server and disconnects from the database and redis.
 *
 * This function is usually called when an unhandledRejection or uncaughtException
 * is detected. It's also called when the process is about to exit.
 */
export const closeServer = (exitCode: number) => {
  if (shuttingDown) return;

  shuttingDown = true;

  const forceExitTimer = setTimeout(() => {
    logger.fatal({ exitCode, timeout: SHUTDOWN_TIMEOUT_MS }, "forced shutdown timeout reached");
    process.exit(exitCode);
  }, SHUTDOWN_TIMEOUT_MS);

  const close = async () => {
    try {
      await Promise.all([redisClient.quit(), dbDisconnect()]);
      process.exit(exitCode);
    } catch (error) {
      logger.fatal({ errorMsg: (error as Error).message, exitCode }, "Server closing error");
      process.exit(exitCode);
    } finally {
      clearTimeout(forceExitTimer);
    }
  };

  if (server.listening) {
    server.close((closeError) => {
      if (closeError) {
        logger.error({ err: closeError, exitCode }, "HTTP server close failed");
      }
      void close();
    });
  } else {
    void close();
  }
};

export default server;
