import { createApp } from './app.js';
import { connectDatabase } from './database.js';
import { Message } from './models/Message.js';

const PORT = Number(process.env.PORT) || 3001;

async function start() {
  await connectDatabase();
  await Message.init();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`HW3 backend listening on http://127.0.0.1:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start HW3 backend:', err);
  process.exit(1);
});
