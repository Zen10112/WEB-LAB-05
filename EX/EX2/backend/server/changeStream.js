import { Message } from '../src/models/Message.js';

export function startMessageStream(pusher, onError) {
  const messageStream = Message.watch([{ $match: { operationType: 'insert' } }]);
  const published = new Set();
  let stopped = false;
  let closing;
  let queue = Promise.resolve();

  function stop() {
    stopped = true;
    closing ??= Promise.resolve().then(() => messageStream.close());
    return closing;
  }

  function fail(error) {
    if (stopped) return;
    void stop().catch(() => {});
    onError(error);
  }

  messageStream.on('change', change => {
    queue = queue.then(async () => {
      if (stopped || change.operationType !== 'insert') return;
      const doc = change.fullDocument;
      const id = doc._id.toString();
      if (published.has(id)) return;
      await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
        _id: id,
        text: doc.text,
        senderName: doc.senderName,
        createdAt: doc.createdAt,
      });
      published.add(id);
      // Bounded replay guard; clients also merge all deliveries by document ID.
      if (published.size > 1000) published.delete(published.values().next().value);
    }).catch(fail);
  });
  messageStream.on('error', fail);
  messageStream.on('close', () => fail(new Error('Message Change Stream closed unexpectedly')));
  return stop;
}
