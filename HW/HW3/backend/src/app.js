import express from 'express';
import { createMessagesRouter } from './routes/messages.js';

export function createApp({ authMiddleware } = {}) {
  const app = express();

  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'lab05-hw3-backend' });
  });

  app.use(createMessagesRouter({ authMiddleware }));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    const message = status >= 500 ? 'Internal server error' : err.message;
    res.status(status).json({ error: message });
  });

  return app;
}
