# HW3 — AI Failure Audit

**Scope**: `HW/HW3` (Multi-Room Real-Time Chat & Production Deploy — React 19 + Vite 8 + Express 5 + Mongoose 8 + Pusher + Firebase v10+ Modular SDK).  
**Total Real AI Failures Recorded**: 2 (excluding intentional TDD Red-stage test failures; no additional failures were fabricated).

---

## Contract Audit Checklist

| Area | Audited Files | Status | Notes |
| --- | --- | --- | --- |
| Split Context & pure `useReducer` (Slide 23) | `frontend/src/context/AppProvider.jsx`, `appReducer.js` | Pass | Decoupled `AppStateContext` & `AppDispatchContext`, `dataset.theme` sync, 2 rooms managed cleanly. |
| WebSocket leak & Pusher cleanup (Slide 26) | `frontend/src/hooks/useRealtimeRoom.js` | Pass | Deps strictly `[roomId, dispatch]` (NO `[messages]`); verified 1 WebSocket across 25 consecutive messages + `unbind_all`, `unsubscribe`, `disconnect`. |
| Scoped MongoDB Change Streams (Slide 27) | `backend/src/changeStream.js`, `pusher.js` | Pass | Watches `insert`/`update` with `fullDocument: 'updateLookup'`, triggers `room-${fullDocument.roomId}`, reconnects on transient errors. |
| Firebase v10+ modular imports (Slide 26) | `frontend/src/lib/firebase.js` | Pass | Strictly `firebase/app` & `firebase/auth` modular imports; zero legacy v8 namespace syntax. |
| Express 5 Bearer 401 guard | `backend/src/middleware/verifyFirebaseToken.js` | Pass | Returns HTTP `401` on missing, empty, or invalid Bearer token. |
| Hardcoded secrets & `.gitignore` | `.gitignore`, `backend/.env.example`, `frontend/.env.example` | Pass | Zero hardcoded secrets; `git ls-files HW/HW3` confirms zero `.env` files tracked. |
| Production CORS policy | `backend/src/app.js` | Pass (fixed HW3-AI-002) | Replaced open origin reflection when `CORS_ORIGIN` is unset with explicit localhost allowlist fallback. |
| `@container` drawer (`600px`) & WCAG 2.2 AA | `frontend/src/styles/Chat.css`, `RoomDrawer.jsx`, `ChatPane.jsx` | Pass (fixed HW3-AI-001) | Added `visibility: hidden; pointer-events: none;` on closed off-canvas drawer; `aria-expanded`, `aria-live="polite"`, `>= 44x44px`, contrast `>= 4.5:1`. Real Lighthouse Accessibility measurement (`>= 95`) pending student manual run. |

---

## HW3-AI-001 — Closed Off-Canvas `@container` Drawer Remained Keyboard-Focusable

### 1. Hallucination Tracking
- **AI Error / Wrong Assumption**: When styling the adaptive drawer under `@container chat-shell (max-width: 600px)` in `frontend/src/styles/Chat.css`, the AI hid the closed drawer using only `transform: translateX(-100%)` without setting `visibility: hidden` or `pointer-events: none`.
- **Detection & Actual Evidence**: Identified during WCAG 2.2 AA audit of `frontend/src/styles/Chat.css` (lines 316–329).
- **Original Broken Snippet**:
  ```css
  @container chat-shell (max-width: 600px) {
    .room-drawer {
      position: fixed;
      top: 0;
      bottom: 0;
      left: 0;
      width: min(82vw, 290px);
      z-index: 30;
      transform: translateX(-100%);
      transition: transform 0.2s ease;
    }

    .room-drawer[data-open='true'] {
      transform: translateX(0);
    }
  }
  ```

### 2. Engineering Analysis
- **Root Cause**: CSS `transform: translateX(-100%)` moves an element visually outside the viewport but keeps all descendant `<button>` elements in the keyboard Tab order and accessibility tree.
- **Contract Violated**: HW3 WCAG 2.2 AA keyboard navigation & adaptive `@container` drawer contract (`600px`).
- **Impact**: On narrow viewports (`<= 600px`), keyboard users tabbing through the page would focus invisible room-selector and theme buttons inside a closed drawer.

### 3. Verified Manual Fix
- **Applied Correction**: Added `visibility: hidden; pointer-events: none;` when closed and `visibility: visible; pointer-events: auto;` when `[data-open='true']` in `frontend/src/styles/Chat.css`:
  ```css
  .room-drawer {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    width: min(82vw, 290px);
    z-index: 30;
    transform: translateX(-100%);
    visibility: hidden;
    pointer-events: none;
    transition: transform 0.2s ease, visibility 0.2s ease;
  }

  .room-drawer[data-open='true'] {
    transform: translateX(0);
    visibility: visible;
    pointer-events: auto;
  }
  ```
- **Verification**: Agent ran `npm test` (6/6 pass) and `npm run build` (`vite build` pass in 134ms). Live mobile-width Tab traversal and Lighthouse Accessibility (`>= 95`) audit remain pending student manual browser verification.

---

## HW3-AI-002 — Permissive CORS Origin Reflection When `CORS_ORIGIN` Is Unset

### 1. Hallucination Tracking
- **AI Error / Wrong Assumption**: In `backend/src/app.js`, the AI wrote `if (requestOrigin && (allowedOrigins.length === 0 || allowedOrigins.includes(requestOrigin)))` to make local development convenient when `CORS_ORIGIN` is omitted.
- **Detection & Actual Evidence**: Identified during security & production deployment audit of `backend/src/app.js` (lines 15–22).
- **Original Broken Snippet**:
  ```js
  const allowedOrigins = parseAllowedOrigins(corsOrigin);

  app.use((req, res, next) => {
    const requestOrigin = req.get('origin');
    if (requestOrigin && (allowedOrigins.length === 0 || allowedOrigins.includes(requestOrigin))) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
  ```

### 2. Engineering Analysis
- **Root Cause**: Treating an empty `allowedOrigins` array as "allow all origins" causes the server to reflect any arbitrary `Origin` header into `Access-Control-Allow-Origin` if `CORS_ORIGIN` is missing in production environment configuration.
- **Contract Violated**: Production security hygiene (strict origin allowlisting alongside Bearer authentication).
- **Impact**: Misconfigured production deployments would silently permit cross-origin API calls from untrusted domains instead of failing closed.

### 3. Verified Manual Fix
- **Applied Correction**: Replaced the empty-list wildcard branch with an explicit localhost allowlist fallback (`DEFAULT_CORS_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173']`) and required `allowedOrigins.includes(requestOrigin)` strictly.
- **Verification**:
  - Added assertion in `backend/src/routes/messages.test.js` confirming `Origin: https://untrusted.example.com` receives no `Access-Control-Allow-Origin` header.
  - `npm run check:backend` -> pass (9 backend files).
  - `npm run test:backend` -> **5/5 pass** (including CORS allow + reject, Bearer `401`, Change Streams -> Pusher).
  - `npm test` -> **6/6 pass** (Vitest: Firebase modular, Split Context, 25-message single-WebSocket Pusher hook, adaptive drawer & live region).
  - `npm run build` -> **pass** (`vite build`, 134ms).
  - **Student Manual Checks Pending**: Live production deployment (Render + Vercel + Atlas), live Lighthouse Accessibility score (`>= 95`), and physical Chrome WebSocket DevTools verification.
