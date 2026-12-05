import assert from 'node:assert/strict';
import { after, before, test, mock } from 'node:test';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { app } from '../src/app.js';
import { Message } from '../src/models/Message.js';
import { firebaseAuth } from '../src/firebaseAdmin.js';
import { connectDatabase } from '../src/database.js';

const roomId = `test-${randomUUID()}`;
const ids = [];
let server;
let base;
let verifier;
before(async () => {
  await connectDatabase();
  assert.equal(mongoose.connection.name, 'lab05_ex3', 'EX3 tests must stay inside their own database');
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/api/v2/messages`;
  verifier = mock.method(firebaseAuth, 'verifyIdToken', async token => {
    if (token === 'valid') return { uid: 'verified-uid', name: 'Verified sender', role: 'moderator' };
    if (token === 'basic') return { uid: 'basic-uid' };
    if (token === 'unavailable') throw Object.assign(new Error('Unavailable'), { code: 'auth/configuration-unavailable' });
    throw Object.assign(new Error('Invalid token'), { code: 'auth/id-token-expired' });
  });
});
after(async () => {
  if (ids.length) await Message.deleteMany({ _id: { $in: ids } });
  verifier?.mock.restore();
  if (server) await new Promise(resolve => server.close(resolve));
  await mongoose.disconnect();
});
async function request({ token = 'valid', body, query = `?roomId=${roomId}` } = {}) {
  const response = await fetch(`${base}${query}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json();
  if (response.status === 201) ids.push(data._id);
  return { response, data };
}

test('missing and invalid tokens reject both reads and writes', async () => {
  for (const token of [null, 'expired']) {
    assert.equal((await request({ token })).response.status, 401);
    assert.equal((await request({ token, body: { roomId, text: 'Blocked' } })).response.status, 401);
  }
});
test('unconfigured Firebase fails closed', async () => {
  assert.equal((await request({ token: 'unavailable' })).response.status, 503);
});
test('schema validates required fields, types, limits and room format', () => {
  const valid = { text: 'Hello', roomId, senderUid: 'uid', senderName: 'Name', role: 'user' };
  assert.equal(new Message(valid).validateSync(), undefined);
  for (const field of Object.keys(valid)) {
    assert.ok(new Message({ ...valid, [field]: '' }).validateSync(), field);
  }
  for (const changes of [{ text: ' '.repeat(3) }, { text: 'x'.repeat(2001) }, { roomId: 'bad/channel' }, { role: 'owner' }]) {
    assert.ok(new Message({ ...valid, ...changes }).validateSync());
  }
});
test('POST stores verified identity and ignores forged fields', async () => {
  const { response, data } = await request({ body: {
    roomId, text: '  Demo message  ', senderUid: 'forged', senderName: 'Forged', role: 'admin', createdAt: '2000-01-01',
  } });
  assert.equal(response.status, 201);
  assert.equal(data.text, 'Demo message');
  assert.equal(data.senderUid, 'verified-uid');
  assert.equal(data.senderName, 'Verified sender');
  assert.equal(data.role, 'moderator');
  assert.ok(data.createdAt && data.updatedAt && mongoose.isValidObjectId(data._id));
  assert.notEqual(data.createdAt.slice(0, 4), '2000');
  assert.equal((await Message.findById(data._id)).senderUid, 'verified-uid');
});
test('identity without name or role uses server defaults', async () => {
  const { response, data } = await request({ token: 'basic', body: { roomId, text: 'Second' } });
  assert.equal(response.status, 201);
  assert.equal(data.role, 'user');
  assert.equal(data.senderName, 'basic-uid');
});
test('GET returns only requested room, chronological messages and stable IDs', async () => {
  const { response, data } = await request();
  assert.equal(response.status, 200);
  assert.deepEqual(data.map(message => message._id), ids);
  assert.ok(data.every(message => message.roomId === roomId));
  assert.deepEqual((await request({ query: `?roomId=${roomId}-empty` })).data, []);
});
test('GET validates required room query', async () => {
  for (const query of ['', '?roomId=bad/channel', '?roomId=a&roomId=b']) {
    assert.equal((await request({ query })).response.status, 400);
  }
});
test('POST rejects malformed text and room inputs', async () => {
  for (const body of [{}, { roomId, text: '' }, { roomId, text: 42 }, { roomId, text: 'x'.repeat(2001) }, { roomId: { $ne: '' }, text: 'Hello' }]) {
    assert.equal((await request({ body })).response.status, 400);
  }
});
test('database errors return a generic server error', async () => {
  const stub = mock.method(Message, 'find', () => { throw new Error('Private database details'); });
  try {
    const { response, data } = await request();
    assert.equal(response.status, 500);
    assert.equal(data.error, 'Unable to process message request');
  } finally { stub.mock.restore(); }
});
test('invalid JSON and oversized bodies have controlled responses', async () => {
  for (const [body, status] of [['{', 400], [JSON.stringify({ text: 'x'.repeat(17000) }), 413]]) {
    const response = await fetch(base, {
      method: 'POST',
      headers: { Authorization: 'Bearer valid', 'Content-Type': 'application/json' },
      body,
    });
    assert.equal(response.status, status);
    assert.equal(typeof (await response.json()).error, 'string');
  }
});
