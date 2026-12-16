import { describe, expect, it } from 'vitest';
import {
  getFirebaseConfig,
  isFirebaseConfigured,
  signInWithGoogle,
} from './firebase.js';

describe('HW3 Firebase v10+ Modular SDK Wrapper', () => {
  it('reads config strictly from VITE_FIREBASE_* env variables without hardcoded secrets', () => {
    const cfg = getFirebaseConfig({});
    expect(cfg.apiKey).toBe('');
    expect(cfg.projectId).toBe('');
    expect(isFirebaseConfigured({})).toBe(false);
  });

  it('throws a clear error when signInWithGoogle is called without Firebase config', async () => {
    await expect(signInWithGoogle({})).rejects.toThrow(/Firebase is not configured/i);
  });
});
