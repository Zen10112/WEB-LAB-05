# Lab 5 EX2 — Realtime room chat

React + Vite, Firebase Modular authentication, Express 5, Mongoose 8 and Pusher Channels. Work only from `EX/EX2`. Use Node.js 22.12+ and MongoDB Local.

## Install and configure

Run `npm ci`. Copy `frontend/.env.example` to `frontend/.env` and `backend/.env.example` to `backend/.env`. Fill the values below and restart both processes after edits. Local `.env` files are ignored by Git.

| File | Required configuration |
| --- | --- |
| frontend/.env | VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID from the Firebase Web app configuration |
| frontend/.env | VITE_PUSHER_KEY, VITE_PUSHER_CLUSTER from the Pusher Channels app |
| backend/.env | FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY from that Firebase project's service-account JSON |
| backend/.env | PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER from the same Pusher Channels app |
| backend/.env | MONGODB_URI=mongodb://localhost:27017/lab05_ex2?replicaSet=rs0 and PORT=3002 |

In Firebase Console, register a Web app, enable Google under Authentication → Sign-in method, and authorize the hostname used by Vite (localhost or 127.0.0.1). Under Project settings → Service accounts, download an Admin SDK key. Keep its JSON outside the repository; copy project_id/client_email/private_key into the server variables. Quote FIREBASE_PRIVATE_KEY and keep its literal `\n` escapes; the server converts them to newlines. Admin/Pusher secrets stay in backend configuration. VITE values are browser-visible. See [Firebase sign-in](https://firebase.google.com/docs/auth/web/google-signin) and [Admin setup](https://firebase.google.com/docs/admin/setup).

## MongoDB Replica Set — user-operated setup

The current local MongoDB was checked on December 5, 2026 and is standalone (`setName: null`). The realtime server refuses to start without a Replica Set. No MongoDB configuration was changed by the agent.

1. Locate the active MongoDB service's actual `--config` file. Inspect the service executable path using Windows Services or elevated PowerShell `Get-CimInstance Win32_Service`. Back up configuration/data and stop the existing instance normally. Preserve dbPath, port, bind and security settings. If authentication is enabled, follow the official internal-member authentication instructions.
2. Merge this into its configuration, then restart the same instance.

```yaml
replication:
  replSetName: rs0
```

3. Connect mongosh to `mongodb://localhost:27017/?directConnection=true`. Initialize once if this is a new Replica Set.

```js
rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'localhost:27017' }] })
```

4. Check `rs.status()` and `db.hello()`. Wait for setName rs0 and isWritablePrimary true. Use the Replica Set MONGODB_URI above, scoped to lab05_ex2. These steps require user action; they have not been performed here. [MongoDB conversion guide](https://www.mongodb.com/docs/manual/tutorial/convert-standalone-to-replica-set/)

## Run and test

In separate terminals, from EX/EX2:

```sh
npm run dev:backend
npm run dev:frontend
```

Open the Vite URL and sign in with Google. The frontend proxies `/api` to `http://127.0.0.1:3002`; if PORT changes, update the Vite proxy target too. After the General room subscription succeeds, history loads and Send becomes available. Messages are user-entered text; no real-world evidence is fabricated.

```sh
npm test
npm run test:backend
npm run check:backend
npm run build
```

Backend tests require reachable MongoDB and MONGODB_URI from backend/.env or the environment. They use unique test rooms and delete only their own created document IDs. They can run on standalone MongoDB because Change Stream tests use event mocks. A production deployment is outside this lab's scope; the Vite development proxy is not bundled into the build.

## Contracts and architecture

- `GET /api/v2/messages?roomId=general` returns chronological history. `POST /api/v2/messages` accepts `{ roomId, text }` and returns the persisted message. Both require a Firebase Bearer ID token, obtained with `user.getIdToken()` and verified by Firebase Admin. Missing/invalid tokens return 401, unavailable authentication 503, malformed fields/JSON 400, bodies above 16KB 413, database errors a generic 500. [ID-token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens)
- Message has required text (trimmed, 1–2000 characters), roomId (1–64 letters/digits/underscores/hyphens), senderUid (max 128), senderName (max 256), role and timestamps. Identity comes from verified token claims; senderName falls back to uid. Allowed token roles are user/moderator/admin, default user. Client identity/role/timestamps are ignored. There is no role-management API.
- `backend/server/changeStream.js` uses `Message.watch([{ $match: { operationType: 'insert' } }])`. Only this worker publishes `chat-message` to `room-${doc.roomId}`, carrying string `_id`, text, senderName and createdAt. The POST route never broadcasts.
- Run one backend process for this lab. Its serial publisher suppresses repeats of the last 1000 document IDs in memory. This is not a durable exactly-once guarantee across restarts/multiple servers. The driver manages eligible stream resumption; cursor close events are not treated as terminal errors because they also occur during resume. Terminal stream errors or failed Pusher triggers log an error and stop the server. Fix the service configuration/network and restart. Persisted history remains available after recovery; no automatic send retry risks duplicate database inserts. Shutdown closes the stream and MongoDB connection. Actual recovery against a live Replica Set remains Not Verified.
- The hook connection effect has exactly `[roomId]`; a callback ref prevents stale handlers. Cleanup unbinds, unsubscribes and disconnects. It reports subscription/network status using the SDK, without polling or a custom reconnect loop.
- History loads after subscription and refreshes on SDK re-subscription. History, POST responses and live events merge by `_id`, and JSX uses `key={message._id}`. Duplicate delivery produces one row. History requests abort on cleanup; pending POST replies are ignored after unmount. Failed sends retain the draft. Firebase UID changes remount the room to clear the previous session's messages.
- Channel names follow the slide's public-channel contract. The lab has shared rooms and no private-room membership authorization.

## Actual verification

On December 5, 2026, final review passed 16 frontend tests and 15 backend tests, build and backend syntax checks. API tests used real MongoDB lab05_ex2 with mocked token verification. Change Stream/Pusher tests used mocks and checked the insert pipeline, exact payload, duplicate suppression, cleanup, fatal errors and continued publishing after a resumable cursor close. Review found and fixed an AI-generated close-handler bug; AI_FAILURE_AUDIT.md records the original code, regression failure and correction. The integrated chat test sent 15 messages through mocked HTTP/Pusher, received duplicate POST/event deliveries, and rendered 15 rows with one client/subscription. Existing hook tests also checked 15 state updates on one client and StrictMode cleanup.

The real local topology check returned `setName: null`. Starting the realtime backend exited with `MongoDB Replica Set is required for Change Streams. Follow README setup.` No Firebase/Pusher `.env` credentials were present. Live Firebase authentication, real insert-to-Pusher delivery, and **one real WebSocket across 15 messages remain Not Verified**. Student manual verification is Not Verified. Passing mocks do not prove these live metrics.

## Live Defense — pending real verification

After configuring the services, open two signed-in tabs in General room. In browser Network tools, filter WebSocket requests to Pusher (exclude Vite HMR). Wait for subscription success and clear stale entries; StrictMode can create and dispose an initial development connection. Record the active Pusher socket/connection ID. Send 15 uniquely labeled messages from one tab. Verify 15 distinct MongoDB message IDs, one row per ID in each tab, 15 chat-message deliveries in the receiving socket, and no additional active Pusher connection in either tab while the room stays unchanged. Check server logs for stream/trigger errors. Unmount/close a tab and check its socket closes. Reload to verify persisted history and stable IDs. Record actual observations; do not mark this checklist complete based on the automated mocks.
