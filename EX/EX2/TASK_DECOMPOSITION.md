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
4. Watch Message inserts with the slide's $match pipeline. Broadcast chat-message to room-${doc.roomId}, including string _id, text, senderName, and createdAt. Handle stream/trigger errors and shutdown cleanup.
5. Integrate HTTP writes, MongoDB inserts, and Pusher delivery. Test stable identity, duplicates, room isolation, stream recovery, and connection lifetime using actual services when configured.

## Final checks and audit

Run relevant tests/build, verify the two exercises together, and record untested services explicitly. Maintain AI_FAILURE_AUDIT.md during development with original broken snippets, cause/impact, corrections, and real verification. Separate agent corrections from student manual checks. Aim for about three genuine examples if available, recording the actual count. Exclude intentional TDD failures and instructor-injected bugs.

Firebase, Firebase Admin, pusher-js, and test tooling are installed. The standalone room hook implements connection dependencies [roomId], latest-callback dispatch, and full cleanup. Six hook tests include 15 mocked messages retaining one client/subscription. Backend message persistence and protected routes are implemented. Actual Pusher WebSocket traffic and Firebase sign-in remain Not Verified. Chat UI/API integration and Change Streams await their tasks. MongoDB configuration has not been changed.
