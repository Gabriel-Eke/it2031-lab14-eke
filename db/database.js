
// IT 2031 - Lab 14
// File: db/database.js

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import config from "../config/env.js";

// ==========================================
// RESOLVE DATABASE DIRECTORY
// ==========================================

const databasePath = config.DATABASE_PATH;

// Ensure the database directory exists
fs.mkdirSync(path.dirname(databasePath), {
  recursive: true
});

// ==========================================
// SQLITE DATABASE CONNECTION
// ==========================================

const db = new Database(databasePath);

// Enable foreign key support
db.pragma("foreign_keys = ON");

// ==========================================
// EXPORT DATABASE CONNECTION
// ==========================================

export default db;
