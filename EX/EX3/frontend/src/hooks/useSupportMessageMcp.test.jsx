import { StrictMode } from 'react';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useSupportMessageMcp } from './useSupportMessageMcp.js';

const original = Object.getOwnPropertyDescriptor(document, 'modelContext');
let register;
let user;
let fetchMock;
let confirmMock;
beforeEach(() => {
  register = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(document, 'modelContext', { configurable: true, value: { registerTool: register } });
  user = { uid: 'student', getIdToken: vi.fn().mockResolvedValue('verified-client-token') };
  fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ _id: 'saved-id', text: 'Support message' }) });
  confirmMock = vi.spyOn(window, 'confirm').mockReturnValue(true);
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  if (original) Object.defineProperty(document, 'modelContext', original);
  else delete document.modelContext;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const input = { roomId: 'general', message: 'Support message' };
const interactionClient = () => ({ requestUserInteraction: vi.fn(async callback => callback()) });
function mount() {
  const view = renderHook(() => useSupportMessageMcp(user));
  return { ...view, tool: register.mock.calls[0][0], signal: register.mock.calls[0][1].signal };
}

test('Approve waits for interaction and sends the reviewed payload with a Firebase token', async () => {
  const { tool } = mount();
  const client = interactionClient();
  let allow;
  client.requestUserInteraction.mockImplementation(callback => new Promise(resolve => {
    allow = () => resolve(callback());
  }));
  const execution = tool.execute(input, client);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(user.getIdToken).not.toHaveBeenCalled();
  allow();
  expect(await execution).toEqual({ _id: 'saved-id', text: 'Support message' });
  expect(confirmMock.mock.calls[0][0]).toContain('general');
  expect(confirmMock.mock.calls[0][0]).toContain('Support message');
  expect(client.requestUserInteraction).toHaveBeenCalledWith(expect.any(Function));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, options] = fetchMock.mock.calls[0];
  expect(url).toBe('/api/v2/messages');
  expect(options.method).toBe('POST');
  expect(options.headers.Authorization).toBe('Bearer verified-client-token');
  expect(JSON.parse(options.body)).toEqual({ roomId: 'general', text: 'Support message' });
  expect(tool.annotations.readOnlyHint).toBe(false);
  expect(tool.inputSchema.required).toEqual(['roomId', 'message']);
});

test('Cancel performs no token request or message request', async () => {
  confirmMock.mockReturnValue(false);
  const { tool } = mount();
  expect((await tool.execute(input, interactionClient())).cancelled).toBe(true);
  expect(user.getIdToken).not.toHaveBeenCalled();
  expect(fetchMock).not.toHaveBeenCalled();
});

test('missing, rejected or bypassed confirmation fails closed', async () => {
  const { tool } = mount();
  for (const client of [
    {},
    { requestUserInteraction: vi.fn().mockRejectedValue(new Error('Not available')) },
    { requestUserInteraction: vi.fn().mockResolvedValue(true) },
    { requestUserInteraction: vi.fn(async callback => { callback(); return false; }) },
  ]) {
    expect((await tool.execute(input, client)).cancelled).toBe(true);
  }
  confirmMock.mockImplementation(() => { throw new Error('Dialog unavailable'); });
  expect((await tool.execute(input, interactionClient())).cancelled).toBe(true);
  expect(user.getIdToken).not.toHaveBeenCalled();
  expect(fetchMock).not.toHaveBeenCalled();
});

test('invalid input does not open a confirmation or send', async () => {
  const { tool } = mount();
  for (const value of [null, {}, { roomId: 'bad/room', message: 'Text' }, { roomId: 'general', message: ' ' }, { ...input, message: 'x'.repeat(2001) }]) {
    expect((await tool.execute(value, interactionClient())).error).toBeTruthy();
  }
  expect(confirmMock).not.toHaveBeenCalled();
  expect(fetchMock).not.toHaveBeenCalled();
});

test('reviewed values are captured before async confirmation', async () => {
  const { tool } = mount();
  const editable = { ...input };
  const client = { requestUserInteraction: async callback => {
    editable.roomId = 'other';
    editable.message = 'Changed by caller';
    return callback();
  } };
  await tool.execute(editable, client);
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ roomId: 'general', text: 'Support message' });
  expect(confirmMock.mock.calls[0][0]).not.toContain('Changed by caller');
});

test('unmount or execution cancellation during approval prevents sending', async () => {
  const { tool, unmount, signal } = mount();
  const controller = new AbortController();
  let approve;
  const execution = tool.execute(input, {
    signal: controller.signal,
    requestUserInteraction: callback => new Promise(resolve => { approve = () => resolve(callback()); }),
  });
  unmount();
  expect(signal.aborted).toBe(true);
  approve();
  expect((await execution).cancelled).toBe(true);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('cancellation during Firebase token acquisition prevents the fetch', async () => {
  const { tool } = mount();
  let releaseToken;
  user.getIdToken.mockReturnValue(new Promise(resolve => { releaseToken = resolve; }));
  const controller = new AbortController();
  const execution = tool.execute(input, { ...interactionClient(), signal: controller.signal });
  await waitFor(() => expect(user.getIdToken).toHaveBeenCalledTimes(1));
  controller.abort();
  releaseToken('late-token');
  expect((await execution).cancelled).toBe(true);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('sign-out removes the tool and an old invocation cannot send', async () => {
  const { rerender } = renderHook(({ current }) => useSupportMessageMcp(current), { initialProps: { current: user } });
  const [tool, options] = register.mock.calls[0];
  rerender({ current: null });
  expect(options.signal.aborted).toBe(true);
  expect((await tool.execute(input, interactionClient())).cancelled).toBe(true);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('signed-out or unsupported pages do not register and StrictMode cleanup aborts both registrations', async () => {
  const signedOut = renderHook(() => useSupportMessageMcp(null));
  expect(register).not.toHaveBeenCalled();
  signedOut.unmount();
  const strict = renderHook(() => useSupportMessageMcp(user), { wrapper: StrictMode });
  await act(async () => {});
  expect(register).toHaveBeenCalledTimes(2);
  expect(register.mock.calls[0][1].signal.aborted).toBe(true);
  strict.unmount();
  expect(register.mock.calls[1][1].signal.aborted).toBe(true);
  Object.defineProperty(document, 'modelContext', { configurable: true, value: undefined });
  const unsupported = renderHook(() => useSupportMessageMcp(user));
  await waitFor(() => expect(unsupported.result.current).toBe('unsupported'));
});

test('API failure returns an error and never retries the write automatically', async () => {
  fetchMock.mockResolvedValue({ ok: false, status: 503, json: async () => ({ error: 'API unavailable' }) });
  const { tool } = mount();
  expect((await tool.execute(input, interactionClient())).error).toContain('API unavailable');
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
