import mongoose from 'mongoose';

const evidenceReelSchema = new mongoose.Schema(
  {
    caseCode: { type: String, trim: true },
    title: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    playerTag: { type: String, required: true, enum: ['Himass', 'TanVuu'] },
    tournamentStage: { type: String, required: true, trim: true },
    fps: { type: Number, required: true, default: 60 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true, default: 0 },
    endorsements: { type: Number, default: 0, min: 0 },
    banDate: { type: String, default: '2026-09-23', trim: true },
    banTimelineNote: { type: String, default: '', trim: true },
  },
  { timestamps: true },
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export const EvidenceReel =
  mongoose.models.EvidenceReel || mongoose.model('EvidenceReel', evidenceReelSchema);
