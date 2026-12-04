import express from 'express';
import { reelsRouter } from './routes/reels.js';

export const app = express();
app.use(express.json());
app.use('/api/v2/reels', reelsRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((error, req, res, next) => {
  const status = error.type === 'entity.parse.failed' ? 400 : 500;
  const message = status === 400 ? 'Invalid JSON' : 'Internal server error';
  res.status(status).json({ error: message });
});
