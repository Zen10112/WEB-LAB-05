# Lab 5 EX3

Independent React + Vite frontend and Express 5/Mongoose 8 backend, reused from EX2 commit 9df0dec. Firebase Modular authentication, useRealtimeRoom, messaging API, MongoDB Change Stream publishing and their tests are copied locally. EX3 does not import runtime files or node_modules from another exercise. Exercise 3.1 adds a read-only WebMCP evidence search tool. Exercise 3.2 and Sprint 3 remain pending in TASK_DECOMPOSITION.md.

## Install and run

Use Node.js 22.12+ and MongoDB Local. From EX/EX3:

```sh
npm ci
```

Copy frontend/.env.example to frontend/.env and backend/.env.example to backend/.env. Credentials are intentionally blank; no private EX2 configuration was copied.

| Configuration | Values to provide |
| --- | --- |
| Frontend Firebase | VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID from a Firebase Web app |
| Backend Firebase Admin | FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY from a service account in the same Firebase project; quote private_key and retain literal `\n` escapes |
| Frontend Pusher | VITE_PUSHER_KEY, VITE_PUSHER_CLUSTER |
| Backend Pusher | PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER from the matching Channels app |
| MongoDB | MONGODB_URI=mongodb://127.0.0.1:27017/lab05_ex3; use the Replica Set URI below for realtime startup |
| Backend port | PORT=3003; the local Vite /api proxy targets 127.0.0.1:3003 |

Enable Google sign-in in Firebase Console and authorize the local hostname used by Vite. Keep service-account JSON outside the repository. Use a separate Pusher Channels app for EX3 to prevent cross-exercise room-general events; frontend and backend EX3 must use that same app. Browser VITE configuration is public, while Admin credentials and Pusher secret remain backend-only. Local .env files are Git-ignored.

In separate terminals:

```sh
npm run dev:backend
npm run dev:frontend
```

Open the URL Vite prints. Missing Firebase configuration disables sign-in; missing Pusher configuration prevents a room connection. To pass custom frontend arguments, call its workspace directly, for example `npm run dev --workspace frontend -- --port 5175`. If PORT changes, update frontend/vite.config.js as well. No deployment is configured.

## MongoDB Replica Set prerequisite

The backend requires a Replica Set for Message.watch(). The inherited code forces dbName lab05_ex3 even if the URI names another database. Do not reuse EX2's database or modify its source/configuration.

The MongoDB service configuration is user-operated. If the existing deployment is standalone, identify its actual --config file, back up configuration/data and stop the instance normally. Preserve dbPath, port, bind and security settings. Merge:

```yaml
replication:
  replSetName: rs0
```

Restart that instance. Connect mongosh to mongodb://localhost:27017/?directConnection=true, and initialize only if this is a new Replica Set:

```js
rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'localhost:27017' }] })
```

Wait for db.hello() to report setName rs0 and isWritablePrimary true, then set backend/.env:

```text
MONGODB_URI=mongodb://localhost:27017/lab05_ex3?replicaSet=rs0
```

Do not reinitialize an existing Replica Set. If MongoDB authentication is enabled, follow the internal-member authentication requirements in the [MongoDB conversion guide](https://www.mongodb.com/docs/manual/tutorial/convert-standalone-to-replica-set/). This task does not change the shared MongoDB service or create a Replica Set.

## Reused contracts

- Authenticated GET /api/v2/messages?roomId=general and POST /api/v2/messages with roomId/text. Firebase Admin verifies the Bearer ID token. Sender UID/name/role come from verified claims, never client identity fields.
- Message validates text, roomId, senderUid, senderName and role, with timestamps. Data belongs only to lab05_ex3.
- The insert-only Change Stream publishes chat-message to room-${doc.roomId} with string _id, text, senderName and createdAt. POST only persists. Run one backend process; the in-memory replay guard is not a durable exactly-once guarantee.
- useRealtimeRoom keeps connection dependencies [roomId], uses the latest callback and cleans up bindings/subscription/connection. History, POST responses and events merge by _id; JSX uses stable IDs.
- The EX2-reviewed fix is included: a cursor close during driver resumption is not treated as a fatal error. Terminal stream errors and trigger rejection still stop the backend. Live recovery is not inferred from mock tests.

## Exercise 3.1 — read-only evidence search

App mounts frontend/src/hooks/useEvidenceMcp.js once. The tool searchEvidenceClips accepts `{ "player": "Himass" }` or `{ "player": "TanVuu" }`. It reads the current client-side fixtures from data/evidenceClips.js and returns `{ illustrative: true, clips: [...] }`. Each player has illustrative FPS telemetry and handcam metadata. These are teaching fixtures, not actual clips, real measurements or evidence about the players. Unknown players return an empty list. Names use trimmed, case-insensitive exact matching; invalid/blank input returns a structured error.

### API difference from the slide

The [current WebMCP draft](https://webmachinelearning.github.io/webmcp/) and [Chrome guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/webmcp/agentic-javascript-tools) differ from the supplied sample:

| Slide | Implemented current API |
| --- | --- |
| navigator.modelContext | document.modelContext |
| parameters | inputSchema |
| top-level readOnlyHint | annotations: { readOnlyHint: true } |
| unregisterTool(name) | registerTool(tool, { signal }), then controller.abort() on unmount |

The hook detects document.modelContext.registerTool before use. It catches registration rejection/throws, aborts its own registration on cleanup, and observes execution cancellation. A ref supplies current data without re-registering on rerenders. Query execution does not write React state/storage or issue HTTP requests, and returns copies so callers cannot mutate the source. No API polyfill, global API replacement or legacy navigator shim is installed. readOnlyHint is metadata; the implementation itself enforces read-only behavior.

If the browser lacks the current API, the application shows an unavailable message and chat remains usable subject to its normal configuration. No experimental flags or origin-trial settings are changed by this project. In a browser with native current API support, open EX3 and inspect the registered tool with its browser agent/DevTools. Invoke searchEvidenceClips for each player, inspect illustrative results and unmount/navigate away to check removal. Where native getTools()/executeTool() are available, they may be used for manual inspection. Do not inject a replacement API and report that as native support.

Exercise 3.1 checks passed 23 frontend tests and build (34 modules) on December 5, 2026. Seven new hook/query tests use an explicitly mocked registration API. They cover schema/annotations, unsupported/null/incomplete APIs, input validation, current data, read-only results, execution cancellation, registration failures, cleanup and StrictMode. Chrome 138 was inspected on the actual EX3 page: neither document.modelContext nor navigator.modelContext exists; the unavailable message appeared and the chat UI remained present without horizontal overflow. Native registration, browser-agent invocation and native unregistration are **Not Verified** on a supporting browser. No backend files or dependencies were changed for Exercise 3.1.

## General checks and limitations

```sh
npm test
npm run test:backend
npm run check:backend
npm run build
```

Backend tests require MongoDB Local plus MONGODB_URI from backend/.env or the environment. They assert the active database is lab05_ex3 and delete only document IDs created by the test run. Auth verification outcomes and Change Stream/Pusher delivery use mocks. The standalone MongoDB can run these HTTP tests, but cannot run the realtime server.

Preparation checks run in EX3 on December 5, 2026 passed npm ci (0 reported vulnerabilities), 16 frontend tests, 15 backend tests, build and backend syntax checks. The API tests asserted database lab05_ex3 and cleaned up only their own fixture IDs. A read-only topology check returned database lab05_ex3, setName null and isWritablePrimary true. The current MongoDB is still standalone; its configuration was not changed.

Live Firebase/Pusher/Change Stream delivery, native WebMCP invocation, consent interactions, the Sprint 3 one-WebSocket/10-message metric and full WCAG verification are Not Verified. See AI_FAILURE_AUDIT.md for evidence boundaries. No inherited EX2 verification result is claimed as a new EX3 result.
