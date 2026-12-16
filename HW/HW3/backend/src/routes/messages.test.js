import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { connectDatabase } from '../database.js';
import { Message } from '../models/Message.js';
import { createVerifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

describe('HW3 Express 5 Firebase Bearer Guard & Room Messages API', () => {
  let server;
  let baseUrl;
  const createdIds = [];

  const stubVerifier = async (token) => {
    if (token === 'valid-test-token') {
      return {
        uid: 'uid-test-001',
        email: 'reviewer@uit.edu.vn',
        name: 'Reviewer UIT',
      };
    }
    throw new Error('Invalid token');
  };

  before(async () => {
    await connectDatabase();
    await Message.init();

    const app = createApp({
      authMiddleware: createVerifyFirebaseToken(stubVerifier),
      corsOrigin: 'http://localhost:5173,https://hw3-demo.vercel.app',
    });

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
    if (createdIds.length > 0) {
      await Message.deleteMany({ _id: { $in: createdIds } });
    }
    await mongoose.disconnect();
  });

  it('returns HTTP 401 when Authorization Bearer token is missing or invalid', async () => {
    const missingRes = await fetch(
      `${baseUrl}/api/rooms/community-appeal-hub/messages`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'Unauthorized attempt' }),
      },
    );
    assert.equal(missingRes.status, 401);

    const invalidRes = await fetch(
      `${baseUrl}/api/rooms/community-appeal-hub/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer expired-or-invalid-token',
        },
        body: JSON.stringify({ text: 'Invalid token attempt' }),
      },
    );
    assert.equal(invalidRes.status, 401);
  });

  it('creates and lists room-scoped messages in lab05_hw3 when Bearer token is valid', async () => {
    const uniqueTextA = `Appeal verified ${Date.now()}`;
    const uniqueTextB = `Tactical note ${Date.now()}`;

    const postA = await fetch(
      `${baseUrl}/api/rooms/community-appeal-hub/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid-test-token',
        },
        body: JSON.stringify({ text: uniqueTextA }),
      },
    );
    assert.equal(postA.status, 201);
    const createdA = await postA.json();
    createdIds.push(createdA._id);
    assert.equal(createdA.roomId, 'community-appeal-hub');
    assert.equal(createdA.authorUid, 'uid-test-001');
    assert.equal(createdA.authorName, 'Reviewer UIT');

    const postB = await fetch(
      `${baseUrl}/api/rooms/hen-ho-nhung-khong-yeu/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid-test-token',
        },
        body: JSON.stringify({ text: uniqueTextB }),
      },
    );
    assert.equal(postB.status, 201);
    const createdB = await postB.json();
    createdIds.push(createdB._id);

    const listA = await fetch(
      `${baseUrl}/api/rooms/community-appeal-hub/messages`,
    );
    assert.equal(listA.status, 200);
    const messagesA = await listA.json();
    assert.ok(messagesA.some((m) => m._id === createdA._id));
    assert.ok(!messagesA.some((m) => m._id === createdB._id));
  });

  it('returns HTTP 400 for unknown roomId or empty message text', async () => {
    const badRoom = await fetch(`${baseUrl}/api/rooms/unknown-room/messages`);
    assert.equal(badRoom.status, 400);

    const emptyText = await fetch(
      `${baseUrl}/api/rooms/community-appeal-hub/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid-test-token',
        },
        body: JSON.stringify({ text: '   ' }),
      },
    );
    assert.equal(emptyText.status, 400);
  });

  it('responds to CORS preflight OPTIONS for allowed production origins', async () => {
    const preflight = await fetch(
      `${baseUrl}/api/rooms/community-appeal-hub/messages`,
      {
        method: 'OPTIONS',
        headers: {
          Origin: 'https://hw3-demo.vercel.app',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Content-Type, Authorization',
        },
      },
    );
    assert.equal(preflight.status, 204);
    assert.equal(
      preflight.headers.get('access-control-allow-origin'),
      'https://hw3-demo.vercel.app',
    );
    assert.ok(
      (preflight.headers.get('access-control-allow-headers') || '').includes(
        'Authorization',
      ),
    );

    const blocked = await fetch(
      `${baseUrl}/api/rooms/community-appeal-hub/messages`,
      {
        method: 'OPTIONS',
        headers: {
          Origin: 'https://untrusted.example.com',
          'Access-Control-Request-Method': 'POST',
        },
      },
    );
    assert.equal(blocked.headers.get('access-control-allow-origin'), null);
  });
});
