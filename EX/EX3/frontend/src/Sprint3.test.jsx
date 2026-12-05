import { StrictMode } from 'react';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const sdk = vi.hoisted(() => ({ clients: [], user: null, unsubscribe: vi.fn() }));
vi.mock('./firebase.js', () => ({ auth: {}, firebaseSetupError: '' }));
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (auth, callback) => { callback(sdk.user); return sdk.unsubscribe; },
  GoogleAuthProvider: class {},
  signInWithPopup: vi.fn(),
}));
vi.mock('pusher-js', () => ({ default: vi.fn(function () {
  this.closed = false;
  this.handlers = {};
  this.connection = { bind: vi.fn(), unbind: vi.fn() };
  this.channel = {
    bind: (event, callback) => { this.handlers[event] = callback; },
    unbind_all: vi.fn(),
  };
  this.subscribe = vi.fn(() => this.channel);
  this.unsubscribe = vi.fn();
  this.disconnect = vi.fn(() => { this.closed = true; });
  sdk.clients.push(this);
}) }));
import App from './App.jsx';

const originalContext = Object.getOwnPropertyDescriptor(document, 'modelContext');
let tools;
let posts;
let fetchMock;
const activeClients = () => sdk.clients.filter(client => !client.closed);
beforeEach(() => {
  sdk.clients.length = 0;
  sdk.user = { uid: 'sprint-student', displayName: 'Sprint student', getIdToken: vi.fn(async () => 'sprint-token') };
  vi.stubEnv('VITE_PUSHER_KEY', 'mock-sprint-key');
  vi.stubEnv('VITE_PUSHER_CLUSTER', 'ap1');
  tools = new Map();
  posts = [];
  Object.defineProperty(document, 'modelContext', { configurable: true, value: {
    registerTool: vi.fn((tool, { signal }) => {
      if (tools.has(tool.name)) throw new Error('Duplicate tool registration');
      tools.set(tool.name, tool);
      signal.addEventListener('abort', () => tools.delete(tool.name), { once: true });
      return Promise.resolve();
    }),
  } });
  fetchMock = vi.fn(async (url, options) => {
    if (options.method !== 'POST') return { ok: true, json: async () => posts };
    const body = JSON.parse(options.body);
    const message = {
      _id: `sprint-${posts.length + 1}`, roomId: body.roomId, text: body.text,
      senderName: 'Sprint student', createdAt: new Date().toISOString(),
    };
    posts.push(message);
    // Mock the external Change Stream/Pusher delivery boundary, not a native socket.
    activeClients()[0].handlers['chat-message'](message);
    return { ok: true, json: async () => message };
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  if (originalContext) Object.defineProperty(document, 'modelContext', originalContext);
  else delete document.modelContext;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
async function openWorkspace() {
  const view = render(<StrictMode><App /></StrictMode>);
  await waitFor(() => expect(activeClients()).toHaveLength(1));
  const client = activeClients()[0];
  act(() => client.handlers['pusher:subscription_succeeded']());
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  expect(screen.getByText('Sprint student')).toBeTruthy();
  expect(tools.has('searchEvidenceClips')).toBe(true);
  expect(tools.has('sendSupportMessage')).toBe(true);
  return { ...view, client, sendTool: tools.get('sendSupportMessage') };
}

test('Sprint 3: 10 approved agent messages keep one active client and reach the polite chat log', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
  const { client, sendTool, unmount } = await openWorkspace();
  const createdAfterMount = sdk.clients.length;
  const agent = { requestUserInteraction: vi.fn(async callback => callback()) };
  for (let index = 1; index <= 10; index += 1) {
    let result;
    await act(async () => {
      result = await sendTool.execute({ roomId: 'general', message: `Sprint demo ${index}` }, agent);
    });
    expect(result._id).toBe(`sprint-${index}`);
    expect(screen.getAllByRole('listitem')).toHaveLength(index);
    expect(screen.getByText(`Sprint demo ${index}`)).toBeTruthy();
    expect(activeClients()).toEqual([client]);
    expect(sdk.clients).toHaveLength(createdAfterMount);
    expect(confirm.mock.calls[index - 1][0]).toContain(`Sprint demo ${index}`);
    expect(confirm.mock.calls[index - 1][0]).toContain('general');
  }
  expect(posts).toHaveLength(10);
  expect(agent.requestUserInteraction).toHaveBeenCalledTimes(10);
  expect(client.subscribe).toHaveBeenCalledTimes(1);
  expect(client.subscribe).toHaveBeenCalledWith('room-general');
  expect(fetchMock.mock.calls.every(([, options]) => options.headers.Authorization === 'Bearer sprint-token')).toBe(true);
  expect(screen.getByRole('log', { name: 'Messages' }).getAttribute('aria-live')).toBe('polite');
  unmount();
  expect(activeClients()).toHaveLength(0);
  expect(client.channel.unbind_all).toHaveBeenCalled();
  expect(client.unsubscribe).toHaveBeenCalledWith('room-general');
  expect(tools.size).toBe(0);
  expect(sdk.unsubscribe).toHaveBeenCalled();
});

test('Sprint 3: agent Cancel or unavailable interaction leaves room history unchanged', async () => {
  vi.spyOn(window, 'confirm').mockReturnValue(false);
  const { sendTool, client } = await openWorkspace();
  const callsBefore = fetchMock.mock.calls.length;
  const tokensBefore = sdk.user.getIdToken.mock.calls.length;
  let rejected;
  let unavailable;
  await act(async () => {
    rejected = await sendTool.execute({ roomId: 'general', message: 'Cancelled demo' }, {
      requestUserInteraction: async callback => callback(),
    });
    unavailable = await sendTool.execute({ roomId: 'general', message: 'Unavailable demo' }, {});
  });
  expect(rejected.cancelled).toBe(true);
  expect(unavailable.cancelled).toBe(true);
  expect(posts).toHaveLength(0);
  expect(fetchMock).toHaveBeenCalledTimes(callsBefore);
  expect(sdk.user.getIdToken).toHaveBeenCalledTimes(tokensBefore);
  expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  expect(activeClients()).toEqual([client]);
});
