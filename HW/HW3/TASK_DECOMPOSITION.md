# HW3 Task Decomposition — Multi-Room Real-Time Chat & Production Deploy

## Scope & Boundaries
- Independent full-stack project in `HW/HW3` using npm workspaces (`frontend` + `backend`), zero dependencies on `EX/` or other `HW/` folders.
- Frontend: React 19 + Vite 8 + Firebase v10+ modular SDK + Pusher (`pusher-js`) + Vitest.
- Backend: Express 5 + Mongoose 8 (`mongodb://127.0.0.1:27017/lab05_hw3`) + MongoDB Change Streams + Pusher + Firebase Admin.
- Workflow per task: **Contract → Fail Test → Implement → Refactor**.

## Core Technical Contracts (HW3 & Slides 23, 26, 27)
- **Dual Rooms & Split Context (Slide 23)**:
  - `AppStateContext` + `AppDispatchContext` + pure `useReducer` + `document.documentElement.dataset.theme` sync.
  - Rooms: `Community Appeal Hub (#JusticeForHimassTanVuu)` (`community-appeal-hub`) and `Hen Ho Nhung Khong Yeu (Khiem & Huong Giang)` (`hen-ho-nhung-khong-yeu`).
- **Scoped Change Streams & Leak-Free Pusher Hook (Slides 26–27)**:
  - MongoDB Change Stream (`fullDocument: 'updateLookup'`) triggers room-scoped `pusher.trigger(\`room-${roomId}\`, 'new-message', ...)`, with reconnect recovery on error.
  - `useRealtimeRoom(roomId)` depends strictly on `[roomId, dispatch]` (NO `[messages]`), dispatches `APPEND_MESSAGE`, and calls `channel.unbind_all()`, `pusher.unsubscribe(...)`, `pusher.disconnect()` on cleanup (1 WebSocket across 20+ messages).
- **Firebase v10+ Auth & Express 5 Guard (Slide 26)**:
  - Modular `firebase/app` + `firebase/auth` (zero legacy v8 namespace imports).
  - Express 5 `verifyFirebaseToken` Bearer middleware returning HTTP `401` on missing/invalid token.
  - Zero hardcoded secrets: `.env.example` documented, `.env` gitignored.
- **Responsive WCAG 2.2 AA & Deploy**:
  - Modern CSS `@container` query adaptive drawer switching at `600px` (`aria-expanded`).
  - `>= 44x44px` touch targets, `>= 4.5:1` bubble contrast, Lighthouse Accessibility `>= 95`.
  - Live deployment verification + `AI_FAILURE_AUDIT.md`.

## Planned Tasks
1. **Task 0 — Project Init & Slide 23 Split Context (Current)**: Independent workspaces, `.env.example` templates, `.gitignore`, pure `useReducer` + `AppStateContext`/`AppDispatchContext` for the 2 chat rooms.
2. **Task 1 — Backend Message Model, Express 5 Routes & Firebase Bearer Guard**: Implement `Message` schema, `verifyFirebaseToken` (HTTP 401), `GET/POST /api/rooms/:roomId/messages`, and tests.
3. **Task 2 — MongoDB Change Streams to Pusher & Leak-Free `useRealtimeRoom`**: Wire Change Stream broadcast + reconnect, and `useRealtimeRoom(roomId)` hook with cleanup tests.
4. **Task 3 — Firebase v10+ Modular Auth & Adaptive `@container` Chat UI**: Build Google OAuth login, 2-room chat interface, `@container` (`600px`) drawer (`aria-expanded`), and WCAG 2.2 AA styling.
5. **Task 4 — Verification, Deploy Checklist & `AI_FAILURE_AUDIT.md`**: Run full tests/build, document live deploy & accessibility verification, and complete `AI_FAILURE_AUDIT.md`.
