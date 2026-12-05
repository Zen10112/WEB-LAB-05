import { once } from 'node:events';
import mongoose from 'mongoose';
import { app } from './app.js';
import { connectDatabase } from './database.js';
import { Message } from './models/Message.js';
import { createPusher } from './pusher.js';
import { startMessageStream } from '../server/changeStream.js';

let server;
let stopStream;
let stopping = false;
async function shutdown(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;
  try {
    if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  } finally {
    try { if (stopStream) await stopStream(); }
    finally { await mongoose.disconnect(); }
  }
}
function streamFailed(error) {
  console.error('Realtime delivery stopped. Check Replica Set/Pusher settings and restart. Code:', error.code || 'stream-error');
  void shutdown(1).catch(() => { console.error('Backend cleanup failed'); });
}

try {
  await connectDatabase();
  const topology = await mongoose.connection.db.command({ hello: 1 });
  if (!topology.setName && topology.msg !== 'isdbgrid') {
    throw new Error('MongoDB Replica Set is required for Change Streams. Follow README setup.');
  }
  const pusher = createPusher();
  await Message.init();
  stopStream = startMessageStream(pusher, streamFailed);
  server = app.listen(Number(process.env.PORT || 3003), '127.0.0.1');
  await once(server, 'listening');
  console.log(`EX3 backend listening at http://127.0.0.1:${server.address().port}`);
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => { void shutdown().catch(() => { process.exitCode = 1; }); });
  }
} catch (error) {
  console.error('EX3 backend startup failed', error.message);
  await shutdown(1);
}
