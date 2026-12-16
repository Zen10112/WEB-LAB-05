import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { startMessageChangeStream } from './changeStream.js';

describe('HW3 Scoped MongoDB Change Streams -> Pusher', () => {
  it('broadcasts insert/update mutations to room-${roomId}, ignores delete, and reconnects on error', async () => {
    const streams = [];
    const triggerCalls = [];

    const mockModel = {
      watch(pipeline, options) {
        const stream = new EventEmitter();
        stream.pipeline = pipeline;
        stream.options = options;
        stream.closed = false;
        stream.close = async () => {
          stream.closed = true;
        };
        streams.push(stream);
        return stream;
      },
    };

    const mockPusher = {
      async trigger(channel, event, payload) {
        triggerCalls.push({ channel, event, payload });
      },
    };

    const controller = startMessageChangeStream({
      model: mockModel,
      pusherClient: mockPusher,
      reconnectDelayMs: 20,
    });

    assert.equal(streams.length, 1);
    assert.equal(streams[0].options.fullDocument, 'updateLookup');

    // Insert in room A
    streams[0].emit('change', {
      operationType: 'insert',
      fullDocument: {
        _id: 'm1',
        roomId: 'community-appeal-hub',
        text: 'Evidence verified',
      },
    });

    // Update in room B
    streams[0].emit('change', {
      operationType: 'update',
      fullDocument: {
        _id: 'm2',
        roomId: 'hen-ho-nhung-khong-yeu',
        text: 'Tactical update',
      },
    });

    // Delete should be ignored
    streams[0].emit('change', {
      operationType: 'delete',
      documentKey: { _id: 'm2' },
    });

    await new Promise((r) => setTimeout(r, 15));

    assert.equal(triggerCalls.length, 2);
    assert.equal(triggerCalls[0].channel, 'room-community-appeal-hub');
    assert.equal(triggerCalls[0].event, 'new-message');
    assert.equal(triggerCalls[1].channel, 'room-hen-ho-nhung-khong-yeu');
    assert.equal(triggerCalls[1].event, 'new-message');

    // Trigger error -> must reconnect
    streams[0].emit('error', new Error('Transient network drop'));
    await new Promise((r) => setTimeout(r, 50));

    assert.equal(streams.length, 2);
    assert.equal(streams[0].closed, true);

    await controller.stop();
    assert.equal(streams[1].closed, true);
  });
});
