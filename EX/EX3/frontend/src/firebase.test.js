import { afterEach, expect, test, vi } from 'vitest';

const sdk = vi.hoisted(() => ({ initialize: vi.fn(() => ({})), getAuth: vi.fn(() => ({})) }));
vi.mock('firebase/app', () => ({ initializeApp: sdk.initialize, getApps: () => [], getApp: vi.fn() }));
vi.mock('firebase/auth', () => ({ getAuth: sdk.getAuth }));
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); vi.resetModules(); });

test('missing config does not initialize Firebase and names the missing variables', async () => {
  for (const key of ['API_KEY', 'AUTH_DOMAIN', 'PROJECT_ID', 'APP_ID']) vi.stubEnv(`VITE_FIREBASE_${key}`, '');
  const config = await import('./firebase.js');
  expect(config.auth).toBeNull();
  expect(config.firebaseSetupError).toContain('VITE_FIREBASE_API_KEY');
  expect(sdk.initialize).not.toHaveBeenCalled();
});

test('provided config initializes the Modular SDK', async () => {
  for (const key of ['API_KEY', 'AUTH_DOMAIN', 'PROJECT_ID', 'APP_ID']) vi.stubEnv(`VITE_FIREBASE_${key}`, 'test-config');
  const config = await import('./firebase.js');
  expect(config.firebaseSetupError).toBe('');
  expect(sdk.initialize).toHaveBeenCalledWith(expect.objectContaining({ apiKey: 'test-config', projectId: 'test-config' }));
  expect(sdk.getAuth).toHaveBeenCalledTimes(1);
});
