import express from 'express';
import { messagesRouter } from './routes/messages.js';

export const app = express();
app.use(express.json({ limit: '16kb' }));
app.use('/api/v2/messages', messagesRouter);
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Message request is too large' });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
  if (error.name === 'ValidationError') return res.status(400).json({ error: 'Invalid message fields' });
  res.status(500).json({ error: 'Unable to process message request' });
});
