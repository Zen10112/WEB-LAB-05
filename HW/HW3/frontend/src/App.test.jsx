import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { AppProvider } from './context/AppProvider.jsx';
import App from './App.jsx';

const roomAMessages = [
  {
    _id: 'msg-a1',
    roomId: 'community-appeal-hub',
    authorUid: 'u1',
    authorName: 'AnalystVN',
    text: 'Handcam frame 120 matches +4ms sync offset.',
    createdAt: '2026-09-23T18:10:00.000Z',
  },
];

const roomBMessages = [
  {
    _id: 'msg-b1',
    roomId: 'hen-ho-nhung-khong-yeu',
    authorUid: 'u2',
    authorName: 'Khiem',
    text: 'Tactical review synced for Huong Giang.',
    createdAt: '2026-09-23T18:12:00.000Z',
  },
];

describe('HW3 Adaptive Container Drawer & WCAG 2.2 AA Chat UI', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url) => {
        if (url.includes('/api/rooms/community-appeal-hub/messages')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => roomAMessages,
          });
        }
        if (url.includes('/api/rooms/hen-ho-nhung-khong-yeu/messages')) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => roomBMessages,
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => [],
        });
      }),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('toggles adaptive drawer aria-expanded state and closes on Escape key', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );

    const toggleBtn = screen.getByRole('button', {
      name: /toggle rooms drawer/i,
    });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    expect(toggleBtn.getAttribute('aria-controls')).toBe('room-drawer');

    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it('loads room messages into aria-live polite log and switches between the 2 rooms', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );

    const liveLog = screen.getByLabelText(/room messages/i);
    expect(liveLog.getAttribute('aria-live')).toBe('polite');

    await waitFor(() => {
      expect(
        within(liveLog).getByText(/Handcam frame 120 matches/i),
      ).toBeTruthy();
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Hen Ho Nhung Khong Yeu/i }),
    );

    await waitFor(() => {
      expect(
        within(liveLog).getByText(/Tactical review synced for Huong Giang/i),
      ).toBeTruthy();
    });
  });
});
