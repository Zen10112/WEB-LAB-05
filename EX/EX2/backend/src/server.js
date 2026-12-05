import { once } from 'node:events';
import mongoose from 'mongoose';
import { app } from './app.js';
import { connectDatabase } from './database.js';

try {
  await connectDatabase();
  const server = app.listen(Number(process.env.PORT || 3002), '127.0.0.1');
  await once(server, 'listening');
  console.log(`EX2 backend listening at http://127.0.0.1:${server.address().port}`);
} catch (error) {
  console.error('EX2 backend startup failed', error.message);
  process.exitCode = 1;
  await mongoose.disconnect();
}
