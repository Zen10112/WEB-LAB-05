import { createApp } from './app.js';
import { connectDatabase } from './database.js';
import { Message } from './models/Message.js';
import { startMessageChangeStream } from './changeStream.js';

const PORT = Number(process.env.PORT) || 3001;

async function start() {
  await connectDatabase();
  await Message.init();
  const streamController = startMessageChangeStream();
  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`HW3 backend listening on http://127.0.0.1:${PORT}`);
  });

  const shutdown = async () => {
    await streamController.stop();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start HW3 backend:', err);
  process.exit(1);
});
