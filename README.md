# IT 2031 – Lab 14

## Configuration, Secrets, and Deployment

**Student:** Gabriel Eke  
**Course:** IT 2031  
**Institution:** Cuyahoga Community College  
**Lab:** 14  
**Version:** 1.0.0

---

## 1. Project Overview

This project is a full-stack movie management application
developed using Node.js, Express, SQLite, and Pug.

The application allows users to browse, create, update,
and delete movie records. It includes session-based
authentication, JWT authentication, a REST API, real-time
communication through Socket.IO, and security middleware.

Lab 14 focuses on environment configuration, secret
management, automated testing, and deployment readiness.

## 2. Technology Stack

- Node.js
- Express.js
- SQLite
- Better SQLite3
- Pug
- Passport.js
- JSON Web Tokens (JWT)
- Socket.IO
- Helmet
- Express Rate Limit
- Express Session
- dotenv
- Nodemon
- Node.js Test Runner

## 3. Prerequisites

The following software is required:

- Node.js 22.x
- npm 10.x or compatible
- Git
- A terminal or command-line interface
- OpenSSL for generating secrets

The application was developed and tested using:

- macOS
- Node.js v22.18.0
- npm v10.9.3

The npm scripts currently use POSIX environment variable
syntax. Windows users should use Git Bash or WSL.

## 4. Installation

Clone the private GitHub repository:

```bash
git clone https://github.com/Gabriel-Eke/it2031-lab14-eke.git
```

Navigate into the project directory:

```bash
cd it2031-lab14-eke
```

Install the required dependencies:

```bash
npm ci
```

Access to the private repository must be granted before
another user can clone it.

## 5. Environment Configuration

Create a local environment file from the provided template:

```bash
cp .env.example .env
```

The application uses a centralized configuration module
located at:

```text
config/env.js
```

### Environment Variables

| Variable       | Development Default       | Description                   |
| -------------- | ------------------------- | ----------------------------- |
| PORT           | 3000                      | HTTP server listening port    |
| NODE_ENV       | development               | Application environment       |
| SESSION_SECRET | Development-only fallback | Signs session cookies         |
| JWT_SECRET     | Development-only fallback | Signs and verifies JWT tokens |
| DATABASE_PATH  | ./db/movies.db            | SQLite database location      |

Production requires explicitly configured secrets.

Both SESSION_SECRET and JWT_SECRET must contain at least
32 characters. Separate randomly generated values should
be used for each secret.

Generate two independent secrets:

```bash
openssl rand -hex 32
openssl rand -hex 32
```

Place the generated values in the local .env file:

```dotenv
PORT=3000
NODE_ENV=development
SESSION_SECRET=replace_with_generated_session_secret
JWT_SECRET=replace_with_generated_jwt_secret
DATABASE_PATH=./db/movies.db
```

Restrict access to the environment file:

```bash
chmod 600 .env
```

Never commit the real .env file to version control.

The .env.example file documents the required configuration
without exposing actual credentials.

## 6. Database Initialization

The application uses SQLite for persistent data storage.

Database files are excluded from version control because
they are generated locally.

Initialize and seed the database:

```bash
npm run seed
```

The seed script:

- Creates the movies table if it does not exist.
- Creates the users table if it does not exist.
- Replaces existing movie records with eight sample movies.
- Creates a demonstration user if one does not exist.
- Hashes the demonstration user's password using scrypt.
- Closes the database connection after completion.

### Demonstration Account

For local classroom testing only:

- Username: demo
- Password: DemoPassword123!

The demonstration account must not be used in a public
production deployment.

### Database Warning

Running the seed command replaces existing movie records.

Demo seeding is disabled when NODE_ENV is production.

For a fresh local classroom installation, run the seed
command before starting the application in production mode.

A real production deployment requires separate database
initialization and secure user provisioning without
demonstration credentials.

## 7. Development Mode

Start the development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000/movies
```

Development mode uses Nodemon to automatically restart
the application when monitored source files change.

The nodemon.json configuration uses polling-based file
watching to address file-watching instability observed
during development on macOS.

## 8. Production Mode

Stop the development server before starting production
mode on the same port.

Start the application:

```bash
npm start
```

The production command runs:

```bash
NODE_ENV=production node app.js
```

Unlike development mode, production mode does not use
Nodemon.

To override the configured port:

```bash
PORT=3001 npm start
```

The application will then be available at:

```text
http://localhost:3001/movies
```

Production session cookies require HTTPS.

## 9. Available npm Scripts

| Command      | Purpose                                        |
| ------------ | ---------------------------------------------- |
| npm start    | Starts the application in production mode      |
| npm run dev  | Starts the development server with Nodemon     |
| npm run seed | Initializes and seeds the development database |
| npm test     | Executes automated configuration tests         |
| npm audit    | Checks dependencies for known vulnerabilities  |

## 10. Automated Testing

Run the automated test suite:

```bash
npm test
```

The configuration test suite verifies:

1. Application port validity.
2. Test environment configuration.
3. Session secret minimum length.
4. JWT secret minimum length.
5. Separation of session and JWT secrets.
6. Absolute database path resolution.
7. Production mode is disabled during testing.
8. Configuration object immutability.

### Test Results

Local verification:

- Total tests: 8
- Passed: 8
- Failed: 0

These tests validate configuration behavior. They do not
constitute a complete application integration test suite.

## 11. REST API

The application exposes a versioned REST API.

Base URL:

```text
http://localhost:3000/api/v1
```

| Method | Endpoint    | Authentication |
| ------ | ----------- | -------------- |
| GET    | /movies     | Public         |
| GET    | /movies/:id | Public         |
| POST   | /login      | Public         |
| POST   | /movies     | JWT required   |
| PUT    | /movies/:id | JWT required   |
| DELETE | /movies/:id | JWT required   |

Protected endpoints require a valid Bearer token.

```text
Authorization: Bearer <token>
```

## 12. Real-Time Communication

Socket.IO provides real-time communication between
connected clients and the server.

Supported application events include:

- movie:added
- movie:removed
- presence:update

The application uses a shared HTTP server for Express
and Socket.IO.

## 13. Application Verification

Verify the web application:

```bash
curl -I http://localhost:3000/movies
```

Verify the REST API:

```bash
curl -i http://localhost:3000/api/v1/movies
```

Verify the Socket.IO polling handshake:

```bash
curl -i 'http://localhost:3000/socket.io/?EIO=4&transport=polling'
```

### Local Verification Results

Date: December 1, 2026

| Component                     | Result                        |
| ----------------------------- | ----------------------------- |
| Web application               | HTTP 200 OK                   |
| REST API                      | HTTP 200 OK                   |
| Database                      | Eight movie records returned  |
| Socket.IO polling handshake   | HTTP 200 OK                   |
| WebSocket upgrade capability  | Advertised                    |
| Automated configuration tests | 8 of 8 passed                 |
| Dependency audit              | Zero vulnerabilities reported |

The Socket.IO handshake test confirms that the polling
endpoint responds and advertises WebSocket upgrades.
It does not independently verify a completed WebSocket
connection.

## 14. Security

The application includes the following security measures:

- Environment-based secret management.
- Helmet HTTP security headers.
- Content Security Policy.
- Session-based authentication.
- JWT-based API authentication.
- Password hashing using scrypt.
- Login rate limiting.
- Parameterized SQL statements.
- Input validation.
- Production error handling.
- Git exclusions for secrets and database files.

Run a dependency security audit:

```bash
npm audit
```

Check production dependencies separately:

```bash
npm audit --omit=dev
```

Both audits reported zero known vulnerabilities during
local verification.

## 15. Deployment and Process Management

The project includes a Procfile:

```text
web: npm start
```

A compatible hosting platform can use this command
to launch the application and supervise its process.

### Deployment Procedure

1. Clone or connect the GitHub repository.
2. Install the application dependencies.
3. Configure the required environment variables.
4. Configure persistent SQLite database storage.
5. Initialize the production database securely.
6. Start the application using npm start.
7. Configure HTTPS.
8. Verify application and API endpoints.
9. Monitor application logs and availability.

For production-only dependency installation:

```bash
npm ci --omit=dev
```

A hosting platform should supply PORT when required.

SESSION_SECRET and JWT_SECRET must be configured through
the hosting platform's environment variable settings.

SQLite requires persistent storage to prevent data loss
during application restarts or redeployments.

### Alternative Process Management

On a self-managed server, a process manager such as PM2
can supervise the application.

For example, with production environment variables
already configured:

```bash
pm2 start npm --name it2031-lab14 -- start
pm2 save
```

PM2 startup configuration can also be established to
restart the application after a system reboot.

## 16. Known Limitations

- Express Session currently uses MemoryStore.
- MemoryStore is unsuitable for scalable production use.
- A persistent session store such as Redis is recommended
  for a real production deployment.
- Production session cookies require HTTPS.
- Reverse-proxy deployments may require an appropriate
  Express trust proxy configuration.
- SQLite requires persistent storage.
- Demo seeding replaces existing movie records.
- Production database provisioning must be handled
  separately from demonstration seeding.
- The npm scripts currently assume a POSIX-compatible shell.

## 17. Troubleshooting

### Port Already in Use

If the following error occurs:

```text
EADDRINUSE: address already in use :::3000
```

Stop the existing development or production server.

On macOS or Linux, identify the listening process:

```bash
lsof -nP -iTCP:3000 -sTCP:LISTEN
```

Alternatively, start the application on another port:

```bash
PORT=3001 npm start
```

### Missing Database Tables

For a fresh local installation, run:

```bash
npm run seed
```

### Invalid Environment Secrets

Verify that SESSION_SECRET and JWT_SECRET contain at
least 32 characters and are configured correctly.

### Nodemon Restart Issues

The project uses legacy polling-based file watching
through nodemon.json to reduce restart instability
observed on macOS.

### Developer Clean-Install Deployment Test

**Tester:** Gabriel Eke  
**Date:** December 2, 2026  
**Operating System:** macOS  
**Repository:** https://github.com/Gabriel-Eke/it2031-lab14-eke  
**Deployment Port:** 3002

The application was cloned from GitHub into a separate deployment test directory to verify that the project could be installed, configured, and executed independently of the original development directory.

| Verification                         | Result                     |
| ------------------------------------ | -------------------------- |
| GitHub repository cloning            | Passed                     |
| Dependency installation using npm ci | Passed                     |
| Environment configuration            | Passed                     |
| Independent secret generation        | Passed                     |
| Database seeding                     | Passed — 8 movies          |
| Automated tests                      | Passed — 8 of 8            |
| Development server startup           | Passed                     |
| Production server startup            | Passed                     |
| Web application endpoint             | HTTP 200                   |
| REST API endpoint                    | HTTP 200                   |
| Socket.IO polling endpoint           | HTTP 200                   |
| Dependency security audit            | 0 reported vulnerabilities |

**Issues encountered and resolutions:**

- The cloned repository was initially located inside the original project directory, causing duplicate automated test discovery. Moving it into a separate directory resolved the issue.
- An initial port mismatch was resolved by configuring the deployment environment to use port 3002.
- Express displayed a MemoryStore warning in production mode. This remains a documented limitation of the classroom application.

**Overall result:** Successful.

The application was successfully installed from GitHub, configured with separate environment credentials, seeded, tested, and started in both development and production modes.

This developer verification does not replace the required independent classmate deployment test.

## 18. Deployment Test

### Developer Verification

**Developer:** Gabriel Eke  
**Date:** December 1, 2026  
**Environment:** macOS, Node.js 22.18.0

The application was tested locally using automated
configuration tests, dependency security audits, HTTP
requests, REST API requests, and a Socket.IO handshake.

### Independent Classmate Deployment Test

**Tester:** Pending  
**Date:** Pending  
**Operating System:** Pending  
**Installation Result:** Pending  
**Database Initialization Result:** Pending  
**Application Startup Result:** Pending  
**Automated Test Result:** Pending  
**Clarifications Required:** Pending  
**Tester Feedback:** Pending  
**Developer Follow-up:** Pending

This section will be updated after a classmate independently
follows the deployment instructions on their own machine.

### Final Production Regression Test

**Developer:** Gabriel Eke  
**Date:** December 1, 2026  
**Operating System:** macOS  
**Node.js Version:** v22.18.0  
**Environment:** Production  
**Port:** 3001

The application was successfully restarted in production mode following dependency security updates.

| Test                          | Result             |
| ----------------------------- | ------------------ |
| Production server startup     | Passed             |
| Environment port override     | Passed             |
| Web application               | HTTP 200           |
| REST API                      | HTTP 200           |
| Socket.IO polling handshake   | HTTP 200           |
| Automated configuration tests | 8 passed, 0 failed |
| Full dependency audit         | 0 vulnerabilities  |
| Production dependency audit   | 0 vulnerabilities  |

The Socket.IO adapter was updated from version 2.5.8 to 2.5.9, and the affected ws dependency was updated to version 8.23.1.

The application passed all tested production endpoints following the security update.

**Known limitation:** Express MemoryStore remains in use for educational purposes. A production-grade persistent session store would be required before commercial deployment.

## 19. Incomplete Items

- Independent classmate deployment test.
- Final confirmation of production-mode endpoint testing.
- Public hosting deployment has not been performed.
- Production-grade persistent session storage is not
  implemented.
- Separate production database provisioning is not
  implemented.

## 20. Author

Gabriel Eke

Programming and Development  
Cuyahoga Community College

IT 2031 – Lab 14
