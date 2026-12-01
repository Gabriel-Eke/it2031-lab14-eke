
import { rateLimit } from "express-rate-limit";

// Maximum 5 failed login attempts per IP
// during a 15-minute window.
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: "Too many login attempts. Please try again in 15 minutes."
});
