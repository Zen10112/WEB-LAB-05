import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { setImmediate } from 'node:timers/promises';
import { test, mock } from 'node:test';
import { Message } from '../src/models/Message.js';
import { startMessageStream } from '../server/changeStream.js';

test('insert pipeline broadcasts exact payload once and closes on shutdown', async () => {
  const stream = new EventEmitter();
  stream.close = mock.fn(async () => {});
  const watch = mock.method(Message, 'watch', () => stream);
  const trigger = mock.fn(async () => {});
  const errors = [];
  try {
    const stop = startMessageStream({ trigger }, error => errors.push(error));
    assert.deepEqual(watch.mock.calls[0].arguments, [[{ $match: { operationType: 'insert' } }]]);
    const doc = { _id: { toString: () => 'message-id' }, roomId: 'general', text: 'Demo', senderName: 'Student', createdAt: new Date() };
    stream.emit('change', { operationType: 'insert', fullDocument: doc });
    stream.emit('change', { operationType: 'insert', fullDocument: doc });
    stream.emit('change', { operationType: 'update', fullDocument: doc });
    await setImmediate();
    assert.equal(trigger.mock.callCount(), 1);
    assert.deepEqual(trigger.mock.calls[0].arguments, ['room-general', 'chat-message', {
      _id: 'message-id', text: 'Demo', senderName: 'Student', createdAt: doc.createdAt,
    }]);
    await stop();
    await stop();
    assert.equal(stream.close.mock.callCount(), 1);
    assert.deepEqual(errors, []);
  } finally { watch.mock.restore(); }
});

for (const failure of ['stream', 'trigger', 'close']) {
  test(`${failure} failure is reported and closes the stream without unhandled rejection`, async () => {
    const stream = new EventEmitter();
    stream.close = mock.fn(async () => {});
    const watch = mock.method(Message, 'watch', () => stream);
    const error = new Error('Simulated service failure');
    const errors = [];
    try {
      const stop = startMessageStream({ trigger: async () => { throw error; } }, error => errors.push(error));
      if (failure === 'stream') stream.emit('error', error);
      else if (failure === 'close') stream.emit('close');
      else stream.emit('change', { operationType: 'insert', fullDocument: { _id: '1', roomId: 'general' } });
      await setImmediate();
      assert.equal(errors.length, 1);
      await stop();
      assert.equal(stream.close.mock.callCount(), 1);
    } finally { watch.mock.restore(); }
  });
}
