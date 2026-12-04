import { StrictMode } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ReelCard } from './ReelCard.jsx';
import { demoReels } from '../data/demoReels.js';

let observers;
let play;
let pause;

beforeEach(() => {
  observers = [];
  play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.observe = vi.fn();
      this.disconnect = vi.fn();
      observers.push(this);
    }
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function visibility(observer, ratio, isIntersecting = ratio > 0) {
  await act(async () => observer.callback([{ isIntersecting, intersectionRatio: ratio }]));
}

test('observes its card at threshold 0.75 and plays only at sufficient visibility', async () => {
  const { container } = render(<ReelCard reel={demoReels[0]} />);
  expect(observers).toHaveLength(1);
  expect(observers[0].options).toEqual({ threshold: 0.75 });
  expect(observers[0].observe).toHaveBeenCalledWith(container.querySelector('article'));
  await visibility(observers[0], 0.5);
  expect(play).not.toHaveBeenCalled();
  await visibility(observers[0], 0.75);
  expect(play).toHaveBeenCalledTimes(1);
  await visibility(observers[0], 0.74);
  expect(pause).toHaveBeenCalled();
});

test('pauses fully offscreen and catches autoplay rejection', async () => {
  play.mockRejectedValue(new DOMException('Autoplay blocked', 'NotAllowedError'));
  render(<ReelCard reel={demoReels[0]} />);
  await visibility(observers[0], 1);
  expect(play).toHaveBeenCalledTimes(1);
  await visibility(observers[0], 0, false);
  expect(pause).toHaveBeenCalledTimes(1);
});

test('disconnects and pauses during cleanup, ignoring obsolete observer callbacks', async () => {
  const { unmount } = render(<ReelCard reel={demoReels[0]} />);
  unmount();
  expect(observers[0].disconnect).toHaveBeenCalledTimes(1);
  expect(pause).toHaveBeenCalledTimes(1);
  await visibility(observers[0], 1);
  expect(play).not.toHaveBeenCalled();
});

test.each(['offscreen', 'unmounted'])('a late play completion stays paused when %s', async state => {
  let finishPlay;
  play.mockReturnValue(new Promise(resolve => { finishPlay = resolve; }));
  const { unmount } = render(<ReelCard reel={demoReels[0]} />);
  await visibility(observers[0], 1);
  if (state === 'unmounted') unmount();
  else await visibility(observers[0], 0);
  const pausesBeforeCompletion = pause.mock.calls.length;
  await act(async () => finishPlay());
  expect(pause.mock.calls.length).toBe(pausesBeforeCompletion + 1);
});

test('StrictMode obsolete play completions do not pause a new active lifecycle', async () => {
  let finishFirstPlay;
  play.mockImplementationOnce(() => new Promise(resolve => { finishFirstPlay = resolve; }));
  const firstReel = demoReels[0];
  const { rerender } = render(<StrictMode><ReelCard reel={firstReel} /></StrictMode>);
  const currentObserver = observers.at(-1);
  await visibility(currentObserver, 1);
  rerender(<StrictMode><ReelCard reel={{ ...firstReel, videoUrl: '/replacement.webm' }} /></StrictMode>);
  await visibility(observers.at(-1), 1);
  const pausesBeforeCompletion = pause.mock.calls.length;
  await act(async () => finishFirstPlay());
  expect(pause.mock.calls.length).toBe(pausesBeforeCompletion);
  expect(observers.every(observer => observer.options.threshold === 0.75)).toBe(true);
});
