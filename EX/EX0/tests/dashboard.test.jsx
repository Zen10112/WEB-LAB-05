import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../src/App.jsx';
import { DashboardLayout } from '../src/components/DashboardLayout.jsx';
import { ThemeToggle } from '../src/components/ThemeToggle.jsx';
import { AppProvider } from '../src/context/AppProvider.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.theme;
});

test('dashboard exposes archive context, demonstration label, and default section', () => {
  render(<AppProvider><DashboardLayout /></AppProvider>);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('#JusticeForHimassTanVuu');
  expect(screen.getByText('Technical evidence archive for Himass & TanVuu')).toBeTruthy();
  expect(screen.getByText(/Demonstration data only/)).toBeTruthy();
  expect(screen.getByRole('navigation', { name: 'Archive sections' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Reels' }).getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('button', { name: 'Documents' }).getAttribute('aria-pressed')).toBe('false');
  expect(screen.getAllByRole('article')).toHaveLength(6);
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 3');
});

test('section changes reset local page, preserve theme, and show the selected data', async () => {
  const user = userEvent.setup();
  render(<AppProvider><App /></AppProvider>);
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await user.click(screen.getByRole('button', { name: 'Toggle theme' }));
  await user.click(screen.getByRole('button', { name: 'Documents' }));
  expect(document.documentElement.dataset.theme).toBe('light');
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 2');
  expect(screen.getByRole('heading', { level: 2, name: 'Documents' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Demonstration document 1' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Documents' }).getAttribute('aria-pressed')).toBe('true');
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Next' }).disabled).toBe(true);
  await user.click(screen.getByRole('button', { name: 'Reels' }));
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 3');
});

test('keyboard section navigation preserves accessible pressed state', async () => {
  const user = userEvent.setup();
  render(<AppProvider><App /></AppProvider>);
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Toggle theme' }));
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Reels' }));
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Documents' }));
  await user.keyboard('{Enter}');
  expect(document.activeElement.getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 2');
});

test('integrated layout isolates ThemeToggle across page and section updates', async () => {
  const user = userEvent.setup();
  const renderSpy = vi.spyOn(ThemeToggle, 'type');
  render(<AppProvider><App /></AppProvider>);
  const before = renderSpy.mock.calls.length;
  expect(before).toBeGreaterThan(0);
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await user.click(screen.getByRole('button', { name: 'Documents' }));
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 2');
  expect(renderSpy.mock.calls.length).toBe(before);
});
