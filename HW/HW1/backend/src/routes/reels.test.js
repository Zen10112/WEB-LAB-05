import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { connectDatabase } from '../database.js';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';

describe('HW1 Express 5 Reels & Idempotent Endorse API', () => {
  let server;
  let baseUrl;
  const createdReelIds = [];

  before(async () => {
    await connectDatabase();
    await EvidenceReel.init();
    await AppealSignature.init();

    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (createdReelIds.length > 0) {
      await AppealSignature.deleteMany({ reelId: { $in: createdReelIds } });
      await EvidenceReel.deleteMany({ _id: { $in: createdReelIds } });
    }
    await mongoose.disconnect();
  });

  async function createFixtureReel(overrides = {}) {
    const reel = await EvidenceReel.create({
      title: `Fixture Reel ${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      videoUrl: '/media/handcam-fixture.mp4',
      playerTag: 'Himass',
      tournamentStage: 'Grand Finals',
      fps: 60,
      verticalRecoilDeg: 1.48,
      syncOffsetMs: 5,
      banTimelineNote: 'Sept 23, 2026 — Test fixture timeline entry',
      ...overrides,
    });
    createdReelIds.push(reel._id);
    return reel;
  }

  it('GET /api/v2/reels returns reels with telemetry metadata', async () => {
    const reel = await createFixtureReel();
    const res = await fetch(`${baseUrl}/api/v2/reels`);
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.ok(Array.isArray(data));
    const found = data.find((item) => item._id === String(reel._id));
    assert.ok(found);
    assert.equal(found.fps, 60);
    assert.equal(found.verticalRecoilDeg, 1.48);
    assert.equal(found.syncOffsetMs, 5);
    assert.equal(found.endorsements, 0);
  });

  it('PATCH /api/v2/reels/:id/endorse increments atomically and returns 409 on duplicate voterHash', async () => {
    const reel = await createFixtureReel();
    const voterHash = `voter-dup-${Date.now()}`;

    const first = await fetch(`${baseUrl}/api/v2/reels/${reel._id}/endorse`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voterHash }),
    });
    assert.equal(first.status, 200);
    const firstBody = await first.json();
    assert.equal(firstBody.endorsements, 1);

    const duplicate = await fetch(`${baseUrl}/api/v2/reels/${reel._id}/endorse`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voterHash }),
    });
    assert.equal(duplicate.status, 409);

    const reloaded = await EvidenceReel.findById(reel._id);
    assert.equal(reloaded.endorsements, 1);
  });

  it('returns 400 for malformed ID or missing voterHash, and 404 for unknown reel ID', async () => {
    const badIdRes = await fetch(`${baseUrl}/api/v2/reels/not-an-id/endorse`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voterHash: 'voter-1' }),
    });
    assert.equal(badIdRes.status, 400);

    const reel = await createFixtureReel();
    const missingVoterRes = await fetch(`${baseUrl}/api/v2/reels/${reel._id}/endorse`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(missingVoterRes.status, 400);

    const unknownId = new mongoose.Types.ObjectId();
    const notFoundRes = await fetch(`${baseUrl}/api/v2/reels/${unknownId}/endorse`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voterHash: 'voter-404' }),
    });
    assert.equal(notFoundRes.status, 404);
    const notFoundBody = await notFoundRes.json();
    assert.equal(notFoundBody.error, 'Reel not found');
  });

  it('handles concurrent identical voterHash requests idempotently (1x 200, rest 409)', async () => {
    const reel = await createFixtureReel();
    const voterHash = `voter-race-same-${Date.now()}`;
    const total = 15;

    const responses = await Promise.all(
      Array.from({ length: total }, () =>
        fetch(`${baseUrl}/api/v2/reels/${reel._id}/endorse`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ voterHash }),
        }),
      ),
    );

    const okCount = responses.filter((r) => r.status === 200).length;
    const conflictCount = responses.filter((r) => r.status === 409).length;
    assert.equal(okCount, 1);
    assert.equal(conflictCount, total - 1);

    const reloaded = await EvidenceReel.findById(reel._id);
    assert.equal(reloaded.endorsements, 1);
  });

  it('handles concurrent distinct voterHash requests atomically without lost updates', async () => {
    const reel = await createFixtureReel();
    const total = 25;
    const prefix = `voter-race-distinct-${Date.now()}`;

    const responses = await Promise.all(
      Array.from({ length: total }, (_, idx) =>
        fetch(`${baseUrl}/api/v2/reels/${reel._id}/endorse`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ voterHash: `${prefix}-${idx}` }),
        }),
      ),
    );

    const okCount = responses.filter((r) => r.status === 200).length;
    assert.equal(okCount, total);

    const reloaded = await EvidenceReel.findById(reel._id);
    assert.equal(reloaded.endorsements, total);
  });
});
