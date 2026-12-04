import { useContext, useState } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../src/App.jsx';
import { ThemeToggle } from '../src/components/ThemeToggle.jsx';
import {
  AppDispatchContext,
  AppProvider,
  AppStateContext,
} from '../src/context/AppProvider.jsx';
import { appReducer, initialState } from '../src/state/appReducer.js';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.theme;
});

function TabControls() {
  const state = useContext(AppStateContext);
  const dispatch = useContext(AppDispatchContext);

  return (
    <>
      <output aria-label="Current state">{JSON.stringify(state)}</output>
      <button onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', activeTab: 'evidence' })}>
        Select evidence
      </button>
    </>
  );
}

test('initial theme and consecutive clicks synchronize the DOM correctly', async () => {
  const user = userEvent.setup();
  document.documentElement.dataset.theme = 'light';
  render(<AppProvider><App /></AppProvider>);

  expect(document.documentElement.dataset.theme).toBe('dark');
  const toggle = screen.getByRole('button', { name: 'Toggle theme' });
  expect(toggle.getAttribute('type')).toBe('button');
  expect(toggle.className).toBe('theme-toggle');
  await user.click(toggle);
  expect(document.documentElement.dataset.theme).toBe('light');
  await user.click(toggle);
  expect(document.documentElement.dataset.theme).toBe('dark');
});

test('the native button supports Tab focus, Enter, and Space activation', async () => {
  const user = userEvent.setup();
  render(<AppProvider><App /></AppProvider>);
  const toggle = screen.getByRole('button', { name: 'Toggle theme' });

  await user.tab();
  expect(document.activeElement).toBe(toggle);
  await user.keyboard('{Enter}');
  expect(document.documentElement.dataset.theme).toBe('light');
  await user.keyboard(' ');
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(document.activeElement).toBe(toggle);
});

test('tab updates preserve theme and theme updates preserve active tab', async () => {
  const user = userEvent.setup();
  render(<AppProvider><App /><TabControls /></AppProvider>);
  const state = () => JSON.parse(screen.getByLabelText('Current state').textContent);

  expect(state()).toEqual(initialState);
  await user.click(screen.getByRole('button', { name: 'Select evidence' }));
  expect(state()).toEqual({ theme: 'dark', activeTab: 'evidence' });
  expect(document.documentElement.dataset.theme).toBe('dark');
  await user.click(screen.getByRole('button', { name: 'Toggle theme' }));
  expect(state()).toEqual({ theme: 'light', activeTab: 'evidence' });
  expect(document.documentElement.dataset.theme).toBe('light');
});

test('local page changes in a parent do not render the memoized toggle again', async () => {
  const user = userEvent.setup();
  const renderSpy = vi.spyOn(ThemeToggle, 'type');

  // Test-only page state. Production pagination is a later Exercise 0.2 task.
  function PageHarness() {
    const [page, setPage] = useState(1);
    return (
      <>
        <ThemeToggle />
        <output aria-label="Page">{page}</output>
        <button onClick={() => setPage(page + 1)}>Next test page</button>
      </>
    );
  }

  render(<AppProvider><PageHarness /></AppProvider>);
  const initialRenders = renderSpy.mock.calls.length;
  expect(initialRenders).toBeGreaterThan(0);
  await user.click(screen.getByRole('button', { name: 'Next test page' }));
  await user.click(screen.getByRole('button', { name: 'Next test page' }));
  expect(screen.getByLabelText('Page').textContent).toBe('3');
  expect(renderSpy.mock.calls.length).toBe(initialRenders);
});

test('direct reducer calls leave DOM, storage, and network untouched', () => {
  const observer = new MutationObserver(() => {});
  observer.observe(document.documentElement, { attributes: true, childList: true, subtree: true });
  const getItem = vi.spyOn(Storage.prototype, 'getItem');
  const setItem = vi.spyOn(Storage.prototype, 'setItem');
  const fetch = vi.spyOn(globalThis, 'fetch');
  const state = Object.freeze({ theme: 'dark', activeTab: 'reels' });

  try {
    const light = appReducer(state, Object.freeze({ type: 'TOGGLE_THEME' }));
    const changed = appReducer(light, Object.freeze({ type: 'SET_ACTIVE_TAB', activeTab: 'evidence' }));
    expect(changed).toEqual({ theme: 'light', activeTab: 'evidence' });
    expect(state).toEqual({ theme: 'dark', activeTab: 'reels' });
    expect(observer.takeRecords()).toEqual([]);
    expect(getItem).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    observer.disconnect();
  }
});
