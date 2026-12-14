import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';

// Initial salted scrypt hash (no plaintext credential stored in code or frontend)
const INITIAL_ADMIN_SCRYPT_HASH =
  '41e1f54fbbb136622c5f6fc8e1f0be10:b1cc9dc2b7e0041bef446fef38ce15cfe42fb51424fdd09cd2f9524071db50b17ff050de2ab2ab115908c8409c97ecca702cd1dd7c87ac8c64c7e6c74e4c1d68';

const COOKIE_NAME = 'abtak_admin_sid';
const SESSION_IDLE_MS = 30 * 60 * 1000; // 30 mins inactivity timeout
const REMEMBER_IDLE_MS = 24 * 60 * 60 * 1000; // 24 hours inactivity when remembered
const SESSION_MAX_MS = 8 * 60 * 60 * 1000;
const REMEMBER_MAX_MS = 7 * 24 * 60 * 60 * 1000;

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

export interface AdminSessionRecord {
  id: string;
  tokenHash: string;
  rememberMe: boolean;
  createdAt: number;
  lastActivityAt: number;
  expiresAt: number;
  userAgent: string;
}

export interface AdminAuthState {
  passwordHash: string;
  passwordUpdatedAt: string;
  sessions: AdminSessionRecord[];
}

interface LoginAttemptBucket {
  count: number;
  firstFailedAt: number;
  lockedUntil: number;
}

const failedAttemptsByIp = new Map<string, LoginAttemptBucket>();

export function getDefaultAdminAuthState(): AdminAuthState {
  return {
    passwordHash: INITIAL_ADMIN_SCRYPT_HASH,
    passwordUpdatedAt: new Date().toISOString(),
    sessions: [],
  };
}

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(plain: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const derived = crypto.scryptSync(plain, salt, 64);
    const expected = Buffer.from(hexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyAdminCredential(inputPassword: string, dbHash: string): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    const a = Buffer.from(crypto.createHash('sha256').update(inputPassword).digest());
    const b = Buffer.from(crypto.createHash('sha256').update(envPass).digest());
    return crypto.timingSafeEqual(a, b);
  }
  return verifyPasswordHash(inputPassword, dbHash || INITIAL_ADMIN_SCRYPT_HASH);
}

export function isEnvPasswordActive(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export function hashToken(rawToken: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() || 'abtak-session-pepper';
  return crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
}

export function getClientIp(req: Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export function checkBruteForceLock(ip: string): { locked: boolean; retryAfterSeconds: number } {
  const bucket = failedAttemptsByIp.get(ip);
  if (!bucket) return { locked: false, retryAfterSeconds: 0 };
  const now = Date.now();
  if (bucket.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.lockedUntil - now) / 1000)),
    };
  }
  if (now - bucket.firstFailedAt > LOCKOUT_MS) {
    failedAttemptsByIp.delete(ip);
  }
  return { locked: false, retryAfterSeconds: 0 };
}

export function recordFailedLogin(ip: string): {
  locked: boolean;
  attemptsRemaining: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const prev = failedAttemptsByIp.get(ip);
  let next: LoginAttemptBucket;
  if (!prev || now - prev.firstFailedAt > LOCKOUT_MS) {
    next = { count: 1, firstFailedAt: now, lockedUntil: 0 };
  } else {
    next = { ...prev, count: prev.count + 1 };
  }

  if (next.count >= MAX_FAILED_ATTEMPTS) {
    next.lockedUntil = now + LOCKOUT_MS;
    failedAttemptsByIp.set(ip, next);
    return {
      locked: true,
      attemptsRemaining: 0,
      retryAfterSeconds: Math.ceil(LOCKOUT_MS / 1000),
    };
  }

  failedAttemptsByIp.set(ip, next);
  return {
    locked: false,
    attemptsRemaining: MAX_FAILED_ATTEMPTS - next.count,
    retryAfterSeconds: 0,
  };
}

export function clearFailedLogins(ip: string): void {
  failedAttemptsByIp.delete(ip);
}

export function createSessionRecord(
  rememberMe: boolean,
  userAgent: string
): { rawToken: string; record: AdminSessionRecord } {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const record: AdminSessionRecord = {
    id: `sess_${crypto.randomBytes(8).toString('hex')}`,
    tokenHash: hashToken(rawToken),
    rememberMe,
    createdAt: now,
    lastActivityAt: now,
    expiresAt: now + (rememberMe ? REMEMBER_MAX_MS : SESSION_MAX_MS),
    userAgent: (userAgent || '').slice(0, 120),
  };
  return { rawToken, record };
}

export function isSessionActive(session: AdminSessionRecord, now = Date.now()): boolean {
  if (session.expiresAt <= now) return false;
  const idleLimit = session.rememberMe ? REMEMBER_IDLE_MS : SESSION_IDLE_MS;
  if (now - session.lastActivityAt > idleLimit) return false;
  return true;
}

export function extractCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  }
  return out;
}

export function extractSessionToken(req: Request): { token: string | null; viaCookie: boolean } {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    if (token) return { token, viaCookie: false };
  }
  const cookies = extractCookies(req);
  if (cookies[COOKIE_NAME]) {
    return { token: cookies[COOKIE_NAME], viaCookie: true };
  }
  return { token: null, viaCookie: false };
}

export function isHttpsRequest(req: Request): boolean {
  const xfProto = req.headers['x-forwarded-proto'];
  if (typeof xfProto === 'string' && xfProto.split(',')[0].trim() === 'https') {
    return true;
  }
  return Boolean(req.secure);
}

export function setAdminSessionCookie(
  req: Request,
  res: Response,
  rawToken: string,
  rememberMe: boolean
): void {
  const maxAge = rememberMe ? Math.floor(REMEMBER_MAX_MS / 1000) : Math.floor(SESSION_MAX_MS / 1000);
  const https = isHttpsRequest(req);
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAge}`,
  ];
  if (https) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearAdminSessionCookie(req: Request, res: Response): void {
  const https = isHttpsRequest(req);
  const attrs = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (https) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export interface AuthStorageHooks {
  getSessionByHash: (tokenHash: string) => Promise<AdminSessionRecord | null>;
  touchSession: (tokenHash: string) => Promise<void>;
  deleteSessionByHash: (tokenHash: string) => Promise<void>;
}

export function createRequireAdminMiddleware(hooks: AuthStorageHooks) {
  return async function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    const { token, viaCookie } = extractSessionToken(req);
    if (!token) {
      res.status(401).json({ error: 'Administrator authentication required.' });
      return;
    }

    // CSRF defense when relying solely on cookie authentication for mutating routes
    if (viaCookie && !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase())) {
      const requestedWith = req.headers['x-requested-with'];
      const origin = req.headers.origin;
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      let originOk = false;
      if (typeof origin === 'string' && typeof host === 'string') {
        try {
          const parsedOrigin = new URL(origin);
          originOk = parsedOrigin.host === host;
        } catch {
          originOk = false;
        }
      }
      if (requestedWith !== 'XMLHttpRequest' && !originOk) {
        res.status(403).json({ error: 'Cross-site request validation failed.' });
        return;
      }
    }

    const tokenHash = hashToken(token);
    const session = await hooks.getSessionByHash(tokenHash);
    if (!session || !isSessionActive(session)) {
      if (session) {
        await hooks.deleteSessionByHash(tokenHash);
      }
      clearAdminSessionCookie(req, res);
      res.status(401).json({ error: 'Your admin session expired due to inactivity. Please log in again.' });
      return;
    }

    await hooks.touchSession(tokenHash);
    (req as Request & { adminSessionId?: string; adminTokenHash?: string }).adminSessionId =
      session.id;
    (req as Request & { adminTokenHash?: string }).adminTokenHash = tokenHash;
    next();
  };
}
