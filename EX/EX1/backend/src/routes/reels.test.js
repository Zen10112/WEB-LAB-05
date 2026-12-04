import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { app } from '../app.js';
import { connectDatabase } from '../database.js';
import { Reel } from '../models/Reel.js';
import { demoReels } from '../data/demoReels.js';
import { seedReels } from '../seed.js';

let server;
let baseUrl;

before(async () => {
  await connectDatabase();
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  await mongoose.disconnect();
});

test('connects to lab05_ex1 and seed is idempotent while preserving existing records', async () => {
  assert.equal(mongoose.connection.name, 'lab05_ex1');
  const existing = await Reel.find().sort({ _id: 1 }).lean();
  await seedReels();
  for (const document of existing) {
    assert.deepEqual(await Reel.findById(document._id).lean(), document);
  }
  const firstRun = await Reel.find().sort({ _id: 1 }).lean();
  await seedReels();
  assert.deepEqual(await Reel.find().sort({ _id: 1 }).lean(), firstRun);
  const ids = demoReels.map(reel => reel._id);
  assert.equal(await Reel.countDocuments({ _id: { $in: ids } }), 3);
});

test('GET /api/v2/reels returns the database records with numeric counts and stable IDs', async () => {
  const response = await fetch(`${baseUrl}/api/v2/reels`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /application\/json/);
  const records = await response.json();
  const expected = JSON.parse(JSON.stringify(await Reel.find().sort({ _id: 1 }).lean()));
  assert.deepEqual(records, expected);
  assert.equal(new Set(records.map(reel => reel._id)).size, records.length);
  for (const sample of demoReels) {
    const saved = records.find(reel => reel._id === sample._id);
    assert.ok(saved);
    assert.equal(typeof saved.endorsements, 'number');
    assert.equal(saved.title, sample.title);
  }
});

test('Express 5 forwards rejected handlers to a JSON error response', async context => {
  const stub = context.mock.method(Reel, 'find', () => { throw new Error('Private database diagnostic'); });
  try {
    const response = await fetch(`${baseUrl}/api/v2/reels`);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: 'Internal server error' });
  } finally {
    stub.mock.restore();
  }
});

test('unknown routes and the pending endorsement endpoint return JSON 404', async () => {
  for (const [path, method] of [['/missing', 'GET'], ['/api/v2/reels/000000000000000000000101/endorse', 'PATCH']]) {
    const response = await fetch(`${baseUrl}${path}`, { method });
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: 'Route not found' });
  }
});
