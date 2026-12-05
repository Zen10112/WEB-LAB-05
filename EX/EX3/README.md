# Lab 5 EX3 — Sprint 3

Independent React + Vite chat using Firebase Modular Auth, Express 5/Mongoose 8, MongoDB Change Streams, Pusher and WebMCP tools. Database: lab05_ex3. Tailwind CSS, ChatRoom CSS Modules and lucide-react retain the simple accessible UI. API/tool schemas and actual limits are in frontend/public/llms.txt, served at /llms.txt.

## Configure and run

Use Node.js 22.12+ and MongoDB Local. From EX/EX3 run `npm ci`. Copy frontend/.env.example to frontend/.env and backend/.env.example to backend/.env, then fill:

| File | Required values |
| --- | --- |
| frontend/.env | VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID from your Firebase Web app |
| backend/.env | FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY from a service account in the same Firebase project |
| frontend/.env | VITE_PUSHER_KEY, VITE_PUSHER_CLUSTER |
| backend/.env | PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER from the matching Pusher Channels app |
| backend/.env | PORT=3003 and MONGODB_URI=mongodb://localhost:27017/lab05_ex3?replicaSet=rs0 |

Enable Google sign-in in Firebase Console and authorize the local hostname used by Vite. Keep service-account JSON outside the repository; quote FIREBASE_PRIVATE_KEY and retain literal `\n` escapes. Use a separate Pusher app for EX3 to avoid cross-exercise events. VITE values are public configuration; Admin credentials and Pusher secret stay backend-only. Restart after environment edits.

Change Streams require a Replica Set. If the existing MongoDB instance is standalone, the user must back up configuration/data, stop it normally and merge the following into its actual --config file while preserving dbPath, bind, port and security settings:

```yaml
replication:
  replSetName: rs0
```

Restart it, connect mongosh to mongodb://localhost:27017/?directConnection=true and initialize **only a new set** with `rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'localhost:27017' }] })`. Wait for db.hello() to report setName rs0 and isWritablePrimary true. Do not reinitialize an existing set. Follow the [official MongoDB guide](https://www.mongodb.com/docs/manual/tutorial/convert-standalone-to-replica-set/) for authenticated deployments. No service configuration was changed by the agent.

Run these in separate terminals from EX/EX3, then open Vite's printed URL:

```sh
npm run dev:backend
npm run dev:frontend
```

Vite proxies /api to 127.0.0.1:3003; update frontend/vite.config.js if PORT changes. The production build does not include that development proxy. No deployment is configured.

## Integrated contracts

- App observes Firebase sign-in, mounts searchEvidenceClips and registers sendSupportMessage for the signed-in user. ChatRoom subscribes to room-general through useRealtimeRoom; its connection effect depends exactly on [roomId]. Cleanup unbinds, unsubscribes and disconnects.
- HTTP history/POST use user.getIdToken(). Existing Firebase Admin middleware verifies ID tokens and derives sender identity/role. GET /api/v2/messages?roomId=general returns history; POST accepts roomId/text. Neither route trusts client sender identity.
- Message.watch() filters inserts and publishes chat-message with string _id, text, senderName and createdAt. POST only persists. One backend publisher is expected; its last-1000-ID in-memory guard is not durable exactly-once delivery across restarts/processes. Frontend merges deliveries by _id and uses stable JSX keys.
- searchEvidenceClips reads clearly illustrative FPS/handcam metadata by player. It makes no HTTP request or state/storage write. Fixtures are not real evidence.
- sendSupportMessage snapshots the reviewed room/text, awaits requestUserInteraction and a native confirmation, then uses the same authenticated API. Cancel/unavailable interaction performs no message request. No automatic write retry occurs; inspect history after an uncertain network outcome.

**WebMCP compatibility:** Current registration uses document.modelContext, inputSchema, annotations and AbortSignal cleanup, differing from the slide. The [current draft](https://webmachinelearning.github.io/webmcp/) does not define requestUserInteraction. The [historical proposal](https://webmachinelearning.github.io/webmcp/docs/proposal.html) places requestUserInteraction(callback) on the execution client; the send tool checks for this real capability. A client without it cancels. Registering a tool, or invoking current executeTool with only a signal, does not establish that native approval is supported. No fake API or fallback bypass is installed.

## Tests and actual status

```sh
npm test
npm run test:backend
npm run check:backend
npm run build
```

Backend tests need reachable MongoDB and MONGODB_URI. They assert lab05_ex3 and delete only test-owned document IDs. Latest agent checks passed **36 frontend tests, 16 backend tests, build and syntax checks**. The new StrictMode App integration test checks exactly 10 approved agent messages, one active mocked Pusher client throughout, no new clients during those messages, polite-log delivery and cleanup. Cancel/missing interaction produces no POST. Publisher tests check 10 distinct mocked inserts produce 10 room broadcasts despite duplicate events. API tests use real local MongoDB with mocked Firebase verification. These separate boundaries do not prove a live end-to-end pipeline.

| Sprint metric | Actual evidence | Native/manual status |
| --- | --- | --- |
| One active WebSocket across 10 same-room messages | One active mock client across 10 App/tool messages; no additional clients created during sends | Not Verified; no real Network WS inspection performed |
| Interactive approval for agent messages | Approve/Cancel and unavailable-capability tests pass with explicit client/dialog mocks | Not Verified with a native browser agent |
| WCAG 2.2 and aria-live=polite | Explicit polite log, labeled controls, visible focus, keyboard test; prior setup-state responsive/contrast checks recorded in audit | Full conformance and screen-reader behavior Not Verified |

Latest read-only MongoDB check returned database lab05_ex3, setName null, isWritablePrimary true. Both .env files are absent. Real Firebase/Pusher delivery and Change Streams remain Not Verified until configured. No Computer Use or browser automation was used for this Sprint task. Historical browser checks in the audit belong to the earlier styling task.

## Manual Sprint 3 verification

Perform these checks yourself after configuring the services; record actual results rather than copying the expected outcomes below.

1. Sign in and open Chrome DevTools → Network → WS before measuring. In one tab's General room, wait for subscription success. Identify the Pusher application socket; exclude Vite HMR and StrictMode's disposed initial development connection. Record the active connection/socket ID. Each tab has its own connection; two tabs together are not expected to share one socket.
2. Send exactly 10 uniquely labeled demo messages in that room without reload, room change or intentional disconnect. Check the same Pusher socket remains active, no second active application socket appears, all 10 messages arrive once, and reloading restores the 10 persisted IDs. HTTP fallback with zero WebSockets does not satisfy this metric. Optionally inspect a second tab's receiving socket separately. Record real connection IDs/counts and message IDs; do not expose tokens/secrets in evidence.
3. On a **real agent client that supplies requestUserInteraction**, invoke sendSupportMessage with `{ "roomId": "general", "message": "Sprint approval demo" }`. Confirm the dialog displays both exact values. Approve must produce one authenticated POST and one stored/displayed message. Invoke again and Cancel; it must produce no POST/document/event. If the real client lacks interaction support, record unavailable/cancelled and leave native approval Not Verified. Do not inject an API mock or supply an approval-returning callback in the console and claim native success.
4. Use Tab/Shift+Tab through available controls and the scrollable Messages log, verify a visible focus indicator and no trap, type a message and activate Send with Enter. With a screen reader, verify new messages are announced politely and icons do not duplicate button names. Check 320px reflow, zoom/text spacing, long messages, contrast and touch targets. Inspect the live DOM for aria-live="polite". Also check the actual sign-in popup and native consent dialog with keyboard/screen reader. Record any untested WCAG criterion; no full compliance claim is justified by one attribute or mocked test.
5. Close/unmount the tab and verify its application socket closes. Check server logs for stream/trigger errors. Save a dated checklist containing observed results, environment and any remaining Not Verified items. Real stream recovery/failover is not established by the automated mocks.
