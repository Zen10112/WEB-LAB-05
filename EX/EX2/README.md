# Lab 5 EX2

Independent npm workspaces for React + Vite frontend and Express 5/Mongoose 8 backend. The frontend has Firebase Modular Google sign-in, a minimal General room chat shell, and a tested standalone Pusher lifecycle hook. The backend now provides authenticated message reads/writes. UI/API integration and Change Stream broadcasts remain pending.

## Setup and run

Use Node.js 22.12+ and npm. From EX/EX2, run npm ci. Copy backend/.env.example to backend/.env and complete the server configuration below. In separate terminals run npm run dev:frontend and npm run dev:backend. Vite prints its frontend URL. The backend uses http://127.0.0.1:3002. MONGODB_URI is required and the connection is scoped to lab05_ex2.

Run npm test, npm run test:backend, npm run build, and npm run check:backend for checks. Backend tests require MongoDB Local and MONGODB_URI from backend/.env or the environment. They use unique test rooms, create temporary messages, and delete only the document IDs created by that run. The authentication UI can run with npm run dev:frontend alone.

## Server authentication and messaging API

Use a Firebase service account from the same project as the frontend. In Firebase Console → Project settings → Service accounts, generate/download the Admin SDK private key and copy these JSON properties into backend/.env. Keep the downloaded key outside the repository.

| Server environment variable | Service account property |
| --- | --- |
| FIREBASE_PROJECT_ID | project_id |
| FIREBASE_CLIENT_EMAIL | client_email |
| FIREBASE_PRIVATE_KEY | private_key, quoted with literal \\n escapes |
| MONGODB_URI | mongodb://127.0.0.1:27017/lab05_ex2 |

The server converts literal newline escapes in the private key. Restart it after changing configuration. These credentials must stay server-only. No emulator or development authentication bypass is provided. Missing/invalid Admin configuration fails closed with 503. [Firebase Admin setup](https://firebase.google.com/docs/admin/setup)

Both routes require `Authorization: Bearer <Firebase ID token>`. Obtain an ID token after actual Firebase sign-in with `await user.getIdToken()`. The Admin SDK verifies it server-side; do not send a Google OAuth access token or a Firebase custom token. Missing/invalid/expired ID tokens return 401; authentication service failures return 503. [Firebase ID-token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens)

| Method and path | Request | Response |
| --- | --- | --- |
| GET /api/v2/messages?roomId=general | Valid roomId query | 200 array ordered by createdAt and _id; empty room returns [] |
| POST /api/v2/messages | JSON with roomId and text | 201 persisted message with _id and timestamps |

All message fields are required. Text is trimmed and limited to 1–2000 characters. roomId contains 1–64 letters, digits, underscores or hyphens. senderUid is limited to 128 characters, senderName to 256. The server derives senderUid from decoded uid, senderName from decoded name (falling back to uid), and role from a verified custom claim in user/moderator/admin, falling back to user. Client-supplied sender identity, role, timestamps and _id are ignored. No role-management endpoint is added. These are shared lab rooms available to authenticated users; no private-room membership policy is implemented.

Malformed fields/JSON return 400, bodies above 16KB return 413, and database failures return a generic 500. No credential details are returned. Mongoose timestamps are enabled. Change Streams are not needed for these HTTP APIs and have not been started.

Agent verification on December 5, 2026 initially encountered a sandbox localhost timeout. Running the same suite with local-network permission passed against the real lab05_ex2 MongoDB. Firebase verification outcomes in HTTP tests are mocked; a separate test exercises the actual missing-credential path. Real signed ID-token acceptance and end-to-end Firebase authentication remain **Not Verified** until service-account configuration and a real client token are supplied. Student manual verification remains **Not Verified**.

## Firebase configuration

No Firebase configuration was present when this task started. Google is the selected sign-in provider, using signInWithPopup. The installed Firebase SDK is 12.19.0, satisfying the v10+ requirement. Code imports initializeApp/getApps/getApp from firebase/app and getAuth/onAuthStateChanged/GoogleAuthProvider/signInWithPopup from firebase/auth.

1. In Firebase Console, open your project and register a Web app under Project settings → General → Your apps.
2. Copy frontend/.env.example to frontend/.env. Fill the following values from that Web app's firebaseConfig.

| Environment variable | firebaseConfig property |
| --- | --- |
| VITE_FIREBASE_API_KEY | apiKey |
| VITE_FIREBASE_AUTH_DOMAIN | authDomain |
| VITE_FIREBASE_PROJECT_ID | projectId |
| VITE_FIREBASE_APP_ID | appId |
| VITE_FIREBASE_STORAGE_BUCKET | storageBucket, optional for this task |
| VITE_FIREBASE_MESSAGING_SENDER_ID | messagingSenderId, optional for this task |

3. In Authentication → Sign-in method, enable Google and choose the support email when prompted.
4. In Authentication → Settings → Authorized domains, add the local hostname you use, such as localhost and 127.0.0.1. Confirm them explicitly for your project.
5. Restart Vite after saving frontend/.env. Open the frontend, click Sign in with Google, and complete the popup. The signed-in user's display name or email appears after the auth-state callback.

These VITE variables are browser-visible Web app configuration. Server/Admin credentials belong in backend-only configuration. The local .env file is Git-ignored. Missing required values disable sign-in and show their names in the UI. Invalid SDK initialization shows a setup message. [Firebase Google sign-in guide](https://firebase.google.com/docs/auth/web/google-signin)

## Current chat UI and verification

The General room has an empty conversation area, a labeled message composer, and a Send button. Message delivery is visibly pending and the composer stays disabled until its later realtime/API task. Auth state uses an unsubscribed-on-cleanup listener. Popup failures/cancellation are displayed and the sign-in control is disabled while pending. No message or successful login is fabricated.

Agent checks on December 5, 2026 passed 6 tests and the build. Before implementation, the properly installed test runner failed against the missing Firebase module and missing sign-in UI. Tests then verified missing/provided config with SDK mocks, signed-out state, popup success/cancellation, and auth-listener cleanup. Chrome checked the real unconfigured page at 375 × 812 and 1440 × 900, with no horizontal overflow, disabled setup-state controls, and 44px button heights.

Real Google popup sign-in, Firebase session persistence, and signed-in rendering against a real project remain **Not Verified** because project configuration has not been supplied. Test success uses controlled SDK mocks. Pusher, message persistence, and student manual verification remain Not Verified.

The SDK's initial transitive gRPC dependency produced four high-severity npm audit findings. The EX2 root override selects a patched same-major @grpc/grpc-js version. The installed version is 1.14.7 and npm reported 0 vulnerabilities after the update. Firebase remains v12. No compatibility namespace is imported by application code.

## Pusher room lifecycle

frontend/src/hooks/useRealtimeRoom.js exports useRealtimeRoom(roomId, onMessage). Add the Pusher Channels app's public key and cluster to frontend/.env as VITE_PUSHER_KEY and VITE_PUSHER_CLUSTER, then restart Vite. An empty room or missing client configuration creates no connection.

The hook subscribes to room-${roomId} and binds chat-message. Its connection effect dependencies are exactly [roomId]. A separate layout effect updates the callback ref after commits, so callback identity and message-driven renders do not replace the connection. Cleanup sets the handler inactive, calls channel.unbind_all(), client.unsubscribe(channelName), and client.disconnect(). Queued events from an old room are ignored after cleanup.

This task adds the reusable hook and tests. The existing chat UI still awaits message/API integration. There is no custom polling or reconnect loop. Pusher's built-in transport lifecycle remains managed by its SDK.

Before implementation, the hook test suite failed to resolve the missing module while 6 existing auth tests passed. After implementation, npm test passed all 12 tests and npm run build passed. The 6 hook cases verify channel/event/config, current callback without reconnection, 15 messages with state rerenders on one mocked client/subscription, room switching, queued-event suppression, cleanup, StrictMode, and absent configuration.

The 15-message result uses a controlled Pusher mock. A live WebSocket connection and real Pusher delivery are **Not Verified**. For later live verification, use a configured client and inspect the application socket in browser Network tools while publishing 15 chat-message events to the same room. Record real connection IDs/counts and cleanup on room change/unmount. StrictMode may create and dispose an initial development-only connection before the active one.

## MongoDB Change Streams prerequisite

Read-only inspection on December 5, 2026 returned setName null, isWritablePrimary true, and no mongos marker. The current local deployment is standalone. Change Streams require a Replica Set or sharded deployment. The scaffold can connect now, while live streaming requires Replica Set configuration. [MongoDB standalone conversion guide](https://www.mongodb.com/docs/manual/tutorial/convert-standalone-to-replica-set/)

### User-operated local Replica Set setup

The following steps describe changes for the user to perform. They were not executed by the agent.

1. Identify the active MongoDB service/process and its actual configuration file. For a Windows service, inspect its executable path with Get-CimInstance Win32_Service in an elevated PowerShell session. Use the --config path shown there. The exact configuration path has not been verified here.
2. Back up the current data/configuration and stop the MongoDB instance normally. Keep the existing storage.dbPath, port, bind settings, and security settings. If authentication is enabled, follow the official guide's internal member-authentication requirements.
3. Add or merge the following into the existing configuration file. A single-member rs0 is sufficient for this local lab.

```yaml
replication:
  replSetName: rs0
```

4. Restart the same instance with that configuration. Connect mongosh to mongodb://localhost:27017/?directConnection=true, then initialize the set once.

```js
rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'localhost:27017' }] })
```

5. Inspect rs.status() and db.hello(). Wait for setName rs0 and isWritablePrimary true. Once initialized, use the Replica Set URI in backend/.env.

```text
MONGODB_URI=mongodb://localhost:27017/lab05_ex2?replicaSet=rs0
```

6. Recheck the live streaming prerequisite before implementing Exercise 2.2. A later real insert/delivery test must verify the complete pipeline. This guide supplies no Change Stream delivery result.

The active MongoDB configuration, Replica Set initialization, and service restart remain user-operated steps. The agent performed read-only checks only.

## Initialization checks

Agent checks on December 5, 2026 passed npm install, npm run build, and npm run check:backend. Installed major versions are Express 5 and Mongoose 8. No dependency audit vulnerabilities were reported.

The connection to lab05_ex2 succeeded. A read-only $changeStream aggregation was rejected with code 40573 and the actual message `The $changeStream stage is only supported on replica sets or mongos`. This confirms the current prerequisite gap. No message was inserted. Authentication, Pusher delivery, persistent connection behavior, and real Change Stream delivery remain Not Verified.
