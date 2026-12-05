import { StrictMode, useState } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useRealtimeRoom } from './useRealtimeRoom.js';

const sdk = vi.hoisted(() => ({ clients: [] }));
vi.mock('pusher-js', () => ({
  default: vi.fn(function (key, options) {
    this.key = key;
    this.connection = { bind: vi.fn(), unbind: vi.fn() };
    this.options = options;
    this.channel = { bind: vi.fn(), unbind_all: vi.fn() };
    this.subscribe = vi.fn(() => this.channel);
    this.unsubscribe = vi.fn();
    this.disconnect = vi.fn();
    sdk.clients.push(this);
  }),
}));

beforeEach(() => {
  sdk.clients.length = 0;
  vi.stubEnv('VITE_PUSHER_KEY', 'test-key');
  vi.stubEnv('VITE_PUSHER_CLUSTER', 'ap1');
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

function handler(client) {
  return client.channel.bind.mock.calls[0][1];
}

test('reads env config and subscribes/binds the slide channel and event', () => {
  const callback = vi.fn();
  renderHook(() => useRealtimeRoom('general', callback));
  const client = sdk.clients[0];
  expect(client.key).toBe('test-key');
  expect(client.options).toEqual({ cluster: 'ap1' });
  expect(client.subscribe).toHaveBeenCalledWith('room-general');
  expect(client.channel.bind).toHaveBeenCalledWith('chat-message', expect.any(Function));
  act(() => handler(client)({ _id: '1', text: 'Hello' }));
  expect(callback).toHaveBeenCalledWith({ _id: '1', text: 'Hello' });
});

test('callback changes use the latest callback without a new connection', () => {
  const first = vi.fn();
  const second = vi.fn();
  const { rerender } = renderHook(({ callback }) => useRealtimeRoom('general', callback), {
    initialProps: { callback: first },
  });
  rerender({ callback: second });
  act(() => handler(sdk.clients[0])('latest'));
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledWith('latest');
  expect(sdk.clients).toHaveLength(1);
});

test('15 messages and state rerenders retain one client and subscription', () => {
  const { result } = renderHook(() => {
    const [messages, setMessages] = useState([]);
    useRealtimeRoom('general', message => setMessages(previous => [...previous, message]));
    return messages;
  });
  for (let index = 0; index < 15; index += 1) {
    act(() => handler(sdk.clients[0])({ _id: String(index) }));
  }
  expect(result.current).toHaveLength(15);
  expect(sdk.clients).toHaveLength(1);
  expect(sdk.clients[0].subscribe).toHaveBeenCalledTimes(1);
});

test('room changes clean up the old room, and ignore its queued events', () => {
  const callback = vi.fn();
  const { rerender, unmount } = renderHook(({ room }) => useRealtimeRoom(room, callback), {
    initialProps: { room: 'first' },
  });
  const first = sdk.clients[0];
  rerender({ room: 'second' });
  expect(first.channel.unbind_all).toHaveBeenCalledTimes(1);
  expect(first.unsubscribe).toHaveBeenCalledWith('room-first');
  expect(first.disconnect).toHaveBeenCalledTimes(1);
  act(() => handler(first)('obsolete'));
  expect(callback).not.toHaveBeenCalled();
  expect(sdk.clients[1].subscribe).toHaveBeenCalledWith('room-second');
  unmount();
  expect(sdk.clients[1].channel.unbind_all).toHaveBeenCalledTimes(1);
  expect(sdk.clients[1].unsubscribe).toHaveBeenCalledWith('room-second');
  expect(sdk.clients[1].disconnect).toHaveBeenCalledTimes(1);
});

test('StrictMode disposes its initial client and closes the remaining client on unmount', () => {
  const { unmount } = renderHook(() => useRealtimeRoom('general', vi.fn()), { wrapper: StrictMode });
  expect(sdk.clients).toHaveLength(2);
  expect(sdk.clients[0].disconnect).toHaveBeenCalledTimes(1);
  expect(sdk.clients[1].disconnect).not.toHaveBeenCalled();
  unmount();
  expect(sdk.clients[1].disconnect).toHaveBeenCalledTimes(1);
});

test('empty room or missing config creates no client', () => {
  const { unmount } = renderHook(() => useRealtimeRoom('', vi.fn()));
  unmount();
  vi.stubEnv('VITE_PUSHER_KEY', '');
  renderHook(() => useRealtimeRoom('general', vi.fn()));
  expect(sdk.clients).toHaveLength(0);
});
