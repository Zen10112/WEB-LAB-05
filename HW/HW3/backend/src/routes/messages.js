import { Router } from 'express';
import { ALLOWED_ROOMS, Message } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

export function createMessagesRouter({
  authMiddleware = verifyFirebaseToken,
} = {}) {
  const router = Router();

  router.get('/api/rooms/:roomId/messages', async (req, res) => {
    const { roomId } = req.params;
    if (!ALLOWED_ROOMS.includes(roomId)) {
      return res.status(400).json({ error: 'Invalid roomId' });
    }

    const messages = await Message.find({ roomId })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();

    return res.status(200).json(messages);
  });

  router.post(
    '/api/rooms/:roomId/messages',
    authMiddleware,
    async (req, res) => {
      const { roomId } = req.params;
      if (!ALLOWED_ROOMS.includes(roomId)) {
        return res.status(400).json({ error: 'Invalid roomId' });
      }

      const rawText = req.body?.text;
      const text = typeof rawText === 'string' ? rawText.trim() : '';
      if (!text || text.length > 1000) {
        return res
          .status(400)
          .json({ error: 'Message text must be between 1 and 1000 characters' });
      }

      const created = await Message.create({
        roomId,
        text,
        authorUid: req.user.uid,
        authorName: req.user.name || req.user.email || 'Member',
        authorEmail: req.user.email || '',
      });

      return res.status(201).json(created);
    },
  );

  return router;
}
