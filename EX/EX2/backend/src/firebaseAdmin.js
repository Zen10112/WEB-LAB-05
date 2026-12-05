import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export const firebaseAuth = {
  async verifyIdToken(token) {
    if (!getApps().length) {
      const projectId = process.env.FIREBASE_PROJECT_ID;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
      const privateKey = process.env.FIREBASE_PRIVATE_KEY;
      if (!projectId || !clientEmail || !privateKey) {
        throw Object.assign(new Error('Firebase Admin configuration is missing'), {
          code: 'auth/configuration-unavailable',
        });
      }
      try {
        initializeApp({ credential: cert({ projectId, clientEmail, privateKey: privateKey.replace(/\\n/g, '\n') }) });
      } catch {
        throw Object.assign(new Error('Firebase Admin configuration is invalid'), {
          code: 'auth/configuration-unavailable',
        });
      }
    }
    return getAuth(getApp()).verifyIdToken(token);
  },
};
