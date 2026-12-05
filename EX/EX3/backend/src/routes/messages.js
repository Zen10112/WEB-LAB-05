import { Router } from 'express';
import { Message, messageRoles, roomIdPattern } from '../models/Message.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const messagesRouter = Router();
messagesRouter.use(requireAuth);

function validRoom(roomId) {
  return typeof roomId === 'string' && roomIdPattern.test(roomId);
}

messagesRouter.get('/', async (req, res) => {
  if (!validRoom(req.query.roomId)) return res.status(400).json({ error: 'A valid roomId is required' });
  const messages = await Message.find({ roomId: req.query.roomId }).sort({ createdAt: 1, _id: 1 }).lean();
  res.json(messages);
});

messagesRouter.post('/', async (req, res) => {
  const { roomId, text } = req.body || {};
  if (!validRoom(roomId) || typeof text !== 'string' || !text.trim() || text.trim().length > 2000) {
    return res.status(400).json({ error: 'Valid roomId and text (1–2000 characters) are required' });
  }
  const message = await Message.create({
    roomId,
    text,
    senderUid: req.user.uid,
    senderName: req.user.name?.trim() || req.user.uid,
    role: messageRoles.includes(req.user.role) ? req.user.role : 'user',
  });
  res.status(201).json(message);
});
