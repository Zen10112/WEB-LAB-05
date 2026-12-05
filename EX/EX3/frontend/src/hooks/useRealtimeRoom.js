import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Pusher from 'pusher-js';

export function useRealtimeRoom(roomId, onMessage) {
  const callbackRef = useRef(onMessage);
  const [connection, setConnection] = useState({ status: 'unconfigured', revision: 0 });

  // Update the committed callback independently of the connection lifecycle.
  useLayoutEffect(() => {
    callbackRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER;
    if (!roomId || !key || !cluster) {
      setConnection({ status: 'unconfigured', revision: 0 });
      return;
    }
    setConnection({ status: 'connecting', revision: 0 });

    const client = new Pusher(key, { cluster });
    const channelName = `room-${roomId}`;
    const channel = client.subscribe(channelName);
    let active = true;

    channel.bind('chat-message', message => {
      if (active) callbackRef.current(message);
    });
    channel.bind('pusher:subscription_succeeded', () => {
      if (active) setConnection(previous => ({ status: 'connected', revision: previous.revision + 1 }));
    });
    channel.bind('pusher:subscription_error', () => {
      if (active) setConnection(previous => ({ ...previous, status: 'error' }));
    });
    const handleState = ({ current }) => {
      if (active && current !== 'connected') {
        setConnection(previous => ({ ...previous, status: current === 'connecting' ? 'connecting' : 'error' }));
      }
    };
    client.connection.bind('state_change', handleState);

    return () => {
      active = false;
      channel.unbind_all();
      client.connection.unbind('state_change', handleState);
      client.unsubscribe(channelName);
      client.disconnect();
    };
  }, [roomId]);
  return connection;
}
