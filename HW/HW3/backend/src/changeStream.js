import { Message } from './models/Message.js';
import { createPusherClient } from './pusher.js';

export function startMessageChangeStream({
  model = Message,
  pusherClient = createPusherClient(),
  reconnectDelayMs = 2000,
} = {}) {
  let activeStream = null;
  let reconnectTimer = null;
  let stopped = false;

  function scheduleReconnect(err) {
    if (stopped) return;
    if (err?.code === 40573 || /replica set/i.test(err?.message || '')) {
      console.warn(
        'MongoDB Change Streams require a replica set; skipping reconnect on standalone instance.',
      );
      return;
    }
    if (reconnectTimer) return;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      if (!stopped) {
        openStream();
      }
    }, reconnectDelayMs);
  }

  function openStream() {
    if (stopped) return;
    const changeStream = model.watch([], { fullDocument: 'updateLookup' });
    activeStream = changeStream;

    changeStream.on('change', async (change) => {
      const { operationType, fullDocument } = change || {};
      if (!['insert', 'update'].includes(operationType)) return;
      if (!fullDocument?.roomId || !pusherClient) return;

      try {
        await pusherClient.trigger(
          `room-${fullDocument.roomId}`,
          'new-message',
          fullDocument,
        );
      } catch (err) {
        console.error('Failed to trigger Pusher event:', err);
      }
    });

    changeStream.on('error', async (err) => {
      if (activeStream === changeStream) {
        activeStream = null;
      }
      await changeStream.close().catch(() => {});
      scheduleReconnect(err);
    });
  }

  openStream();

  return {
    async stop() {
      stopped = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      if (activeStream) {
        const toClose = activeStream;
        activeStream = null;
        await toClose.close().catch(() => {});
      }
    },
  };
}
