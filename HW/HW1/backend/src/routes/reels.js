import { Router } from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';

export const reelsRouter = Router();

reelsRouter.get('/api/v2/reels', async (req, res) => {
  const filter = {};
  if (typeof req.query.playerTag === 'string' && req.query.playerTag.trim()) {
    filter.playerTag = req.query.playerTag.trim();
  }
  if (
    typeof req.query.tournamentStage === 'string' &&
    req.query.tournamentStage.trim()
  ) {
    filter.tournamentStage = req.query.tournamentStage.trim();
  }

  const reels = await EvidenceReel.find(filter)
    .sort({ createdAt: -1, endorsements: -1 })
    .lean();

  res.status(200).json(reels);
});

reelsRouter.patch('/api/v2/reels/:id/endorse', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid reel ID' });
  }

  const rawVoterHash = req.body?.voterHash ?? req.get('x-voter-hash');
  const voterHash = typeof rawVoterHash === 'string' ? rawVoterHash.trim() : '';
  if (!voterHash) {
    return res.status(400).json({ error: 'voterHash is required' });
  }

  const exists = await EvidenceReel.exists({ _id: id });
  if (!exists) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  try {
    await AppealSignature.create({ reelId: id, voterHash });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'Duplicate appeal signature' });
    }
    throw err;
  }

  const updated = await EvidenceReel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true },
  );

  if (!updated) {
    await AppealSignature.deleteOne({ reelId: id, voterHash });
    return res.status(404).json({ error: 'Reel not found' });
  }

  return res.status(200).json(updated);
});
