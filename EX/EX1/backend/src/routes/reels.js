import { Router } from 'express';
import mongoose from 'mongoose';
import { Reel } from '../models/Reel.js';

export const reelsRouter = Router();

reelsRouter.get('/', async (req, res) => {
  const reels = await Reel.find().sort({ _id: 1 }).lean();
  res.json(reels);
});

reelsRouter.patch('/:id/endorse', async (req, res, next) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ error: 'Invalid reel ID' });
  }

  try {
    const updated = await Reel.findByIdAndUpdate(
      req.params.id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true },
    );
    if (!updated) {
      return res.status(404).json({ error: 'Reel not found' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});
