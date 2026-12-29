import { biz, title as homeTitle, description } from '../dist/ssr.js';

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const GA = /^G-[A-Z0-9]+$/.test(process.env.GA_ID || '') ? process.env.GA_ID : '';
const phones = biz.phones.map(p => `<a href="tel:+91${p}">+91 ${p}</a>`).join(', ');

export function layout(SITE, { path, title, desc, body, scripts = '', noindex = false }) {
  return `<!DOCTYPE html><html lang="en-IN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex,nofollow">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}"><meta property="og:type" content="website">
<meta property="og:image" content="${SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(biz.name)}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1b2030"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800&family=Manrope:wght@700;800&display=swap">
<link rel="stylesheet" href="/style.css?v=20261229b"></head>
<body>${body}${GA ? `<script src="/consent.js" data-ga="${GA}" defer></script>` : ''}${scripts}</body></html>`;
}

const doc = inner => `<main class="doc"><a href="/">← ${esc(biz.name)}</a>${inner}</main>`;

export const privacy = SITE => layout(SITE, {
  path: '/privacy', title: `Privacy Policy | ${biz.name}`, desc: `How ${biz.name} uses the details you send.`,
  body: doc(`<h1>Privacy Policy</h1>
<h2>What we collect</h2><p>When you submit the quote form: your name, mobile number, pickup city, destination city and goods details.</p>
<h2>Why</h2><p>Only to reply to your enquiry and arrange transport. We do not sell your details.</p>
<h2>Where it is kept</h2><p>Enquiries are stored in a MongoDB Atlas database and the website runs on Render. Encrypted backup copies are kept for up to 90 days. WhatsApp messages are handled by WhatsApp under its own policy.</p>
<h2>Cookies and analytics</h2><p>${GA ? 'Google Analytics runs only if you press Accept on the cookie banner. <button type="button" class="link" data-consent-reset>Change cookie choice</button>' : 'This website does not use analytics or advertising cookies for visitors.'} Fonts are loaded from Google Fonts.</p>
<h2>Your choices</h2><p>To see, correct or delete your details, call ${phones}.</p>`)
});

export const terms = SITE => layout(SITE, {
  path: '/terms', title: `Terms & Conditions | ${biz.name}`, desc: `Terms for using the ${biz.name} website.`,
  body: doc(`<h1>Terms &amp; Conditions</h1>
<h2>Enquiries</h2><p>Sending the form or a WhatsApp message is a request for a quote. It is not a confirmed booking.</p>
<h2>Rates and timing</h2><p>Freight rates, pickup and delivery timing are confirmed directly with our team for each consignment.</p>
<h2>Your details</h2><p>Please give correct contact, route and goods details. Do not ask us to carry goods that are not legally allowed.</p>
<h2>Website</h2><p>Information here is general and may change. See our <a href="/privacy">Privacy Policy</a>.</p>
<h2>Contact</h2><p>${esc(biz.owner)}: ${phones}</p>`)
});

export const notFound = SITE => layout(SITE, {
  path: '/404', title: `Page not found | ${biz.name}`, desc: 'Page not found.', noindex: true,
  body: `<main class="error-page">
    <a class="error-brand" href="/"><span class="brand-mark">S</span><span>SWASTIK<small>GOODS SERVICE</small></span></a>
    <div class="error-card">
      <div class="error-code">404</div>
      <span class="error-kicker">PAGE NOT FOUND</span>
      <h1>This route took a wrong turn.</h1>
      <p>The page you are looking for may have moved or no longer exists.</p>
      <a class="btn btn-primary" href="/">Back to homepage <span>→</span></a>
    </div>
  </main>`
});

export const adminLogin = SITE => layout(SITE, {
  path: '/admin/login', title: `Admin Login | ${biz.name}`, desc: 'Secure admin login', noindex: true, scripts: '<script type="module" src="/admin.js?v=20261229b"></script>',
  body: `<main class="admin-shell">
  <section id="login" class="admin-login">
    <div class="login-brand"><span class="brand-mark">S</span><div><strong>${esc(biz.name)}</strong><small>ADMIN WORKSPACE</small></div></div>
    <form id="login-form" class="login-card">
      <div class="login-icon">🔒</div>
      <p class="login-kicker">PRIVATE ACCESS</p>
      <h1>Welcome back</h1>
      <p class="login-copy">Sign in to manage customer enquiries.</p>
      <label for="password">Admin password</label>
      <input id="password" type="password" required autocomplete="current-password" placeholder="Enter your password">
      <button class="login-submit" type="submit">Open dashboard <span>→</span></button>
      <p id="msg" class="login-message" role="status"></p>
    </form>
  </section>
  </main>`
});

export const adminDashboard = SITE => layout(SITE, {
  path: '/admin', title: `Admin Dashboard | ${biz.name}`, desc: 'Secure admin dashboard', noindex: true, scripts: '<script type="module" src="/admin.js?v=20261229b"></script>',
  body: `<main class="admin-shell">
  <section id="panel" class="dashboard">
    <aside class="admin-sidebar">
      <a class="sidebar-brand" href="/"><span class="brand-mark">S</span><div><strong>${esc(biz.name)}</strong><small>ADMIN</small></div></a>
      <nav><button class="side-nav active" type="button"><span>▦</span> Enquiries</button></nav>
      <div class="sidebar-bottom"><span class="online-dot"></span><div><strong>Workspace live</strong><small>MongoDB connected</small></div></div>
    </aside>
    <div class="dashboard-main">
      <header class="dashboard-topbar">
        <div><p>BUSINESS OVERVIEW</p><h1>Enquiries</h1></div>
        <div class="top-actions"><button type="button" id="notify" class="icon-button" title="Enable browser alerts" aria-label="Enable browser alerts">◉</button><button type="button" id="refresh" class="icon-button" title="Refresh" aria-label="Refresh">↻</button><button type="button" id="logout" class="logout-button">Logout</button></div>
      </header>
      <div class="dashboard-content">
        <div class="stats-grid">
          <article class="stat-card"><div class="stat-icon total">▦</div><div><p>Total enquiries</p><strong id="stat-total">—</strong></div></article>
          <article class="stat-card"><div class="stat-icon new">●</div><div><p>New</p><strong id="stat-new">—</strong></div></article>
          <article class="stat-card"><div class="stat-icon read">✓</div><div><p>Completed</p><strong id="stat-read">—</strong></div></article>
          <article class="stat-card activity-card"><div class="activity-ring"><span id="stat-today">—</span></div><div><p>Today</p><strong id="stat-week">—</strong><small> last 7 days</small></div></article>
        </div>
        <section class="insights-grid">
          <article class="insight-card activity-chart">
            <div class="insight-heading"><div><p>7-DAY ACTIVITY</p><h2>Enquiry trend</h2></div><span id="trend-label">Live</span></div>
            <div id="activity-chart" class="activity-bars"><div class="chart-loading"></div></div>
          </article>
          <article class="insight-card response-card">
            <div class="insight-heading"><div><p>WORKLOAD</p><h2>Response status</h2></div></div>
            <div class="response-meter"><div id="response-ring" class="response-ring"><strong id="response-percent">—</strong><span>completed</span></div></div>
          </article>
        </section>
        <section class="daily-section">
          <div class="section-title-row"><div><p>DAILY OVERVIEW</p><h2>Enquiries by date</h2></div><span id="daily-total">All days</span></div>
          <div id="daily-containers" class="daily-containers"></div>
        </section>
        <section id="enquiry-workspace" class="enquiry-workspace">
          <div class="workspace-toolbar">
            <div class="filter-tabs"><button type="button" class="filter active" data-filter="all">All <span id="count-all">0</span></button><button type="button" class="filter" data-filter="unread">New <span id="count-new">0</span></button><button type="button" class="filter" data-filter="read">Read <span id="count-read">0</span></button></div>
            <label class="search-box"><span>⌕</span><input id="search" type="search" placeholder="Search name, phone or city" aria-label="Search enquiries"></label>
            <div class="toolbar-actions"><button type="button" id="mark-all" class="toolbar-button">✓ Mark all read</button><button type="button" id="export" class="toolbar-button export">⇩ Export CSV</button></div>
          </div>
          <div id="date-filter-bar" class="date-filter-bar" hidden>
            <strong id="date-filter-label"></strong>
            <div class="date-pagination"><button id="date-prev" class="toolbar-button" type="button">Previous</button><span id="date-page"></span><button id="date-next" class="toolbar-button" type="button">Next</button></div>
            <button type="button" id="clear-date" class="toolbar-button">Show all dates</button>
          </div>
          <p id="msg" class="workspace-message" role="status"></p>
          <div id="list" class="enquiry-list"></div>
        </section>
      </div>
    </div>
  </section>
  </main>`
});

export const home = (SITE, html) => layout(SITE, {
  path: '/', title: homeTitle, desc: description,
  body: `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'LocalBusiness', name: biz.name, url: SITE, image: `${SITE}/og.png`,
    telephone: biz.phones.map(p => '+91' + p), description, areaServed: 'India',
    address: { '@type': 'PostalAddress', streetAddress: biz.address, addressLocality: biz.city, addressRegion: biz.region, postalCode: biz.postalCode, addressCountry: 'IN' }
  }).replace(/</g, '\\u003c')}</script><div id="root">${html}</div>`,
  scripts: '<script src="/app.js?v=20251228h" defer></script>'
});
