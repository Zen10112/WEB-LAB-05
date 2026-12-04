import assert from 'node:assert/strict';
import test from 'node:test';
import { appReducer, initialState } from './appReducer.js';

test('initial state matches the Lab 5 contract', () => {
  assert.deepEqual(initialState, { theme: 'dark', activeTab: 'reels' });
  assert.strictEqual(appReducer(initialState, { type: 'UNKNOWN' }), initialState);
});

test('theme toggles from dark to light and back, preserving the active tab', () => {
  const state = { theme: 'dark', activeTab: 'evidence' };
  const lightState = appReducer(state, { type: 'TOGGLE_THEME' });

  assert.deepEqual(lightState, { theme: 'light', activeTab: 'evidence' });
  assert.deepEqual(appReducer(lightState, { type: 'TOGGLE_THEME' }), state);
});

test('active tab changes preserve the theme', () => {
  const state = { theme: 'light', activeTab: 'reels' };

  assert.deepEqual(
    appReducer(state, { type: 'SET_ACTIVE_TAB', activeTab: 'evidence' }),
    { theme: 'light', activeTab: 'evidence' },
  );
});

test('unknown actions return the same state reference', () => {
  const state = { theme: 'dark', activeTab: 'reels' };

  assert.strictEqual(appReducer(state, { type: 'UNKNOWN' }), state);
});

test('invalid tab payloads preserve the existing state', () => {
  for (const activeTab of [undefined, null, '', '   ', 42]) {
    assert.strictEqual(
      appReducer(initialState, { type: 'SET_ACTIVE_TAB', activeTab }),
      initialState,
    );
  }
});

test('theme toggle preserves frozen inputs and creates a new state', () => {
  const state = Object.freeze({ theme: 'dark', activeTab: 'reels' });
  const action = Object.freeze({ type: 'TOGGLE_THEME' });
  const nextState = appReducer(state, action);

  assert.notStrictEqual(nextState, state);
  assert.deepEqual(state, { theme: 'dark', activeTab: 'reels' });
  assert.deepEqual(action, { type: 'TOGGLE_THEME' });
  assert.deepEqual(nextState, { theme: 'light', activeTab: 'reels' });
});

test('tab changes preserve frozen inputs and create a new state', () => {
  const state = Object.freeze({ theme: 'dark', activeTab: 'reels' });
  const action = Object.freeze({ type: 'SET_ACTIVE_TAB', activeTab: 'evidence' });
  const nextState = appReducer(state, action);

  assert.notStrictEqual(nextState, state);
  assert.deepEqual(state, { theme: 'dark', activeTab: 'reels' });
  assert.deepEqual(action, { type: 'SET_ACTIVE_TAB', activeTab: 'evidence' });
  assert.deepEqual(nextState, { theme: 'dark', activeTab: 'evidence' });
});

test('repeated reducer calls with identical inputs produce equal results', () => {
  const state = Object.freeze({ theme: 'dark', activeTab: 'reels' });
  const action = Object.freeze({ type: 'TOGGLE_THEME' });

  assert.deepEqual(appReducer(state, action), appReducer(state, action));
  assert.deepEqual(initialState, { theme: 'dark', activeTab: 'reels' });
});
