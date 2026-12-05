# Lab 5 EX2

Independent npm workspaces for React + Vite frontend and Express 5/Mongoose 8 backend. Current implementation contains a static page, Express JSON parsing, and local database startup. Main authentication, messaging, Pusher, and Change Stream features are planned in TASK_DECOMPOSITION.md.

## Setup and run

Use Node.js 22.12+ and npm. From EX/EX2, run npm ci. In separate terminals run npm run dev:frontend and npm run dev:backend. Vite prints its frontend URL. The backend uses http://127.0.0.1:3002 and mongodb://127.0.0.1:27017/lab05_ex2. Copy backend/.env.example to backend/.env for local overrides. No API routes exist yet.

Run npm run build and npm run check:backend for scaffold checks. Future service credentials and dependencies will be added when their tasks are assigned.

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
