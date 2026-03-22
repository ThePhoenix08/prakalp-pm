import { CONSTANTS } from "../config/constants.ts";
import { logger } from "../config/logger.ts";
import { prisma } from "../config/database.ts";

export async function cleanup(): Promise<void> {
  await prisma.$disconnect();
  logger.info("Database disconnected: success");
}

export async function lifecycle(): Promise<void> {
  try {
    // load env
    logger.success(`Environment loaded: ${CONSTANTS.NODE_ENV}`);

    // connect DB
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`
    logger.success("Database connected: success");
    
    // other startup tasks
  } catch (error) {
    logger.error("bootstrap startup failed.", error);
    process.exit(1);
  }
}