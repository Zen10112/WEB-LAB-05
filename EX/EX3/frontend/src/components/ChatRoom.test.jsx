import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ChatRoom } from './ChatRoom.jsx';
import { mergeMessages } from '../messages.js';

const sdk = vi.hoisted(() => ({ clients: [] }));
vi.mock('pusher-js', () => ({ default: vi.fn(function () {
  this.handlers = {};
  this.connection = { bind: vi.fn(), unbind: vi.fn() };
  this.channel = {
    bind: (event, callback) => { this.handlers[event] = callback; },
    unbind_all: vi.fn(),
  };
  this.subscribe = vi.fn(() => this.channel);
  this.unsubscribe = vi.fn();
  this.disconnect = vi.fn();
  sdk.clients.push(this);
}) }));
const user = { uid: 'student', getIdToken: vi.fn(async () => 'id-token') };
beforeEach(() => {
  sdk.clients.length = 0;
  vi.stubEnv('VITE_PUSHER_KEY', 'test-key');
  vi.stubEnv('VITE_PUSHER_CLUSTER', 'ap1');
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
const response = data => ({ ok: true, json: async () => data });
function ready() { act(() => sdk.clients[0].handlers['pusher:subscription_succeeded']()); }

test('merge uses stable IDs and chronological order', () => {
  const a = { _id: 'a', text: 'First', createdAt: '2026-01-01' };
  const b = { _id: 'b', text: 'Second', createdAt: '2026-01-02' };
  expect(mergeMessages([b], [a, b]).map(message => message._id)).toEqual(['a', 'b']);
});

test('15 sends and duplicate broadcasts render 15 rows on one connection', async () => {
  let count = 0;
  const fetchMock = vi.fn(async (url, options) => {
    if (options.method !== 'POST') return response([]);
    const message = { _id: String(++count), text: JSON.parse(options.body).text, senderName: 'Student', createdAt: new Date().toISOString() };
    act(() => sdk.clients[0].handlers['chat-message'](message));
    return response(message);
  });
  vi.stubGlobal('fetch', fetchMock);
  render(<ChatRoom user={user} />);
  ready();
  await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/Connected/));
  const keyboard = userEvent.setup();
  for (let index = 0; index < 15; index += 1) {
    await keyboard.type(screen.getByLabelText('Message'), `Demo ${index + 1}`);
    await keyboard.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(screen.getByLabelText('Message').value).toBe(''));
  }
  expect(screen.getAllByRole('listitem')).toHaveLength(15);
  expect(sdk.clients).toHaveLength(1);
  expect(sdk.clients[0].subscribe).toHaveBeenCalledTimes(1);
  expect(user.getIdToken).toHaveBeenCalled();
  expect(fetchMock.mock.calls.every(([, options]) => options.headers.Authorization === 'Bearer id-token')).toBe(true);
});

test('late history merges with live messages and re-subscription refreshes history', async () => {
  let resolveHistory;
  vi.stubGlobal('fetch', vi.fn(() => new Promise(resolve => { resolveHistory = resolve; })));
  render(<ChatRoom user={user} />);
  ready();
  await waitFor(() => expect(resolveHistory).toBeTypeOf('function'));
  const message = { _id: 'live', text: 'Live message', senderName: 'Student', createdAt: '2026-01-01' };
  act(() => sdk.clients[0].handlers['chat-message'](message));
  await act(async () => resolveHistory(response([message])));
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  ready();
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  expect(sdk.clients).toHaveLength(1);
});

test('write failure preserves draft and displays an error', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url, options) => options.method === 'POST'
    ? { ok: false, status: 503, json: async () => ({ error: 'Service unavailable' }) }
    : response([])));
  render(<ChatRoom user={user} />);
  ready();
  const keyboard = userEvent.setup();
  await keyboard.type(screen.getByLabelText('Message'), 'Keep draft');
  await keyboard.click(screen.getByRole('button', { name: 'Send' }));
  await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/Service unavailable/));
  expect(screen.getByLabelText('Message').value).toBe('Keep draft');
});

test('chat has an explicit polite live log and keyboard-operable send button', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url, options) => options.method === 'POST'
    ? response({ _id: 'keyboard', text: 'Keyboard message', senderName: 'Student', createdAt: '2026-01-01' })
    : response([])));
  render(<ChatRoom user={user} />);
  ready();
  const log = screen.getByRole('log', { name: 'Messages' });
  expect(log.getAttribute('aria-live')).toBe('polite');
  expect(log.tabIndex).toBe(0);
  const keyboard = userEvent.setup();
  await keyboard.tab();
  expect(document.activeElement).toBe(log);
  await keyboard.tab();
  expect(document.activeElement).toBe(screen.getByLabelText('Message'));
  await keyboard.keyboard('Keyboard message');
  await keyboard.tab();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Send' }));
  await keyboard.keyboard('{Enter}');
  await waitFor(() => expect(screen.getByText('Keyboard message')).toBeTruthy());
});
