import { configDotenv } from "dotenv"
import "dotenv/config"

type EnvSchema = {
  PORT: number
  NODE_ENV: "development" | "production" | "test"
  DATABASE_URL: string
  JWT_SECRET: string
  TOKEN_EXPIRY: string
}

function getEnv(name: string): string {
  const value = process.env[name]

  if (!value) {
    throw new Error(`❌ Missing required environment variable: ${name}`)
  }

  return value
}

export function loadEnv(): EnvSchema {
  configDotenv();

  const env: EnvSchema = {
    PORT: Number(process.env["PORT"] ?? 3000),

    NODE_ENV: (process.env["NODE_ENV"] ?? "development") as EnvSchema["NODE_ENV"],

    DATABASE_URL: getEnv("DATABASE_URL"),

    JWT_SECRET: getEnv("JWT_SECRET"),

    TOKEN_EXPIRY: "1d",
  }

  return env
};

export const CONSTANTS: EnvSchema = loadEnv();