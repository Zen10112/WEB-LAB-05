# Lab 5 EX1

This independent project will combine Exercise 1.1 vertical reels, Exercise 1.2 Express 5/Mongoose 8 atomic endorsements, and Sprint 2 integration.

## Current scope

Only scaffold and planning are implemented. The frontend displays a static placeholder. The backend initializes Express JSON parsing, connects to local MongoDB, and starts a loopback HTTP listener. Business routes, schemas, seed data, media lifecycle, counters, and frontend/backend integration are planned in TASK_DECOMPOSITION.md.

EX1 was empty before initialization. No legacy frontend/backend code was available to inspect for the slide's historical bugs.

## Setup

Use Node.js 22.12+ and npm. Initial setup uses Node.js 26.8.2 and npm 11.19.1. From this EX1 folder, install the frontend and backend dependencies together.

```sh
npm ci
```

Start MongoDB Community Server locally before starting the backend. Its URI is mongodb://127.0.0.1:27017/lab05_ex1. Copy backend/.env.example to backend/.env if local overrides are needed. The same local URI is the startup default. PORT defaults to 3001. Node loads the optional .env file through its built-in environment-file support.

Open two terminals in EX1 and run one command in each.

```sh
npm run dev:frontend
```

```sh
npm run dev:backend
```

The frontend terminal prints its Vite URL. The backend listens on http://127.0.0.1:3001 after MongoDB connects. The scaffold has no API routes, so requests currently receive Express's default 404 response. Startup reports an error if MongoDB is unavailable.

## Checks

```sh
npm run build
npm run check:backend
```

The first command builds the frontend. The second checks backend JavaScript syntax. Feature test tooling will be selected when the relevant task is assigned. These checks alone establish no autoplay, 60fps, database-counter, concurrency, or accessibility result.

## Structure

```text
EX1/
  package.json
  package-lock.json
  frontend/
    package.json
    vite.config.js
    index.html
    src/
      main.jsx
      App.jsx
      styles.css
  backend/
    package.json
    .env.example
    src/
      app.js
      server.js
  TASK_DECOMPOSITION.md
  README.md
  AI_FAILURE_AUDIT.md
```

EX1 owns its workspace lockfile and dependencies. React and React DOM are frontend runtime dependencies. Vite and its React plugin are build dependencies. Express 5 and Mongoose 8 are backend runtime dependencies.

## Development

Follow Contract → Fail Test → Implement → Refactor for each assigned feature. Keep real AI failure evidence in AI_FAILURE_AUDIT.md as it occurs. Use demonstration media and records clearly labeled as examples. Record real browser and database results when the corresponding tasks are performed.

After each task, propose one atomic Conventional Commit. Commit and push actions require the user's instruction.

## Initialization verification

Agent-run checks on December 4, 2026 produced the following results.

- The initial scaffold contract check failed as expected because package.json did not exist.
- npm install succeeded with 0 reported vulnerabilities.
- npm ls --depth=0 confirmed React/React DOM 19.3.1, Vite 8.4.1, React plugin 6.3.1, Express 5.3.0, and Mongoose 8.24.12.
- npm run build passed for the JSX frontend.
- npm run check:backend passed for both backend source files.
- A temporary HTTP listener using the actual Express app returned the expected 404 and was closed after the check.
- Mongoose connected to mongodb://127.0.0.1:27017/lab05_ex1 and a database ping succeeded. The connection was then closed. No records were written.

Browser rendering, live video behavior, feature endpoints, database writes/atomicity, concurrency, and student manual verification remain Not Verified. These belong to later tasks.
