
// ==========================================
// IT 2031 - Lab 14
// Author: Gabriel Eke
// File: tests/config.test.js
// ==========================================

import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import config from "../config/env.js";

// ==========================================
// CONFIGURATION TESTS
// ==========================================

test("Application port is valid", () => {
  assert.ok(Number.isInteger(config.PORT));
  assert.ok(config.PORT >= 1);
  assert.ok(config.PORT <= 65535);
});

test("Application runs in test environment", () => {
  assert.equal(config.NODE_ENV, "test");
});

test("Session secret meets minimum length", () => {
  assert.ok(config.SESSION_SECRET.length >= 32);
});

test("JWT secret meets minimum length", () => {
  assert.ok(config.JWT_SECRET.length >= 32);
});

test("Session and JWT secrets are different", () => {
  assert.notEqual(
    config.SESSION_SECRET,
    config.JWT_SECRET
  );
});

test("Database path is absolute", () => {
  assert.ok(path.isAbsolute(config.DATABASE_PATH));
});

test("Production mode is disabled during testing", () => {
  assert.equal(config.isProduction, false);
});

test("Application configuration is immutable", () => {
  assert.ok(Object.isFrozen(config));
});
