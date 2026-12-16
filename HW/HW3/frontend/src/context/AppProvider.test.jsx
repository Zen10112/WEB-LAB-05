import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AppProvider, useAppDispatch, useAppState } from './AppProvider.jsx';

function RoomProbe() {
  const { activeRoom, rooms, messagesByRoom, theme } = useAppState();
  const dispatch = useAppDispatch();

  return (
    <div>
      <span data-testid="active-room">{activeRoom}</span>
      <span data-testid="theme">{theme}</span>
      <span data-testid="msg-count">
        {(messagesByRoom[activeRoom] || []).length}
      </span>
      {rooms.map((room) => (
        <button
          key={room.id}
          type="button"
          onClick={() => dispatch({ type: 'SET_ROOM', payload: room.id })}
        >
          {room.name}
        </button>
      ))}
      <button
        type="button"
        onClick={() =>
          dispatch({
            type: 'APPEND_MESSAGE',
            payload: {
              _id: 'm1',
              roomId: activeRoom,
              text: 'Verified frame delta',
            },
          })
        }
      >
        Append Message
      </button>
      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_THEME', payload: 'light' })}
      >
        Light Theme
      </button>
    </div>
  );
}

describe('HW3 Slide 23 Split Context & Pure Reducer', () => {
  afterEach(() => {
    cleanup();
    delete document.documentElement.dataset.theme;
  });

  it('manages dual rooms, deduplicates appended messages, and syncs dataset.theme', () => {
    render(
      <AppProvider>
        <RoomProbe />
      </AppProvider>,
    );

    expect(screen.getByTestId('active-room').textContent).toBe(
      'community-appeal-hub',
    );
    expect(document.documentElement.dataset.theme).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: 'Hen Ho Nhung Khong Yeu' }));
    expect(screen.getByTestId('active-room').textContent).toBe(
      'hen-ho-nhung-khong-yeu',
    );

    const appendBtn = screen.getByRole('button', { name: 'Append Message' });
    fireEvent.click(appendBtn);
    fireEvent.click(appendBtn);
    expect(screen.getByTestId('msg-count').textContent).toBe('1');

    fireEvent.click(screen.getByRole('button', { name: 'Light Theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});
