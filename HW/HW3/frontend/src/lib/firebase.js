import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';

export function getFirebaseConfig(env = import.meta.env) {
  return {
    apiKey: env?.VITE_FIREBASE_API_KEY || '',
    authDomain: env?.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: env?.VITE_FIREBASE_PROJECT_ID || '',
    appId: env?.VITE_FIREBASE_APP_ID || '',
  };
}

export function isFirebaseConfigured(env = import.meta.env) {
  const cfg = getFirebaseConfig(env);
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
}

let cachedAuth = null;
export const googleProvider = new GoogleAuthProvider();

export function getFirebaseAuth(env = import.meta.env) {
  if (!isFirebaseConfigured(env)) {
    return null;
  }
  if (cachedAuth) {
    return cachedAuth;
  }
  const app =
    getApps().length > 0 ? getApps()[0] : initializeApp(getFirebaseConfig(env));
  cachedAuth = getAuth(app);
  return cachedAuth;
}

export async function signInWithGoogle(env = import.meta.env) {
  const auth = getFirebaseAuth(env);
  if (!auth) {
    throw new Error(
      'Firebase is not configured. Set VITE_FIREBASE_* variables in frontend/.env.',
    );
  }
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutUser(env = import.meta.env) {
  const auth = getFirebaseAuth(env);
  if (!auth) return;
  await signOut(auth);
}

export function subscribeAuthState(callback, env = import.meta.env) {
  const auth = getFirebaseAuth(env);
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
