# EX2 Task Decomposition

Only scaffold is initialized. Execute assigned tasks in Contract → Fail Test → Implement → Refactor order. Record actual evidence and propose one atomic Conventional Commit per task.

## Exercise 2.1

1. Define message/room UI contracts and clearly labeled demo data. Inspect legacy source if supplied.
2. Add Firebase v10+ Modular SDK authentication using initializeApp, getAuth, and signInWithPopup. Read configuration from environment variables. Test sign-in and error paths with real results distinguished from mocks.
3. Implement useRealtimeRoom(roomId, onMessage) with connection effect dependencies strictly [roomId]. Keep the latest callback available without reconnecting on message updates. Subscribe to room-${roomId}, bind chat-message, and clean up bindings, subscription, and client connection.
4. Configure VITE_PUSHER_KEY and VITE_PUSHER_CLUSTER. Browser configuration is public. Backend credentials stay in server environment variables.
5. Test room switching, StrictMode cleanup, stable message _id keys, and a single persistent connection across 15 messages. Real Network Inspection remains Not Verified until performed.

## Exercise 2.2

1. Resolve the MongoDB Replica Set prerequisite using README guidance. User configuration is required before live Change Stream tests.
2. Define a Message schema with validated text, roomId, senderUid, senderName, role, and timestamps true. Confirm field limits and role policy when assigned.
3. Implement server-side Firebase ID-token verification and message API. Derive trusted sender identity from the verified token. Test missing/invalid tokens and validation failures.
4. Watch Message inserts with the slide's $match pipeline. Broadcast chat-message to room-${doc.roomId}, including string _id, text, senderName, and createdAt. Handle stream/trigger errors and shutdown cleanup.
5. Integrate HTTP writes, MongoDB inserts, and Pusher delivery. Test stable identity, duplicates, room isolation, stream recovery, and connection lifetime using actual services when configured.

## Final checks and audit

Run relevant tests/build, verify the two exercises together, and record untested services explicitly. Maintain AI_FAILURE_AUDIT.md during development with original broken snippets, cause/impact, corrections, and real verification. Separate agent corrections from student manual checks. Aim for about three genuine examples if available, recording the actual count. Exclude intentional TDD failures and instructor-injected bugs.

Pusher/Firebase dependencies, credentials, schemas, routes, socket connections, and Change Stream implementation await their tasks. The database is lab05_ex2. No MongoDB configuration change is part of this scaffold task.
