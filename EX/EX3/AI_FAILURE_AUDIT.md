# EX3 AI Failure Audit

## Preparation scope

This task prepares an independent EX3 baseline from reviewed EX2 commit 9df0dec. Reused code includes Firebase Modular auth, useRealtimeRoom, the messaging API and Change Stream publisher. Database, package identities, page title, backend logging/port and frontend proxy are scoped to EX3. No WebMCP tools or consent flows are implemented.

## Hallucination Tracking

No verified AI-generated failures were identified during this preparation task. A deliberate pre-initialization smoke check failed with ENOENT for EX/EX3/backend/src/database.js, confirming the project was absent. This expected setup baseline is excluded from AI failures.

EX2's previously fixed Change Stream close/resume issue is inherited in its corrected form. It is not counted as a newly generated EX3 failure. Historical EX2 tooling errors are not relabeled as EX3 failures.

## Engineering Analysis

EX3 owns its source, lockfile and installed dependencies. dbName is lab05_ex3 and backend port is 3003, with the matching Vite proxy. Credentials are blank templates, not copied secrets. Reusing another exercise's source via runtime imports or copying real .env files would violate isolation; neither is part of this scaffold. A separate EX3 Pusher app is required to isolate identically named public room channels.

## Verified Manual Fix

No verified EX3 failure currently requires a correction. Student manual fixes and student manual verification are Not Verified. All preparation changes and automated checks are agent-authored/run; no manual-fix claim is made.

## Verification

Agent-run checks in EX3 on December 5, 2026:

| Check | Actual result | Boundary |
| --- | --- | --- |
| Initial project contract check | ENOENT before initialization; passed after preparation | Expected setup baseline, not an AI failure |
| Package/lockfile identity checks | Passed for lab05-ex3 and both workspaces | No EX2 package identity retained |
| npm ci --prefer-offline | Passed, 0 vulnerabilities reported | EX3 owns its installation; no new dependency categories added |
| npm test | 16 passed, 4 test files | Firebase/Pusher/HTTP mocks; reused tests executed again in EX3 |
| npm run test:backend | 15 passed | Real MongoDB lab05_ex3 HTTP fixtures; Firebase verification and Change Stream/Pusher events mocked |
| npm run build | Passed, 32 transformed modules | Frontend production build only |
| npm run check:backend | Passed | Backend JavaScript syntax checks |
| MongoDB hello | database lab05_ex3, setName null, isWritablePrimary true | Read-only check; existing deployment is standalone |
| Source/configuration isolation | lab05_ex3 and proxy port 3003 verified; no EX2 runtime references found | EX0/EX1/EX2 have no Git diff; no real .env files copied |

API tests explicitly assert mongoose.connection.name is lab05_ex3 and delete only the message IDs created by that test run. No existing EX3 data was removed; no other exercise's database was accessed and no MongoDB service configuration was changed. The EX2 cursor-close regression was rerun successfully from EX3 without reclassifying its historical bug as a new EX3 failure.

Real Firebase sign-in, signed-token verification, Change Stream delivery and Pusher traffic are Not Verified until credentials and Replica Set configuration are supplied. Sprint 3's exact one-active-WebSocket-across-10-messages metric is Not Verified; the passing inherited 15-message mock cases cannot establish it. Student manual verification and browser accessibility checks for EX3 are Not Verified.

For each real future failure, record Failure ID, Title, Affected File, Original AI-Generated Snippet, Evidence, Engineering Analysis, Root Cause, Corrected Production Code, Verification Method, Verification Result and Status. Use Detected & Fixed / Detected & Unresolved / Not Detected / Not Applicable / Not Verified according to evidence. Do not fabricate failures, logs, manual verification, browser results or service success. Exclude deliberate TDD failures and instructor-injected bugs.
