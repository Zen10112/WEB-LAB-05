import { firebaseAuth } from '../firebaseAdmin.js';

export async function requireAuth(req, res, next) {
  const match = /^Bearer ([^\s]+)$/i.exec(req.get('authorization') || '');
  if (!match) return res.status(401).json({ error: 'A Firebase Bearer ID token is required' });
  try {
    req.user = await firebaseAuth.verifyIdToken(match[1]);
    next();
  } catch (error) {
    if (error.code === 'auth/configuration-unavailable') {
      return res.status(503).json({ error: 'Firebase authentication is not configured' });
    }
    if (['auth/argument-error', 'auth/id-token-expired', 'auth/invalid-id-token', 'auth/id-token-revoked', 'auth/user-disabled'].includes(error.code)) {
      return res.status(401).json({ error: 'Invalid or expired Firebase ID token' });
    }
    return res.status(503).json({ error: 'Firebase authentication is temporarily unavailable' });
  }
}
