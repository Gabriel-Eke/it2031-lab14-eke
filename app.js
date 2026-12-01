import helmet from "helmet";

/**
 * IT 2031 - Lab 14
 * Movie Application - Configuration and Deployment
 *
 * File: app.js
 */

import config from "./config/env.js";

import express from "express";
import morgan from "morgan";
import session from "express-session";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { Server } from "socket.io";

import passport from "./config/passport.js";
import authRouter from "./routes/auth.js";
import moviesRouter from "./routes/movies.js";
import apiRouter from "./routes/api.js";

// ==========================================
// RESOLVE PROJECT DIRECTORY
// ==========================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==========================================
// INITIALIZE EXPRESS APPLICATION
// ==========================================

const app = express();

const PORT = config.PORT;


// ==========================================
// CREATE SHARED HTTP SERVER
// ==========================================

const httpServer = createServer(app);

// ==========================================
// INITIALIZE SOCKET.IO
// ==========================================

const io = new Server(httpServer, {
  serveClient: true
});

// Allow Express routes to broadcast events.
app.set("io", io);

// ==========================================
// SOCKET.IO CONNECTION HANDLERS
// ==========================================

io.on("connection", (socket) => {
  console.log(
    `Socket connected: ${socket.id}`
  );

  // ========================================
  // BROADCAST CURRENT PRESENCE
  // ========================================

  io.emit("presence:update", {
    count: io.of("/").sockets.size
  });

  // ========================================
  // HANDLE CLIENT DISCONNECTION
  // ========================================

  socket.on("disconnect", (reason) => {
    console.log(
      `Socket disconnected: ${socket.id} (${reason})`
    );

    // During the disconnect event, the socket
    // is still included in the namespace count.
    // Exclude it when broadcasting presence.
    io.emit("presence:update", {
      count: Math.max(
        0,
        io.of("/").sockets.size - 1
      )
    });
  });
});

// ==========================================
// VIEW ENGINE CONFIGURATION
// ==========================================

app.set("view engine", "pug");

app.set(
  "views",
  path.join(__dirname, "views")
);

// ==========================================
// APPLICATION MIDDLEWARE
// ==========================================


// ==========================================
// SECURITY HEADERS
// ==========================================

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: null
      }
    }
  })
);

// HTTP request logging
app.use(
  morgan(config.isProduction ? "combined" : "dev")
);

// Parse HTML form submissions
app.use(
  express.urlencoded({
    extended: true
  })
);

// Parse JSON request bodies
app.use(express.json());

// Serve static files
app.use(
  express.static(
    path.join(__dirname, "public")
  )
);

// ==========================================
// EXPRESS SESSION CONFIGURATION
// ==========================================

app.use(
  session({
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: config.isProduction,
      maxAge: 1000 * 60 * 60 * 2
    }
  })
);

// ==========================================
// PASSPORT AUTHENTICATION
// ==========================================

app.use(passport.initialize());
app.use(passport.session());

// ==========================================
// SHARE AUTHENTICATION WITH PUG
// ==========================================

app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;

  res.locals.isAuthenticated =
    req.isAuthenticated();

  next();
});

// ==========================================
// APPLICATION ROUTES
// ==========================================

// Homepage
app.get("/", (req, res) => {
  return res.redirect("/movies");
});

// Login and logout routes
app.use("/", authRouter);

// HTML movie management routes
app.use("/movies", moviesRouter);

// JWT REST API routes
app.use("/api/v1", apiRouter);

// ==========================================
// 404 ERROR HANDLER
// ==========================================

app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({
      error: "API endpoint not found."
    });
  }

  return res.status(404).render(
    "movies/not-found",
    {
      pageTitle: "Page Not Found"
    }
  );
});

// APPLICATION ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
  const isProduction = config.isProduction;
  const isApi = req.path.startsWith("/api/");

  const isBadRequest =
    error instanceof SyntaxError &&
    error.status === 400 &&
    "body" in error;

  const status = isBadRequest ? 400 : 500;

  if (!isBadRequest) {
    console.error(error);
  }

  const message = isBadRequest
    ? "Invalid JSON request body."
    : isProduction
      ? "An unexpected server error occurred."
      : error.message;

  if (isApi) {
    return res.status(status).json({
      error: message,
      ...(!isProduction && !isBadRequest
        ? { stack: error.stack }
        : {})
    });
  }

  return res.status(status).type("text/plain").send(
    !isProduction && !isBadRequest
      ? `${message}\n${error.stack}`
      : message
  );
});

// ==========================================

// START EXPRESS + SOCKET.IO SERVER
// ==========================================

httpServer.listen(PORT, () => {
  console.log(
    `Server running at http://localhost:${PORT}`
  );

  console.log(
    "Socket.IO real-time server initialized."
  );
});
