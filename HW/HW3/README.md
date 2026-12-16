# HW3 — Multi-Room Real-Time Chat & Production Deploy

Independent full-stack project for UIT S3T Lab 5 Homework 3 (`HW/HW3`).

## Deployed URLs (Fill After Production Deploy)
- **Frontend (Vercel)**: `TBD — paste deployed Vercel URL here`
- **Backend (Render)**: `TBD — paste deployed Render URL here`
- **Lighthouse Accessibility Score**: `TBD — run in Chrome DevTools after deploy (target >= 95)`

## Rooms
1. **Community Appeal Hub** (`community-appeal-hub` — `#JusticeForHimassTanVuu`, evidence verification)
2. **Hen Ho Nhung Khong Yeu** (`hen-ho-nhung-khong-yeu` — Khiem & Huong Giang tactical room)

## Local Setup & Run
1. Install dependencies:
   ```bash
   cd HW/HW3
   npm install
   ```
2. Copy environment templates (never commit `.env` files — ignored by `.gitignore`):
   - `backend/.env.example` → `backend/.env`
   - `frontend/.env.example` → `frontend/.env`
3. Start backend & frontend in two terminals from `HW/HW3`:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

## Required Environment Variables

### Backend (`HW/HW3/backend/.env`)
- `PORT` (default `3001`; Render sets automatically)
- `MONGODB_URI` (local `mongodb://127.0.0.1:27017/lab05_hw3` or MongoDB Atlas SRV URI)
- `MONGODB_DB_NAME` (default `lab05_hw3`)
- `CORS_ORIGIN` (comma-separated allowed origins, e.g. `http://localhost:5173,https://your-app.vercel.app`)
- `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`

### Frontend (`HW/HW3/frontend/.env`)
- `VITE_API_BASE_URL` (leave empty locally to use Vite proxy; set to Render backend URL in production, e.g. `https://your-api.onrender.com`)
- `VITE_PUSHER_KEY`, `VITE_PUSHER_CLUSTER`
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`

## Production Deployment Steps
1. **MongoDB Atlas (Replica Set for Change Streams)**:
   - Create an Atlas cluster, allow backend IP / network access, and copy the SRV connection string into `MONGODB_URI`.
2. **Backend on Render (Web Service)**:
   - Root Directory: `HW/HW3`
   - Build Command: `npm install`
   - Start Command: `npm run start:backend`
   - Add all Backend environment variables above (set `CORS_ORIGIN` to your Vercel URL).
   - Verify health check at `GET https://<render-url>/api/health`.
3. **Frontend on Vercel**:
   - Root Directory: `HW/HW3/frontend`
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Add all Frontend `VITE_*` environment variables (set `VITE_API_BASE_URL` to your Render backend URL).
   - Add your Vercel domain to Firebase Console → Authentication → Authorized domains.

## Scripts
- `npm run dev:backend` / `npm run start:backend` — dev or production Express 5 backend
- `npm run dev:frontend` / `npm run build` / `npm run preview:frontend` — Vite frontend
- `npm run check:backend` — backend syntax check
- `npm run test:backend` — backend Node tests
- `npm test` — frontend Vitest suite
