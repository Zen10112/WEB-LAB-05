import { useEffect, useLayoutEffect, useRef } from 'react';
import Pusher from 'pusher-js';

export function useRealtimeRoom(roomId, onMessage) {
  const callbackRef = useRef(onMessage);

  // Update the committed callback independently of the connection lifecycle.
  useLayoutEffect(() => {
    callbackRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER;
    if (!roomId || !key || !cluster) return;

    const client = new Pusher(key, { cluster });
    const channelName = `room-${roomId}`;
    const channel = client.subscribe(channelName);
    let active = true;

    channel.bind('chat-message', message => {
      if (active) callbackRef.current(message);
    });

    return () => {
      active = false;
      channel.unbind_all();
      client.unsubscribe(channelName);
      client.disconnect();
    };
  }, [roomId]);
}
