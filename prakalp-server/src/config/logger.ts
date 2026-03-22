import chalk from "chalk";
import { AppError } from "../utils/errors/AppError.ts";

function timestamp() {
  return new Date().toISOString();
}

export const logger = {
  info(message: string, meta?: any) {
    console.log(
      chalk.blue(`[INFO]`),
      chalk.gray(timestamp()),
      message,
      meta ?? ""
    )
  },

  warn(message: string, meta?: any) {
    console.warn(
      chalk.yellow(`[WARN]`),
      chalk.gray(timestamp()),
      message,
      meta ?? ""
    );
  },

  error(message: string, error?: any) {
    console.error(
      chalk.red(`[ERROR]`),
      chalk.gray(timestamp()),
      message,
      (error instanceof AppError ? chalk.red(error.errorCode) : "")
    );

    if (error) {
      console.error(chalk.red(error.stack || error));
    }
  },

  success(message: string) {
    console.log(
      chalk.green(`[SUCCESS]`),
      chalk.gray(timestamp()),
      message
    );
  }
}