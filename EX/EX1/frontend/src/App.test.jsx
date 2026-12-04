import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from './App.jsx';

const reel = { _id: '000000000000000000000101', title: 'Demo from API', videoUrl: '/demo.webm', endorsements: 4 };

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    disconnect() {}
  });
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('loads MongoDB API values and submits one request while a click is pending', async () => {
  let finish;
  const fetchMock = vi.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => [reel] })
    .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  expect(await screen.findByText('4 endorsements')).toBeTruthy();
  const button = screen.getByRole('button', { name: 'Endorse' });
  const user = userEvent.setup();
  await user.click(button);
  await user.click(button);
  expect(button.disabled).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(fetchMock.mock.calls[1][0]).toBe(`/api/v2/reels/${reel._id}/endorse`);
  expect(fetchMock.mock.calls[1][1].method).toBe('PATCH');
  await act(async () => finish({ ok: true, json: async () => ({ ...reel, endorsements: 5 }) }));
  expect(screen.getByText('5 endorsements')).toBeTruthy();
  expect(button.disabled).toBe(false);
});

test('a rejected endorsement preserves the count and displays the failure', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => [reel] })
    .mockResolvedValueOnce({ ok: false });
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  await screen.findByText('4 endorsements');
  await userEvent.setup().click(screen.getByRole('button', { name: 'Endorse' }));
  expect(screen.getByText('4 endorsements')).toBeTruthy();
  expect(screen.getByText(/Endorsement failed/)).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
