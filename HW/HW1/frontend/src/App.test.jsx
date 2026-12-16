import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App.jsx';

const apiReels = [
  {
    _id: '66f100000000000000000001',
    title: 'Himass 60fps Handcam POV — Erangel Bridge Spray Audit',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    playerTag: 'Himass',
    tournamentStage: 'Group Stage',
    fps: 60,
    verticalRecoilDeg: 1.42,
    syncOffsetMs: 4,
    endorsements: 12,
    banTimelineNote: 'Sept 23, 2026 — Handcam sync verified.',
  },
  {
    _id: '66f100000000000000000002',
    title: 'TanVuu 60fps Handcam POV — Miramar Ridge DMR Tracking',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    playerTag: 'TanVuu',
    tournamentStage: 'Playoffs',
    fps: 60,
    verticalRecoilDeg: 1.18,
    syncOffsetMs: 7,
    endorsements: 8,
    banTimelineNote: 'Sept 23, 2026 — Spectator packet jitter.',
  },
  {
    _id: '66f100000000000000000003',
    title: 'Himass 60fps Handcam POV — Final Circle Micro-Adjust',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    playerTag: 'Himass',
    tournamentStage: 'Grand Finals',
    fps: 60,
    verticalRecoilDeg: 1.65,
    syncOffsetMs: 3,
    endorsements: 21,
    banTimelineNote: 'Sept 23, 2026 — Formal ban notice published.',
  },
];

describe('HW1 Zero-Effect Derived Filtering & AbortController', () => {
  beforeEach(() => {
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      configurable: true,
      writable: true,
      value: vi.fn().mockResolvedValue(undefined),
    });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
      configurable: true,
      writable: true,
      value: vi.fn(),
    });
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('loads reels from GET /api/v2/reels and filters by playerTag and tournamentStage', async () => {
    const fetchMock = vi.fn().mockImplementation((url, options) => {
      expect(url.startsWith('/api/v2/reels')).toBe(true);
      expect(options?.signal).toBeInstanceOf(AbortSignal);
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => apiReels,
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(3);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Himass' }));
    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(2);
    });
    expect(screen.queryByText(/TanVuu 60fps/i)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Grand Finals' }));
    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(1);
    });
    expect(screen.getByText(/Final Circle Micro-Adjust/i)).toBeTruthy();
  });

  it('aborts stale in-flight request when filter changes and on unmount', async () => {
    const signals = [];
    const resolvers = [];

    const fetchMock = vi.fn().mockImplementation((_url, options) => {
      signals.push(options.signal);
      return new Promise((resolve, reject) => {
        options.signal.addEventListener('abort', () => {
          const abortErr = new Error('Aborted');
          abortErr.name = 'AbortError';
          reject(abortErr);
        });
        resolvers.push(resolve);
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const { unmount } = render(<App />);
    expect(signals).toHaveLength(1);
    expect(signals[0].aborted).toBe(false);

    // Switch filter before first request resolves -> first request must abort
    fireEvent.click(screen.getByRole('button', { name: 'TanVuu' }));
    expect(signals[0].aborted).toBe(true);
    expect(signals).toHaveLength(2);
    expect(signals[1].aborted).toBe(false);

    // Resolve second request with TanVuu clip
    resolvers[1]({
      ok: true,
      status: 200,
      json: async () => [apiReels[1]],
    });

    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(1);
    });
    expect(screen.getByText(/TanVuu 60fps/i)).toBeTruthy();

    // Trigger another request then unmount before it resolves -> must abort
    fireEvent.click(screen.getByRole('button', { name: 'Himass' }));
    expect(signals).toHaveLength(3);
    expect(signals[2].aborted).toBe(false);

    unmount();
    expect(signals[2].aborted).toBe(true);
  });

  it('sends PATCH /api/v2/reels/:id/endorse, syncs count from backend, and handles HTTP 409', async () => {
    const fetchMock = vi.fn().mockImplementation((url, options = {}) => {
      if (!options.method || options.method === 'GET') {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => [apiReels[0], apiReels[1]],
        });
      }

      if (options.method === 'PATCH' && url === `/api/v2/reels/${apiReels[0]._id}/endorse`) {
        const body = JSON.parse(options.body);
        expect(typeof body.voterHash).toBe('string');
        expect(body.voterHash.length).toBeGreaterThan(0);
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ ...apiReels[0], endorsements: 13 }),
        });
      }

      if (options.method === 'PATCH' && url === `/api/v2/reels/${apiReels[1]._id}/endorse`) {
        return Promise.resolve({
          ok: false,
          status: 409,
          json: async () => ({ error: 'Duplicate appeal signature' }),
        });
      }

      return Promise.reject(new Error(`Unexpected request: ${options.method} ${url}`));
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(2);
    });

    const endorseButtons = screen.getAllByRole('button', { name: /endorse reel/i });
    expect(endorseButtons).toHaveLength(2);
    expect(endorseButtons[0].getAttribute('aria-pressed')).toBe('false');

    // 1. Successful endorse -> count syncs to 13 and aria-pressed becomes true
    fireEvent.click(endorseButtons[0]);
    await waitFor(() => {
      expect(endorseButtons[0].getAttribute('aria-pressed')).toBe('true');
      expect(endorseButtons[0].textContent).toContain('13');
    });

    // 2. Duplicate vote (HTTP 409) -> marks endorsed, preserves count (8), shows feedback
    fireEvent.click(endorseButtons[1]);
    await waitFor(() => {
      expect(endorseButtons[1].getAttribute('aria-pressed')).toBe('true');
      expect(endorseButtons[1].textContent).toContain('8');
      expect(screen.getByText(/already endorsed/i)).toBeTruthy();
    });
  });
});
