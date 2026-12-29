import { randomBytes, scryptSync, timingSafeEqual, createHmac } from 'node:crypto';

export function headers(req, res, next) {
  // Force HTTPS on Render
  if (req.headers['x-forwarded-proto'] === 'http') return res.redirect(308, `https://${req.headers.host}${req.originalUrl}`);
  res.set({
    'Strict-Transport-Security': 'max-age=31536000',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
  });
  next();
}

export function limiter(max, minutes) {
  const hits = new Map();
  setInterval(() => hits.clear(), minutes * 60000).unref();
  return (req, res, next) => {
    const n = (hits.get(req.ip) || 0) + 1;
    hits.set(req.ip, n);
    if (n > max) return res.status(429).json({ error: 'Too many requests' });
    next();
  };
}

export function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}
export function checkPassword(password, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const a = Buffer.from(hashPassword(password, salt).split(':')[1], 'hex'), b = Buffer.from(hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

const secret = process.env.SESSION_SECRET || randomBytes(32).toString('hex');
const sign = v => createHmac('sha256', secret + (process.env.ADMIN_PASSWORD_HASH || '')).update(v).digest('hex');
export const makeToken = () => { const exp = String(Date.now() + 8 * 3600e3); return `${exp}.${sign(exp)}`; };
export function requireAdmin(req, res, next) {
  const token = /(?:^|;\s*)admin=([^;]+)/.exec(req.headers.cookie || '')?.[1] || '';
  const [exp, mac = ''] = token.split('.');
  const good = sign(exp);
  if (+exp > Date.now() && mac.length === good.length && timingSafeEqual(Buffer.from(mac), Buffer.from(good))) return next();
  res.status(401).json({ error: 'Login required' });
}

export function requireAdminRedirect(req, res, next) {
  const token = /(?:^|;\s*)admin=([^;]+)/.exec(req.headers.cookie || '')?.[1] || '';
  const [exp, mac = ''] = token.split('.');
  const good = sign(exp);
  if (+exp > Date.now() && mac.length === good.length && timingSafeEqual(Buffer.from(mac), Buffer.from(good))) return next();
  res.redirect(302, '/admin/login');
}
