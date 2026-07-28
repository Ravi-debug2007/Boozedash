import crypto from 'crypto';
import { run, get } from '../db/db.js';

export const COOKIE_SECRET = process.env.COOKIE_SECRET || 'boozedash_cookie_secret_2026';

export async function ensureSession(req, res, next) {
  let sessionId = req.signedCookies ? req.signedCookies.bd_session_id : null;

  if (!sessionId) {
    sessionId = req.headers['x-session-id'] || crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours

    try {
      await run('INSERT OR IGNORE INTO sessions (id, expires_at) VALUES (?, ?)', [sessionId, expiresAt]);
    } catch (err) {
      console.error('Error creating session:', err);
    }

    res.cookie('bd_session_id', sessionId, {
      httpOnly: true,
      signed: true,
      secure: false, // set true in HTTPS production
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    });
  }

  req.sessionId = sessionId;
  next();
}
