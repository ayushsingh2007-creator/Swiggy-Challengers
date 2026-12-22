import { createHmac, timingSafeEqual } from 'node:crypto';
import { config } from './config.js';

export function signSession({ adminId, restaurantId = 'demo-restaurant', expiresAt }) {
  if (!config.sessionSecret) throw new Error('Admin session authentication is not configured. Set SESSION_SECRET in .env.');
  const payload = Buffer.from(JSON.stringify({ sub: adminId, restaurantId, exp: expiresAt })).toString('base64url');
  const signature = createHmac('sha256', config.sessionSecret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySession(token) {
  if (!config.sessionSecret || typeof token !== 'string') return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;
  const expected = createHmac('sha256', config.sessionSecret).update(payload).digest();
  let actual;
  try { actual = Buffer.from(signature, 'base64url'); } catch { return null; }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.sub || decoded.exp <= Date.now()) return null;
    return { adminId: decoded.sub, restaurantId: decoded.restaurantId };
  } catch { return null; }
}

export function hasAdminConfig() {
  return Boolean(config.adminEmail && config.adminPassword && config.sessionSecret);
}
