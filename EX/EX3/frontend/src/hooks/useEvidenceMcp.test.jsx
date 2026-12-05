import { StrictMode } from 'react';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { useEvidenceMcp } from './useEvidenceMcp.js';
import { evidenceClips, queryEvidenceClips } from '../data/evidenceClips.js';

const original = Object.getOwnPropertyDescriptor(document, 'modelContext');
afterEach(() => {
  cleanup();
  if (original) Object.defineProperty(document, 'modelContext', original);
  else delete document.modelContext;
  vi.unstubAllGlobals();
});
function installApi(registerTool) {
  Object.defineProperty(document, 'modelContext', { configurable: true, value: { registerTool } });
}

test('unsupported, null and incomplete APIs are skipped without a polyfill', async () => {
  for (const api of [undefined, null, {}]) {
    Object.defineProperty(document, 'modelContext', { configurable: true, value: api });
    const { result, unmount } = renderHook(() => useEvidenceMcp(evidenceClips));
    await waitFor(() => expect(result.current).toBe('unsupported'));
    expect(document.modelContext).toBe(api);
    unmount();
  }
});

test('registers modern read-only schema and returns both clip kinds for a player', async () => {
  const register = vi.fn().mockResolvedValue(undefined);
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  installApi(register);
  const { result, unmount } = renderHook(() => useEvidenceMcp(evidenceClips));
  await waitFor(() => expect(result.current).toBe('registered'));
  const [tool, options] = register.mock.calls[0];
  expect(tool.name).toBe('searchEvidenceClips');
  expect(tool.annotations).toEqual({ readOnlyHint: true });
  expect(tool.inputSchema.required).toEqual(['player']);
  expect(tool.inputSchema.properties.player.type).toBe('string');
  expect(tool).not.toHaveProperty('parameters');
  expect(tool).not.toHaveProperty('readOnlyHint');
  const matches = await tool.execute({ player: ' himass ' });
  expect(matches.illustrative).toBe(true);
  expect(matches.clips.map(clip => clip.kind)).toEqual(['fps-telemetry', 'handcam']);
  expect((await tool.execute({ player: 'TanVuu' })).clips).toHaveLength(2);
  expect((await tool.execute({ player: 'Unknown' })).clips).toEqual([]);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(options.signal.aborted).toBe(false);
  unmount();
  expect(options.signal.aborted).toBe(true);
  await expect(tool.execute({ player: 'Himass' })).rejects.toMatchObject({ name: 'AbortError' });
});

test('query returns copies, leaves data unchanged and rejects invalid player input', () => {
  const before = JSON.stringify(evidenceClips);
  const result = queryEvidenceClips(evidenceClips, 'Himass');
  result[0].title = 'Changed result';
  result.pop();
  expect(JSON.stringify(evidenceClips)).toBe(before);
  for (const value of [undefined, null, '', ' ', 42, {}, 'x'.repeat(81)]) {
    expect(() => queryEvidenceClips(evidenceClips, value)).toThrow(TypeError);
  }
});

test('tool reads current client data without re-registering on render', async () => {
  const register = vi.fn().mockResolvedValue(undefined);
  installApi(register);
  const { rerender } = renderHook(({ clips }) => useEvidenceMcp(clips), { initialProps: { clips: [] } });
  const tool = register.mock.calls[0][0];
  expect((await tool.execute({ player: 'Himass' })).clips).toEqual([]);
  rerender({ clips: evidenceClips });
  expect((await tool.execute({ player: 'Himass' })).clips).toHaveLength(2);
  expect(register).toHaveBeenCalledTimes(1);
});

test('StrictMode aborts the first registration and removes the active registration on unmount', async () => {
  const active = new Set();
  const register = vi.fn((tool, { signal }) => {
    if (active.has(tool.name)) throw new Error('Duplicate registration');
    active.add(tool.name);
    signal.addEventListener('abort', () => active.delete(tool.name), { once: true });
    return Promise.resolve();
  });
  installApi(register);
  const { unmount } = renderHook(() => useEvidenceMcp(evidenceClips), { wrapper: StrictMode });
  await act(async () => {});
  expect(register).toHaveBeenCalledTimes(2);
  expect(register.mock.calls[0][1].signal.aborted).toBe(true);
  expect(active.size).toBe(1);
  unmount();
  expect(active.size).toBe(0);
});

test('registration rejection or synchronous exception reports error without deleting another registration', async () => {
  for (const register of [
    vi.fn().mockRejectedValue(new Error('Registration denied')),
    vi.fn(() => { throw new Error('Duplicate tool'); }),
  ]) {
    installApi(register);
    const { result, unmount } = renderHook(() => useEvidenceMcp(evidenceClips));
    await waitFor(() => expect(result.current).toBe('error'));
    unmount();
  }
});

test('tool validates input and respects execution cancellation', async () => {
  const register = vi.fn().mockResolvedValue(undefined);
  installApi(register);
  renderHook(() => useEvidenceMcp(evidenceClips));
  const tool = register.mock.calls[0][0];
  expect(await tool.execute({ player: '' })).toEqual({ error: 'player must be a non-empty string of at most 80 characters' });
  const controller = new AbortController();
  controller.abort();
  await expect(tool.execute({ player: 'Himass' }, { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
});
