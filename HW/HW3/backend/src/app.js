import express from 'express';
import { createMessagesRouter } from './routes/messages.js';

function parseAllowedOrigins(rawOrigin = process.env.CORS_ORIGIN || '') {
  return rawOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function createApp({ authMiddleware, corsOrigin } = {}) {
  const app = express();
  const allowedOrigins = parseAllowedOrigins(corsOrigin);

  app.use((req, res, next) => {
    const requestOrigin = req.get('origin');
    if (requestOrigin && (allowedOrigins.length === 0 || allowedOrigins.includes(requestOrigin))) {
      res.setHeader('Access-Control-Allow-Origin', requestOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }

    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    return next();
  });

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
