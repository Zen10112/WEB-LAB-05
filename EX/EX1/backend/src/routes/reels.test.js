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

test('unknown routes return JSON 404', async () => {
  for (const [path, method] of [['/missing', 'GET'], ['/api/v2/reels/000000000000000000000101/unknown', 'PATCH']]) {
    const response = await fetch(`${baseUrl}${path}`, { method });
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: 'Route not found' });
  }
});

test('endorse increments once, returns the updated reel, and uses the slide update contract', async context => {
  const fixture = await Reel.create({ title: 'Test-only endorsement fixture', videoUrl: '/test.webm', endorsements: 7 });
  const original = Reel.findByIdAndUpdate;
  const stub = context.mock.method(Reel, 'findByIdAndUpdate', function (...args) {
    return original.apply(this, args);
  });
  try {
    const response = await fetch(`${baseUrl}/api/v2/reels/${fixture.id}/endorse`, { method: 'PATCH' });
    assert.equal(response.status, 200);
    const updated = await response.json();
    assert.equal(updated._id, fixture.id);
    assert.equal(updated.title, fixture.title);
    assert.equal(updated.endorsements, 8);
    assert.equal((await Reel.findById(fixture.id)).endorsements, 8);
    assert.deepEqual(stub.mock.calls[0].arguments, [
      fixture.id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true },
    ]);
  } finally {
    stub.mock.restore();
    await Reel.deleteOne({ _id: fixture._id });
  }
});

test('endorse rejects malformed IDs with 400', async () => {
  for (const id of ['not-an-id', '00000000000000000000101', 'zzzzzzzzzzzzzzzzzzzzzzzz']) {
    const response = await fetch(`${baseUrl}/api/v2/reels/${id}/endorse`, { method: 'PATCH' });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: 'Invalid reel ID' });
  }
});

test('endorse returns the slide 404 response for a valid missing ID without inserting it', async () => {
  const id = new mongoose.Types.ObjectId().toHexString();
  const response = await fetch(`${baseUrl}/api/v2/reels/${id}/endorse`, { method: 'PATCH' });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'Reel not found' });
  assert.equal(await Reel.exists({ _id: id }), null);
});

test('endorse forwards database errors without exposing diagnostics', async context => {
  const stub = context.mock.method(Reel, 'findByIdAndUpdate', async () => {
    throw new Error('Private database diagnostic');
  });
  try {
    const id = new mongoose.Types.ObjectId().toHexString();
    const response = await fetch(`${baseUrl}/api/v2/reels/${id}/endorse`, { method: 'PATCH' });
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: 'Internal server error' });
  } finally {
    stub.mock.restore();
  }
});

test('50 concurrent HTTP endorsements produce 50 persisted increments', async context => {
  const fixture = await Reel.create({ title: 'Test-only concurrency fixture', videoUrl: '/test.webm', endorsements: 7 });
  try {
    const baseline = (await Reel.findById(fixture.id)).endorsements;
    const requestCount = 50;
    const outcomes = await Promise.allSettled(Array.from({ length: requestCount }, async () => {
      const response = await fetch(`${baseUrl}/api/v2/reels/${fixture.id}/endorse`, { method: 'PATCH' });
      return { status: response.status, body: await response.json() };
    }));
    const successes = outcomes.filter(result => result.status === 'fulfilled' && result.value.status === 200);
    const failures = requestCount - successes.length;
    const finalCount = (await Reel.findById(fixture.id)).endorsements;
    context.diagnostic(`MongoDB lab05_ex1 stress: baseline=${baseline}, requests=${requestCount}, successes=${successes.length}, failures=${failures}, final=${finalCount}, delta=${finalCount - baseline}`);
    assert.equal(failures, 0);
    assert.equal(finalCount, baseline + requestCount);
    const returnedCounts = successes.map(result => result.value.body.endorsements).sort((a, b) => a - b);
    assert.deepEqual(returnedCounts, Array.from({ length: requestCount }, (_, index) => baseline + index + 1));
  } finally {
    const removed = await Reel.deleteOne({ _id: fixture._id });
    assert.equal(removed.deletedCount, 1);
  }
});
