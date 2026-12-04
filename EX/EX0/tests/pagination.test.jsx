import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../src/App.jsx';
import { EvidenceDashboard } from '../src/components/EvidenceDashboard.jsx';
import { EvidenceGrid } from '../src/components/EvidenceGrid.jsx';
import { Pagination } from '../src/components/Pagination.jsx';
import { ThemeToggle } from '../src/components/ThemeToggle.jsx';
import { AppProvider } from '../src/context/AppProvider.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.theme;
});

const clips = Object.freeze(Array.from({ length: 13 }, (_, index) => Object.freeze({
  _id: `test-${index + 1}`,
  title: `Sample ${index + 1}`,
})));

function titles() {
  return screen.queryAllByRole('article').map(card => within(card).getByRole('heading').textContent);
}

test('grid defaults to six items and slices the requested page without mutating clips', () => {
  const { rerender } = render(<EvidenceGrid clips={clips} page={1} />);
  expect(titles()).toEqual(clips.slice(0, 6).map(clip => clip.title));
  rerender(<EvidenceGrid clips={clips} page={2} />);
  expect(titles()).toEqual(clips.slice(6, 12).map(clip => clip.title));
  rerender(<EvidenceGrid clips={clips} page={3} />);
  expect(titles()).toEqual(['Sample 13']);
  expect(clips).toHaveLength(13);
});

test('custom page size calculates slices and total pages correctly', () => {
  render(<EvidenceDashboard clips={clips} pageSize={5} />);
  expect(titles()).toEqual(clips.slice(0, 5).map(clip => clip.title));
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 3');
});

test('previous and next honor the first and last pages, including a partial final page', async () => {
  const user = userEvent.setup();
  render(<EvidenceDashboard clips={clips} />);
  const previous = screen.getByRole('button', { name: 'Previous' });
  const next = screen.getByRole('button', { name: 'Next' });
  expect(previous.disabled).toBe(true);
  await user.click(previous);
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 3');
  await user.click(next);
  expect(screen.getByRole('status').textContent).toBe('Page 2 of 3');
  expect(titles()).toEqual(clips.slice(6, 12).map(clip => clip.title));
  await user.click(next);
  expect(titles()).toEqual(['Sample 13']);
  expect(next.disabled).toBe(true);
  await user.click(next);
  expect(screen.getByRole('status').textContent).toBe('Page 3 of 3');
  await user.click(previous);
  expect(screen.getByRole('status').textContent).toBe('Page 2 of 3');
});

test.each([0, 1, 6, 7, 12, 13])('calculates total pages for %i clips', count => {
  render(<EvidenceDashboard clips={clips.slice(0, count)} />);
  const total = Math.ceil(count / 6) || 1;
  expect(screen.getByRole('status').textContent).toBe(`Page 1 of ${total}`);
  expect(screen.getByRole('button', { name: 'Next' }).disabled).toBe(total === 1);
});

test('empty arrays show an empty message, one page, and disabled controls', () => {
  render(<EvidenceDashboard clips={[]} />);
  expect(titles()).toEqual([]);
  expect(screen.getByText('No evidence items to display.')).toBeTruthy();
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 1');
  expect(screen.getByRole('button', { name: 'Previous' }).disabled).toBe(true);
  expect(screen.getByRole('button', { name: 'Next' }).disabled).toBe(true);
});

test('dataset shrink clamps page, resets empty data to page one, and stays valid on growth', async () => {
  const user = userEvent.setup();
  const { rerender } = render(<EvidenceDashboard clips={clips} />);
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await user.click(screen.getByRole('button', { name: 'Next' }));
  rerender(<EvidenceDashboard clips={clips.slice(0, 7)} />);
  expect(screen.getByRole('status').textContent).toBe('Page 2 of 2');
  expect(titles()).toEqual(['Sample 7']);
  rerender(<EvidenceDashboard clips={[]} />);
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 1');
  rerender(<EvidenceDashboard clips={clips} />);
  expect(screen.getByRole('status').textContent).toBe('Page 1 of 3');
});

test('page size changes also clamp the page immediately', async () => {
  const user = userEvent.setup();
  const { rerender } = render(<EvidenceDashboard clips={clips} pageSize={2} />);
  for (let index = 0; index < 6; index += 1) {
    await user.click(screen.getByRole('button', { name: 'Next' }));
  }
  rerender(<EvidenceDashboard clips={clips} pageSize={6} />);
  expect(screen.getByRole('status').textContent).toBe('Page 3 of 3');
  expect(titles()).toEqual(['Sample 13']);
});

test.each([[-2, 'Sample 1'], [0, 'Sample 1'], [99, 'Sample 13']])(
  'grid clamps out-of-range page %i', (page, expectedTitle) => {
    render(<EvidenceGrid clips={clips} page={page} />);
    expect(titles()[0]).toBe(expectedTitle);
  },
);

test('controls emit valid target pages and disable boundary actions', async () => {
  const user = userEvent.setup();
  const onPageChange = vi.fn();
  const { rerender } = render(<Pagination page={2} totalPages={3} onPageChange={onPageChange} />);
  await user.click(screen.getByRole('button', { name: 'Previous' }));
  expect(onPageChange).toHaveBeenLastCalledWith(1);
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(onPageChange).toHaveBeenLastCalledWith(3);
  rerender(<Pagination page={99} totalPages={3} onPageChange={onPageChange} />);
  expect(screen.getByRole('status').textContent).toBe('Page 3 of 3');
  expect(screen.getByRole('button', { name: 'Next' }).disabled).toBe(true);
});

test('stable clip IDs preserve card identity when item order changes', () => {
  const { rerender } = render(<EvidenceGrid clips={clips.slice(0, 2)} page={1} />);
  const firstCard = screen.getAllByRole('article')[0];
  rerender(<EvidenceGrid clips={[clips[1], clips[0]]} page={1} />);
  expect(screen.getAllByRole('article')[1]).toBe(firstCard);
});

test('real app page changes preserve theme and do not rerender ThemeToggle', async () => {
  const user = userEvent.setup();
  const renderSpy = vi.spyOn(ThemeToggle, 'type');
  render(<AppProvider><App /></AppProvider>);
  const initialRenders = renderSpy.mock.calls.length;
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByRole('status').textContent).toBe('Page 2 of 3');
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(renderSpy.mock.calls.length).toBe(initialRenders);
  await user.click(screen.getByRole('button', { name: 'Toggle theme' }));
  expect(document.documentElement.dataset.theme).toBe('light');
  expect(screen.getByRole('status').textContent).toBe('Page 2 of 3');
  expect(screen.getByText(/Demonstration data only/)).toBeTruthy();
});
