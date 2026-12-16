import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ReelCard } from './ReelCard.jsx';
import { ReelsFeed } from './ReelsFeed.jsx';

const sampleReels = [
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
    banTimelineNote: 'Sept 23, 2026 — Handcam sync verified (+4ms).',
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
    banTimelineNote: 'Sept 23, 2026 — Spectator packet jitter (+7ms).',
  },
];

describe('ReelCard & ReelsFeed Slide 24 Contract', () => {
  let observers = [];
  let playMock;
  let pauseMock;

  beforeEach(() => {
    observers = [];
    playMock = vi.fn().mockResolvedValue(undefined);
    pauseMock = vi.fn();

    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      configurable: true,
      writable: true,
      value: playMock,
    });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
      configurable: true,
      writable: true,
      value: pauseMock,
    });

    class MockIntersectionObserver {
      constructor(callback, options) {
        this.callback = callback;
        this.options = options;
        this.observe = vi.fn();
        this.disconnect = vi.fn();
        observers.push(this);
      }

      trigger(entry) {
        this.callback([entry], this);
      }
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('observes viewport at threshold 0.75, plays on intersect, pauses offscreen, and disconnects on unmount', async () => {
    const { unmount } = render(<ReelCard reel={sampleReels[0]} />);

    expect(observers).toHaveLength(1);
    expect(observers[0].options).toEqual({ threshold: 0.75 });
    expect(observers[0].observe).toHaveBeenCalledTimes(1);

    await act(async () => {
      observers[0].trigger({ isIntersecting: true, intersectionRatio: 0.85 });
    });
    expect(playMock).toHaveBeenCalledTimes(1);

    const playToggle = screen.getByRole('button', { name: 'Toggle reel playback' });
    expect(playToggle.getAttribute('aria-pressed')).toBe('true');

    act(() => {
      observers[0].trigger({ isIntersecting: false, intersectionRatio: 0.1 });
    });
    expect(pauseMock).toHaveBeenCalledTimes(1);
    expect(playToggle.getAttribute('aria-pressed')).toBe('false');

    unmount();
    expect(observers[0].disconnect).toHaveBeenCalledTimes(1);
  });

  it('catches autoplay rejection and falls back to muted state', async () => {
    const debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});
    playMock.mockRejectedValueOnce(new Error('NotAllowedError'));

    render(<ReelCard reel={sampleReels[0]} />);

    await act(async () => {
      observers[0].trigger({ isIntersecting: true, intersectionRatio: 0.9 });
    });

    expect(debugSpy).toHaveBeenCalled();
    const muteToggle = screen.getByRole('button', { name: 'Toggle reel audio' });
    expect(muteToggle.getAttribute('aria-pressed')).toBe('true');
  });

  it('renders Recoil Telemetry HUD metrics and toggles playback via semantic button', () => {
    render(<ReelCard reel={sampleReels[0]} />);

    const hud = screen.getByLabelText('Recoil telemetry HUD');
    expect(within(hud).getByText(/60\s*fps/i)).toBeTruthy();
    expect(within(hud).getByText(/1\.42°/)).toBeTruthy();
    expect(within(hud).getByText(/\+?4\s*ms/i)).toBeTruthy();

    const playToggle = screen.getByRole('button', { name: 'Toggle reel playback' });
    fireEvent.click(playToggle);
    expect(playMock).toHaveBeenCalledTimes(1);
  });

  it('renders ReelsFeed vertical scroll container with all cards', () => {
    const { container } = render(<ReelsFeed reels={sampleReels} />);
    const feed = container.querySelector('.reels-feed');
    expect(feed).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });
});
