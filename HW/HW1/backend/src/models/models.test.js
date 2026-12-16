import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDatabase } from '../database.js';
import { EvidenceReel } from './EvidenceReel.js';
import { AppealSignature } from './AppealSignature.js';

describe('HW1 Mongoose 8 Models Contract', () => {
  const createdReelIds = [];

  before(async () => {
    await connectDatabase();
    await EvidenceReel.init();
    await AppealSignature.init();
  });

  after(async () => {
    if (createdReelIds.length > 0) {
      await AppealSignature.deleteMany({ reelId: { $in: createdReelIds } });
      await EvidenceReel.deleteMany({ _id: { $in: createdReelIds } });
    }
    await mongoose.disconnect();
  });

  it('defines EvidenceReel with telemetry fields, numeric endorsements, timestamps, and compound index', () => {
    const indexes = EvidenceReel.schema.indexes();
    const hasCompoundIndex = indexes.some(
      ([fields]) => fields.createdAt === -1 && fields.endorsements === -1,
    );
    assert.equal(hasCompoundIndex, true);
    assert.equal(EvidenceReel.schema.options.timestamps, true);

    const doc = new EvidenceReel({
      title: 'Test Handcam Clip',
      videoUrl: '/media/test.mp4',
      playerTag: 'Himass',
      tournamentStage: 'Group Stage',
      verticalRecoilDeg: 1.42,
      syncOffsetMs: 4,
    });
    const validationError = doc.validateSync();
    assert.equal(validationError, undefined);
    assert.equal(doc.fps, 60);
    assert.equal(doc.endorsements, 0);
  });

  it('rejects negative endorsements on EvidenceReel', () => {
    const doc = new EvidenceReel({
      title: 'Negative Endorsements',
      videoUrl: '/media/test.mp4',
      playerTag: 'TanVuu',
      tournamentStage: 'Finals',
      verticalRecoilDeg: 1.1,
      syncOffsetMs: 2,
      endorsements: -1,
    });
    const err = doc.validateSync();
    assert.ok(err?.errors?.endorsements);
  });

  it('enforces compound unique index { reelId, voterHash } on AppealSignature (E11000)', async () => {
    const reel = await EvidenceReel.create({
      title: 'Fixture Unique Signature',
      videoUrl: '/media/fixture.mp4',
      playerTag: 'Himass',
      tournamentStage: 'Playoffs',
      fps: 60,
      verticalRecoilDeg: 1.35,
      syncOffsetMs: 3,
    });
    createdReelIds.push(reel._id);

    const voterHash = `voter-unique-${Date.now()}`;
    await AppealSignature.create({ reelId: reel._id, voterHash });

    await assert.rejects(
      () => AppealSignature.create({ reelId: reel._id, voterHash }),
      (err) => err?.code === 11000,
    );
  });
});
