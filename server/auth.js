import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import { db, DATA_DIR, sanitizeUser } from './db.js';

export const COOKIE_NAME = 'rhema_session';
const TOKEN_TTL = '7d';

function loadSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) return process.env.JWT_SECRET;
  const secretFile = path.join(DATA_DIR, '.jwt-secret');
  try {
    if (fs.existsSync(secretFile)) {
      const existing = fs.readFileSync(secretFile, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(secretFile, generated, { encoding: 'utf8', mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(48).toString('hex');
  }
}

const SECRET = loadSecret();

export function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, SECRET, { expiresIn: TOKEN_TTL });
}

export function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: 'Authentification requise.' });
  try {
    const payload = jwt.verify(token, SECRET);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(payload.sub));
    if (!user || !user.active) {
      clearSessionCookie(res);
      return res.status(401).json({ error: 'Session expirée. Veuillez vous reconnecter.' });
    }
    req.user = user;
    next();
  } catch {
    clearSessionCookie(res);
    return res.status(401).json({ error: 'Session expirée. Veuillez vous reconnecter.' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Authentification requise.' });
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: "Action réservée à l'administrateur." });
  }
  next();
}

/** Limiteur simple en mémoire (par clé) pour les tentatives de connexion. */
const attempts = new Map();
export function loginRateLimit(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const max = 12;
  let entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    entry = { count: 0, resetAt: now + windowMs };
    attempts.set(key, entry);
  }
  if (entry.count >= max) {
    const minutes = Math.ceil((entry.resetAt - now) / 60000);
    return res.status(429).json({
      error: `Trop de tentatives de connexion. Réessayez dans ${minutes} minute${minutes > 1 ? 's' : ''}.`,
    });
  }
  entry.count += 1;
  res.on('finish', () => {
    if (res.statusCode === 200 && entry) entry.count = 0;
  });
  next();
}

/** Limiteur pour le formulaire de contact. */
const messageHits = new Map();
export function contactRateLimit(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const max = 10;
  let entry = messageHits.get(key);
  if (!entry || entry.resetAt < now) {
    entry = { count: 0, resetAt: now + windowMs };
    messageHits.set(key, entry);
  }
  if (entry.count >= max) {
    return res.status(429).json({ error: 'Trop de messages envoyés. Merci de réessayer dans quelques minutes.' });
  }
  entry.count += 1;
  next();
}

export { sanitizeUser };
