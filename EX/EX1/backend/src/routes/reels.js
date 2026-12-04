import { Router } from 'express';
import { Reel } from '../models/Reel.js';

export const reelsRouter = Router();

reelsRouter.get('/', async (req, res) => {
  const reels = await Reel.find().sort({ _id: 1 }).lean();
  res.json(reels);
});
