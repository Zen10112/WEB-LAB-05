import { useEffect, useRef } from 'react';
import Pusher from 'pusher-js';
import { useAppDispatch } from '../context/AppProvider.jsx';

export function useRealtimeRoom(roomId, options = {}) {
  const dispatch = useAppDispatch();
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const PusherCtor = optionsRef.current.PusherClass || Pusher;
    const env = optionsRef.current.env || import.meta.env;
    const pusherKey = env?.VITE_PUSHER_KEY;
    const pusherCluster = env?.VITE_PUSHER_CLUSTER;

    if (!roomId || !pusherKey || !pusherCluster) {
      return undefined;
    }

    const pusher = new PusherCtor(pusherKey, {
      cluster: pusherCluster,
    });
    const channelName = `room-${roomId}`;
    const channel = pusher.subscribe(channelName);

    channel.bind('new-message', (data) => {
      dispatch({ type: 'APPEND_MESSAGE', payload: data });
    });

    // Mandatory teardown: prevents WebSocket accumulation across room switches & unmounts
    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]); // NO [messages] state array
}
