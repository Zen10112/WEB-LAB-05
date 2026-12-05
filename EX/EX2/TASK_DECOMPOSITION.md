# EX2 Task Decomposition

Scaffold, the minimal General room UI, and Firebase Modular Google popup authentication are implemented. Missing-config behavior is available immediately. Real project sign-in remains Not Verified until configuration is supplied. Execute assigned tasks in Contract → Fail Test → Implement → Refactor order.

## Exercise 2.1

1. Define message/room UI contracts and clearly labeled demo data. Inspect legacy source if supplied.
2. Add Firebase v10+ Modular SDK authentication using initializeApp, getAuth, and signInWithPopup. Read configuration from environment variables. Test sign-in and error paths with real results distinguished from mocks.
3. Implement useRealtimeRoom(roomId, onMessage) with connection effect dependencies strictly [roomId]. Keep the latest callback available without reconnecting on message updates. Subscribe to room-${roomId}, bind chat-message, and clean up bindings, subscription, and client connection.
4. Configure VITE_PUSHER_KEY and VITE_PUSHER_CLUSTER. Browser configuration is public. Backend credentials stay in server environment variables.
5. Test room switching, StrictMode cleanup, stable message _id keys, and a single persistent connection across 15 messages. Real Network Inspection remains Not Verified until performed.

## Exercise 2.2

1. Resolve the MongoDB Replica Set prerequisite using README guidance. User configuration is required before live Change Stream tests.
2. Implemented Message schema with validated text, roomId, senderUid, senderName, role, and timestamps true. Field limits and server-owned role policy are documented in README.
3. Implemented Firebase Admin ID-token middleware and authenticated GET/POST /api/v2/messages. Sender identity comes from verified claims. HTTP/database tests cover missing/invalid tokens, forged sender fields, room isolation, validation and error handling. Real Firebase verification remains Not Verified pending credentials.
4. Implemented backend/server/changeStream.js with the insert-only Message.watch pipeline and exact Pusher payload. One publisher owns broadcasts; serial processing and a bounded document-ID guard suppress repeated events. Fatal errors stop the server and cleanup closes the stream. Live stream resumption/delivery remains Not Verified.
5. Integrated authenticated HTTP history/writes and Pusher delivery in ChatRoom. History fetch follows subscription and repeats after SDK re-subscription. Merge by _id handles history/event/POST overlap and stable JSX keys. Fifteen mocked sends retain one client/subscription and render 15 distinct rows. Actual 15-message WebSocket inspection is pending the user's Replica Set and Firebase/Pusher configuration.

## Final checks and audit

Run relevant tests/build, verify the two exercises together, and record untested services explicitly. Maintain AI_FAILURE_AUDIT.md during development with original broken snippets, cause/impact, corrections, and real verification. Separate agent corrections from student manual checks. Aim for about three genuine examples if available, recording the actual count. Exclude intentional TDD failures and instructor-injected bugs.

Firebase, Firebase Admin, pusher-js, Pusher server SDK and test tooling are installed. Six hook tests include 15 mocked messages retaining one client/subscription. Final review found that a cursor close during driver resumption incorrectly stopped the backend. The close handler was removed after reproducing the existing failure, and the regression now verifies continued publishing. See EX2-AI-003 in AI_FAILURE_AUDIT.md. Current checks pass 16 frontend tests, 15 backend tests, build and backend syntax checks. MongoDB remains standalone (setName null), and realtime startup correctly rejects it. Live Firebase, Pusher/Change Stream delivery and persistent WebSocket inspection remain Not Verified. MongoDB configuration has not been changed. Follow the README Live Defense checklist after configuring actual services.
