import { PORT, SITE } from './config.js';
import express from 'express';
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { render } from '../dist/ssr.js';
import { db } from './db.js';
import { headers, limiter, checkPassword, makeToken, requireAdmin, requireAdminRedirect } from './security.js';
import * as pages from './pages.js';
import { isDateKey } from './dates.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(headers);
app.use(express.json({ limit: '5kb' }));

// gzip: HTML aur static text files
function send(req, res, type, body, gz, cache = 'no-cache') {
  res.type(type).set({ 'Cache-Control': cache, Vary: 'Accept-Encoding' });
  if (req.acceptsEncodings('gzip')) return res.set('Content-Encoding', 'gzip').send(gz);
  res.send(body);
}
const fixed = (path, type, text, cache) => {
  const body = Buffer.from(text), gz = gzipSync(body);
  app.get(path, (req, res) => send(req, res, type, body, gz, cache));
};

fixed('/', 'html', pages.home(SITE, render()));
fixed('/privacy', 'html', pages.privacy(SITE));
fixed('/terms', 'html', pages.terms(SITE));
fixed('/admin/login', 'html', pages.adminLogin(SITE));
fixed('/robots.txt', 'txt', `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`);
fixed('/sitemap.xml', 'xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/privacy', '/terms'].map(p => `<url><loc>${SITE}${p}</loc></url>`).join('')}</urlset>`);
for (const f of readdirSync('dist/public').filter(f => /\.(js|css|svg)$/.test(f)))
  fixed('/' + f, f.split('.').pop(), readFileSync('dist/public/' + f, 'utf8'), 'public, max-age=3600');

app.post('/api/quote', limiter(10, 10), async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot: bot
  const data = Object.fromEntries(['name', 'phone', 'from', 'to', 'goods'].map(k => [k, typeof b[k] === 'string' ? b[k].trim().slice(0, 300) : '']));
  if (data.name.length < 2 || !data.from || !data.to || !/^[6-9]\d{9}$/.test(data.phone)) return res.status(400).json({ error: 'Invalid data' });
  try {
    const quote = await db.save(data);
    if (process.env.NOTIFICATION_WEBHOOK_URL) {
      fetch(process.env.NOTIFICATION_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'new_quote',
          name: quote.name,
          phone: quote.phone,
          from: quote.from,
          to: quote.to,
          goods: quote.goods,
          createdAt: quote.createdAt,
          adminUrl: `${SITE}/admin`
        }),
        signal: AbortSignal.timeout(4000)
      }).catch(e => console.error('Notification webhook:', e.message));
    }
    res.status(201).json({ ok: true });
  }
  catch (e) { console.error(e.message); res.status(503).json({ error: 'Save failed' }); }
});

const cookie = (value, age) => `admin=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${SITE.startsWith('https') ? '; Secure' : ''}`;
app.post('/api/admin/login', limiter(5, 15), (req, res) => {
  if (!process.env.ADMIN_PASSWORD_HASH) return res.status(503).json({ error: 'Admin not set up' });
  if (!checkPassword(String(req.body?.password ?? '').slice(0, 200), process.env.ADMIN_PASSWORD_HASH)) return res.status(401).json({ error: 'Wrong password' });
  res.set('Set-Cookie', cookie(makeToken(), 28800)).json({ ok: true });
});
app.post('/api/admin/logout', (req, res) => res.set('Set-Cookie', cookie('', 0)).json({ ok: true }));
app.get('/admin', requireAdminRedirect, (req, res) => {
  res.set('Cache-Control', 'no-store').type('html').send(pages.adminDashboard(SITE));
});
app.get('/admin/', requireAdminRedirect, (req, res) => {
  res.set('Cache-Control', 'no-store').type('html').send(pages.adminDashboard(SITE));
});
app.get('/api/admin/quotes', requireAdmin, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const date = req.query.date;
  if (date !== undefined && !isDateKey(date))
    return res.status(400).json({ error: 'Invalid date' });
  const rawPage = req.query.page ?? '0';
  if (date !== undefined && (typeof rawPage !== 'string' || !/^\d+$/.test(rawPage) || Number(rawPage) > 10000))
    return res.status(400).json({ error: 'Invalid page' });
  try {
    const q = String(req.query.q ?? '').slice(0, 60);
    res.json(date === undefined ? await db.list(q) : await db.list(q, date, Number(rawPage)));
  }
  catch (e) { console.error(e.message); res.status(503).json({ error: 'Database unavailable' }); }
});
app.get('/api/admin/quotes/unread', requireAdmin, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try { res.json({ count: await db.unreadCount() }); }
  catch (e) { console.error(e.message); res.status(503).json({ error: 'Database unavailable' }); }
});
app.get('/api/admin/quotes/counts', requireAdmin, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try { res.json(await db.counts()); }
  catch (e) { console.error(e.message); res.status(503).json({ error: 'Database unavailable' }); }
});
app.get('/api/admin/quotes/activity', requireAdmin, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try { res.json(await db.activity()); }
  catch (e) { console.error(e.message); res.status(503).json({ error: 'Database unavailable' }); }
});
app.patch('/api/admin/quotes/:id/read', requireAdmin, async (req, res) => {
  if (!/^[a-f0-9]{24}$/.test(req.params.id)) return res.status(400).json({ error: 'Bad id' });
  try { await db.markRead(req.params.id); res.json({ ok: true }); }
  catch (e) { console.error(e.message); res.status(503).json({ error: 'Update failed' }); }
});
app.patch('/api/admin/quotes/read-all', requireAdmin, async (req, res) => {
  const date = req.query.date;
  if (date !== undefined && !isDateKey(date)) return res.status(400).json({ error: 'Invalid date' });
  try { await db.markAllRead(date); res.json({ ok: true }); }
  catch (e) { console.error(e.message); res.status(503).json({ error: 'Update failed' }); }
});
app.delete('/api/admin/quotes/:id', requireAdmin, async (req, res) => {
  if (!/^[a-f0-9]{24}$/.test(req.params.id)) return res.status(400).json({ error: 'Bad id' });
  try { await db.remove(req.params.id); res.json({ ok: true }); }
  catch (e) { console.error(e.message); res.status(503).json({ error: 'Delete failed' }); }
});

app.use(express.static('dist/public', { maxAge: '1d', index: false }));
const missing = pages.notFound(SITE);
app.use((req, res) => res.status(404).type('html').send(missing));
app.use((err, req, res, next) => { console.error(err.message); res.status(err.status || 500).json({ error: 'Request failed' }); });
app.listen(PORT, () => console.log(`Running on ${SITE}`));
