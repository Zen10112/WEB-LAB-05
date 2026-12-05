import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firebaseAuth } from '../src/firebaseAdmin.js';

test('real Admin wrapper rejects missing server credentials before verification', async () => {
  const keys = ['FIREBASE_PROJECT_ID', 'FIREBASE_CLIENT_EMAIL', 'FIREBASE_PRIVATE_KEY'];
  const saved = keys.map(key => process.env[key]);
  try {
    keys.forEach(key => delete process.env[key]);
    await assert.rejects(firebaseAuth.verifyIdToken('not-a-real-token'), {
      code: 'auth/configuration-unavailable',
    });
  } finally {
    keys.forEach((key, index) => {
      if (saved[index] === undefined) delete process.env[key];
      else process.env[key] = saved[index];
    });
  }
});
