
// IT 2031 - Lab 14
// File: config/env.js
// Centralized application configuration

import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ==========================================
// PROJECT DIRECTORY
// ==========================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

// ==========================================
// APPLICATION ENVIRONMENT
// ==========================================

const NODE_ENV = process.env.NODE_ENV || "development";

const isProduction = NODE_ENV === "production";

// ==========================================
// SECRET VALIDATION
// ==========================================

function getSecret(name, developmentDefault) {
  const value = process.env[name] ||
    (isProduction ? undefined : developmentDefault);

  if (!value || value.length < 32) {
    throw new Error(
      `${name} must contain at least 32 characters.`
    );
  }

  if (isProduction && value === developmentDefault) {
    throw new Error(
      `${name} cannot use the development default in production.`
    );
  }

  return value;
}

// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

const config = Object.freeze({
  NODE_ENV,

  isProduction,

  PORT: Number(process.env.PORT || 3000),

  SESSION_SECRET: getSecret(
    "SESSION_SECRET",
    "development-only-session-secret-not-for-production"
  ),

  JWT_SECRET: getSecret(
    "JWT_SECRET",
    "development-only-jwt-secret-not-for-production"
  ),

  DATABASE_PATH: path.resolve(
    projectRoot,
    process.env.DATABASE_PATH || "db/movies.db"
  )
});

// ==========================================
// VALIDATE PORT
// ==========================================

if (
  !Number.isInteger(config.PORT) ||
  config.PORT < 1 ||
  config.PORT > 65535
) {
  throw new Error("PORT must be between 1 and 65535.");
}

// ==========================================
// EXPORT CONFIGURATION
// ==========================================

export default config;
