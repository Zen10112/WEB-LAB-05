import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test } from 'vitest';
import { AudioMarquee } from './AudioMarquee.jsx';

afterEach(cleanup);

test('audio text has one accessible copy and a keyboard-operable animation control', async () => {
  const user = userEvent.setup();
  const { container } = render(<AudioMarquee text="Demo keyboard audio" />);
  expect(screen.getByText('Demo keyboard audio')).toBeTruthy();
  const button = screen.getByRole('button', { name: 'Pause text animation' });
  await user.tab();
  expect(document.activeElement).toBe(button);
  await user.keyboard('{Enter}');
  expect(screen.getByRole('button', { name: 'Resume text animation' })).toBeTruthy();
  expect(container.querySelector('.audio-marquee').dataset.paused).toBe('true');
  await user.keyboard(' ');
  expect(screen.getByRole('button', { name: 'Pause text animation' })).toBeTruthy();
});
