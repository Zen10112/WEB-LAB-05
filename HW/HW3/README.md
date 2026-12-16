# HW3 — Multi-Room Real-Time Chat & Production Deploy

Independent full-stack project for UIT S3T Lab 5 Homework 3 (`HW/HW3`).

## Rooms
1. **Community Appeal Hub** (`#JusticeForHimassTanVuu` — evidence verification)
2. **Hen Ho Nhung Khong Yeu** (Khiem & Huong Giang tactical room)

## Setup
```bash
cd HW/HW3
npm install
```
Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env` and fill in your local/service values. `.env` files are gitignored.

## Scripts
- `npm run dev:backend` — start Express 5 backend
- `npm run dev:frontend` — start Vite dev server
- `npm run check:backend` — syntax-check backend files
- `npm test` — run frontend Vitest suite
- `npm run test:backend` — run backend tests
- `npm run build` — build frontend bundle
