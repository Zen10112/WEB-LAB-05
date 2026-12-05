import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const sdk = vi.hoisted(() => ({
  subscribe: vi.fn(), login: vi.fn(), unsubscribe: vi.fn(),
}));
vi.mock('./firebase.js', () => ({ auth: {}, firebaseSetupError: '' }));
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: sdk.subscribe,
  signInWithPopup: sdk.login,
  GoogleAuthProvider: class {},
}));
import App from './App.jsx';

beforeEach(() => {
  sdk.subscribe.mockImplementation((auth, callback) => {
    callback(null);
    return sdk.unsubscribe;
  });
});
afterEach(() => { cleanup(); vi.resetAllMocks(); });

test('signed-out chat shows Google login and an inactive message composer', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: 'Sign in with Google' })).toBeTruthy();
  expect(screen.getByLabelText('Message').disabled).toBe(true);
  expect(screen.getByRole('button', { name: 'Send' }).disabled).toBe(true);
});

test('popup sign-in displays the authenticated user', async () => {
  sdk.login.mockImplementation(async () => {
    sdk.subscribe.mock.calls[0][1]({ displayName: 'Test student', email: 'test@example.com' });
  });
  render(<App />);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Sign in with Google' }));
  expect(sdk.login).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Test student')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Sign in with Google' })).toBeNull();
});

test('popup cancellation is shown and permits another sign-in attempt', async () => {
  sdk.login.mockRejectedValue({ code: 'auth/popup-closed-by-user' });
  render(<App />);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Sign in with Google' }));
  expect(screen.getByRole('alert').textContent).toMatch(/closed/);
  expect(screen.getByRole('button', { name: 'Sign in with Google' }).disabled).toBe(false);
});

test('unmount unsubscribes from auth state', () => {
  const { unmount } = render(<App />);
  unmount();
  expect(sdk.unsubscribe).toHaveBeenCalledTimes(1);
});
