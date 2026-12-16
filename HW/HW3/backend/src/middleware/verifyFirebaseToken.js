import { verifyIdToken } from '../firebaseAdmin.js';

export function createVerifyFirebaseToken(tokenVerifier = verifyIdToken) {
  return async function verifyFirebaseToken(req, res, next) {
    const authHeader = req.get('authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res
        .status(401)
        .json({ error: 'Missing or invalid Authorization Bearer token' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ error: 'Empty Bearer token' });
    }

    try {
      const user = await tokenVerifier(token);
      if (!user || !user.uid) {
        return res.status(401).json({ error: 'Invalid Firebase token' });
      }
      req.user = user;
      return next();
    } catch {
      return res
        .status(401)
        .json({ error: 'Invalid or expired Firebase Bearer token' });
    }
  };
}

export const verifyFirebaseToken = createVerifyFirebaseToken();
