import { createApp } from './app.js';
import { connectDatabase } from './database.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { AppealSignature } from './models/AppealSignature.js';

const PORT = Number(process.env.PORT) || 3001;

async function start() {
  await connectDatabase();
  await Promise.all([EvidenceReel.init(), AppealSignature.init()]);
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`HW1 backend listening on http://127.0.0.1:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start HW1 backend:', err);
  process.exit(1);
});
