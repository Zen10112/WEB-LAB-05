import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AppProvider, useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import { useRealtimeRoom } from './useRealtimeRoom.js';

function createMockPusherClass() {
  const instances = [];

  class MockPusher {
    constructor(key, options) {
      this.key = key;
      this.options = options;
      this.channels = new Map();
      this.unsubscribe = vi.fn();
      this.disconnect = vi.fn();
      instances.push(this);
    }

    subscribe(channelName) {
      const listeners = new Map();
      const channel = {
        name: channelName,
        bind: vi.fn((event, cb) => {
          listeners.set(event, cb);
        }),
        unbind_all: vi.fn(() => {
          listeners.clear();
        }),
        emit(event, payload) {
          const fn = listeners.get(event);
          if (fn) fn(payload);
        },
      };
      this.channels.set(channelName, channel);
      return channel;
    }
  }

  return { MockPusher, instances };
}

function RealtimeProbe({ PusherClass }) {
  const { activeRoom, messagesByRoom } = useAppState();
  const dispatch = useAppDispatch();

  useRealtimeRoom(activeRoom, {
    PusherClass,
    env: { VITE_PUSHER_KEY: 'test-key', VITE_PUSHER_CLUSTER: 'ap1' },
  });

  const messages = messagesByRoom[activeRoom] || [];

  return (
    <div>
      <span data-testid="active-room">{activeRoom}</span>
      <span data-testid="message-count">{messages.length}</span>
      <button
        type="button"
        onClick={() =>
          dispatch({ type: 'SET_ROOM', payload: 'hen-ho-nhung-khong-yeu' })
        }
      >
        Switch Room
      </button>
    </div>
  );
}

describe('HW3 Slide 26 Leak-Free useRealtimeRoom Hook', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('maintains strictly 1 WebSocket across 25 consecutive messages and cleans up on room switch & unmount', () => {
    const { MockPusher, instances } = createMockPusherClass();

    const { unmount } = render(
      <AppProvider>
        <RealtimeProbe PusherClass={MockPusher} />
      </AppProvider>,
    );

    expect(instances).toHaveLength(1);
    const firstSocket = instances[0];
    const firstChannel = firstSocket.channels.get('room-community-appeal-hub');
    expect(firstChannel).toBeTruthy();

    // Send 25 consecutive messages in the same room -> must stay at 1 WebSocket
    act(() => {
      for (let i = 1; i <= 25; i += 1) {
        firstChannel.emit('new-message', {
          _id: `msg-${i}`,
          roomId: 'community-appeal-hub',
          text: `Message #${i}`,
        });
      }
    });

    expect(screen.getByTestId('message-count').textContent).toBe('25');
    expect(instances).toHaveLength(1);
    expect(firstSocket.disconnect).not.toHaveBeenCalled();

    // Switch room -> teardown old socket cleanly, open 1 new socket for target room
    fireEvent.click(screen.getByRole('button', { name: 'Switch Room' }));
    expect(firstChannel.unbind_all).toHaveBeenCalledTimes(1);
    expect(firstSocket.unsubscribe).toHaveBeenCalledWith(
      'room-community-appeal-hub',
    );
    expect(firstSocket.disconnect).toHaveBeenCalledTimes(1);

    expect(instances).toHaveLength(2);
    const secondSocket = instances[1];
    const secondChannel = secondSocket.channels.get(
      'room-hen-ho-nhung-khong-yeu',
    );
    expect(secondChannel).toBeTruthy();

    // Unmount -> mandatory teardown
    unmount();
    expect(secondChannel.unbind_all).toHaveBeenCalledTimes(1);
    expect(secondSocket.unsubscribe).toHaveBeenCalledWith(
      'room-hen-ho-nhung-khong-yeu',
    );
    expect(secondSocket.disconnect).toHaveBeenCalledTimes(1);
  });
});
