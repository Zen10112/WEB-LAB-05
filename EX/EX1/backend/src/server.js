import { once } from 'node:events';
import mongoose from 'mongoose';
import { app } from './app.js';
import { connectDatabase } from './database.js';

const port = Number(process.env.PORT || 3001);

try {
  await connectDatabase();
  const server = app.listen(port, '127.0.0.1');
  await once(server, 'listening');
  console.log(`EX1 backend listening at http://127.0.0.1:${server.address().port}`);
} catch (error) {
  console.error('EX1 backend startup failed', error.message);
  process.exitCode = 1;
  await mongoose.disconnect();
}
