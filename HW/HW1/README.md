# HW1 — #JusticeForHimassTanVuu Telemetry Reels Platform

Independent full-stack project for UIT S3T Lab 5 Homework 1.

## Stack
- **Frontend**: React 19 + Vite (`HW/HW1/frontend`)
- **Backend**: Express 5 + Mongoose 8 (`HW/HW1/backend`)
- **Database**: Local MongoDB (`mongodb://127.0.0.1:27017/lab05_hw1`)

## Setup
```bash
cd HW/HW1
npm install
```

Copy `backend/.env.example` to `backend/.env` if needed.

## Scripts
- `npm run dev:backend` — start Express 5 backend (port 3001)
- `npm run dev:frontend` — start Vite dev server
- `npm run build` — build frontend
- `npm run check:backend` — syntax-check backend files
- `npm test` — run frontend tests
- `npm run test:backend` — run backend tests
