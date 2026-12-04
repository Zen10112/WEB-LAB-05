import mongoose from 'mongoose';

const reelSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  videoUrl: { type: String, required: true },
  posterUrl: { type: String, default: '' },
  description: { type: String, default: '' },
  label: { type: String, default: '' },
  endorsements: { type: Number, default: 0, min: 0 },
});

export const Reel = mongoose.model('Reel', reelSchema);
