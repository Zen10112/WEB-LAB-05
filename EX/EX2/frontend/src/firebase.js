import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
};

const required = {
  VITE_FIREBASE_API_KEY: config.apiKey,
  VITE_FIREBASE_AUTH_DOMAIN: config.authDomain,
  VITE_FIREBASE_PROJECT_ID: config.projectId,
  VITE_FIREBASE_APP_ID: config.appId,
};
const missing = Object.keys(required).filter(key => !required[key]?.trim());

export let auth = null;
export let firebaseSetupError = '';

if (missing.length) {
  firebaseSetupError = `Add ${missing.join(', ')} to frontend/.env and restart Vite.`;
} else {
  try {
    const app = getApps().length ? getApp() : initializeApp(config);
    auth = getAuth(app);
  } catch {
    firebaseSetupError = 'Firebase initialization failed. Check frontend/.env and restart Vite.';
  }
}
