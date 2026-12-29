import { quoteCsvCell } from './csv.js';

const $ = id => document.getElementById(id);
const paramsOnLoad = new URLSearchParams(location.search);
const requestedDate = paramsOnLoad.get('date');
const validDate = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const requestedPage = Number(paramsOnLoad.get('page'));
let timer, poll, latest = 0, activityRun = 0, loggedIn = false, knownUnread = null, activeFilter = 'all', activeDate = validDate(requestedDate) ? requestedDate : null, datePage = Number.isSafeInteger(requestedPage) && requestedPage >= 0 && requestedPage <= 10000 ? requestedPage : 0, datePageSize = 50, dateTotal = 0, allRows = [];
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const show = value => {
  loggedIn = value;
  if ($('login')) $('login').hidden = value;
  if ($('panel')) $('panel').hidden = !value;
  if (!value) {
    if ($('list')) $('list').replaceChildren();
    clearInterval(poll);
    knownUnread = null;
    updateUnread(0);
  } else {
    clearInterval(poll);
    poll = setInterval(() => pollUnread(), 15000);
  }
};

function updateUnread(count) {
  if ($('stat-new')) $('stat-new').textContent = count;
  if ($('count-new')) $('count-new').textContent = count;
  document.title = count ? `(${count}) Enquiries | Admin` : 'Admin';
}

async function pollUnread(initial = false) {
  if (!loggedIn) return;
  const r = await fetch('/api/admin/quotes/unread').catch(() => null);
  if (r?.status === 401) return show(false);
  if (!r?.ok) return;
  const { count } = await r.json();
  if (!initial && knownUnread !== null && count > knownUnread) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('New quote enquiry', { body: `${count - knownUnread} new enquiry received.`, tag: 'new-quote' });
    }
  }
  knownUnread = count;
  updateUnread(count);
}

async function updateCounts() {
  if (!loggedIn) return;
  const r = await fetch('/api/admin/quotes/counts').catch(() => null);
  if (r?.status === 401) return show(false);
  if (!r?.ok) return;
  const counts = await r.json();
  $('stat-total').textContent = counts.total;
  $('stat-new').textContent = counts.unread;
  $('stat-read').textContent = counts.read;
  $('count-all').textContent = counts.total;
  $('count-new').textContent = counts.unread;
  $('count-read').textContent = counts.read;
  if ($('stat-today')) $('stat-today').textContent = counts.today;
  if ($('stat-week')) $('stat-week').textContent = counts.week;
  knownUnread = counts.unread;
  updateUnread(counts.unread);
  const percent = counts.total ? Math.round((counts.read / counts.total) * 100) : 0;
  if ($('response-percent')) $('response-percent').textContent = percent + '%';
  if ($('response-ring')) $('response-ring').style.setProperty('--progress', percent);
  updateActivity();
}

function updateDateFilter() {
  const bar = $('date-filter-bar');
  if (!bar) return;
  bar.hidden = !activeDate;
  if (!activeDate) return;
  const label = new Date(activeDate + 'T12:00:00').toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const first = dateTotal ? datePage * datePageSize + 1 : 0;
  const last = Math.min((datePage + 1) * datePageSize, dateTotal);
  $('date-filter-label').textContent = `${dateTotal} enquiries for ${label}${dateTotal ? ` · Showing ${first}-${last}` : ''}`;
  $('date-page').textContent = `Page ${datePage + 1} of ${Math.max(1, Math.ceil(dateTotal / datePageSize))}`;
  $('date-prev').disabled = datePage === 0;
  $('date-next').disabled = (datePage + 1) * datePageSize >= dateTotal;
}

function updateDateUrl() {
  const params = new URLSearchParams(location.search);
  if (activeDate) {
    params.set('date', activeDate);
    params.set('page', String(datePage));
  } else {
    params.delete('date');
    params.delete('page');
  }
  const query = params.toString();
  history.replaceState(null, '', `/admin${query ? `?${query}` : ''}#enquiry-workspace`);
}

async function updateActivity() {
  const run = ++activityRun;
  const r = await fetch('/api/admin/quotes/activity').catch(() => null);
  if (run !== activityRun || !r?.ok) return;
  let rows;
  try { rows = await r.json(); } catch { return; }
  if (!Array.isArray(rows)) return;
  const byDate = new Map(rows.map(row => [row._id, row]));
  const chart = $('activity-chart');
  const containers = $('daily-containers');
  if (!chart || !containers) return;
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);
    const dateParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const part = type => dateParts.find(item => item.type === type)?.value;
    const key = `${part('year')}-${part('month')}-${part('day')}`;
    const parts = byDate.get(key) || { total: 0, unread: 0 };
    days.push({ key, total: parts.total, unread: parts.unread });
  }
  const max = Math.max(1, ...days.map(day => day.total));
  chart.replaceChildren(...days.map(day => {
    const date = new Date(day.key + 'T12:00:00');
    const label = date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short' });
    const bar = el('div', '', 'activity-bar');
    bar.append(el('strong', String(day.total), 'bar-value'), el('div', '', 'bar-track'));
    bar.lastElementChild.append(el('div', '', 'bar-fill'));
    bar.lastElementChild.firstElementChild.style.height = `${Math.max(day.total ? 18 : 5, (day.total / max) * 100)}%`;
    bar.append(el('span', label, 'bar-label'));
    return bar;
  }));
  containers.replaceChildren(...days.slice().reverse().map(day => {
    const date = new Date(day.key + 'T12:00:00');
    const label = date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: '2-digit', month: 'short' });
    const card = el('a', '', 'daily-card');
    card.href = `/admin?date=${encodeURIComponent(day.key)}#enquiry-workspace`;
    if (activeDate === day.key) card.setAttribute('aria-current', 'date');
    if (activeDate === day.key) card.classList.add('selected');
    card.append(el('div', '', 'daily-date'), el('strong', String(day.total), 'daily-count'), el('p', day.total === 1 ? 'enquiry' : 'enquiries', 'daily-label'), el('span', label, 'daily-name'));
    card.firstElementChild.append(el('span', day.key === days[6].key ? 'Today' : 'Day', 'daily-chip'));
    if (day.unread) card.append(el('span', `${day.unread} new`, 'daily-unread'));
    card.append(el('span', activeDate === day.key ? 'Viewing' : 'View enquiries →', 'daily-action'));
    return card;
  }));
  if ($('daily-total')) $('daily-total').textContent = '7 day view';
  if ($('trend-label')) $('trend-label').textContent = days.reduce((sum, day) => sum + day.total, 0) + ' this week';
}

function renderRows(rows) {
  const filtered = activeFilter === 'all' ? rows : rows.filter(q => activeFilter === 'unread' ? !q.read : q.read);
  $('list').replaceChildren();
  if (!filtered.length) {
    const emptyMessage = activeDate
      ? activeFilter === 'all' ? 'No enquiries found for this date.' : 'No enquiries for this date match this filter.'
      : activeFilter === 'all' ? 'No enquiries yet.' : 'No enquiries match this filter.';
    $('list').append(el('div', emptyMessage, 'empty-state'));
    return;
  }
  $('list').replaceChildren(...filtered.map(q => {
    const card = el('article', '', 'enquiry-card' + (q.read ? '' : ' unread'));
    const initials = (q.name || 'U').split(/\s+/).slice(0, 2).map(v => v[0]).join('').toUpperCase();
    const person = el('div', '', 'person');
    person.append(el('div', initials, 'avatar'), el('div'));
    const submittedAt = new Date(q.createdAt).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const timeLabel = el('time', `Submitted: ${submittedAt} IST`, 'person-time');
    timeLabel.dateTime = q.createdAt;
    person.lastElementChild.append(el('div', q.name, 'person-name'), timeLabel);
    const route = el('div', '', 'route');
    route.append(el('span', q.from, 'route-place'), el('span', '→', 'route-arrow'), el('span', q.to, 'route-place'));
    const details = el('div', '', 'enquiry-details');
    details.append(el('div', 'Goods', 'detail-label'), el('p', q.goods || 'Not specified', 'goods'));
    const call = el('a', 'Call ' + q.phone, 'call-button');
    call.href = 'tel:+91' + q.phone;
    const actions = el('div', '', 'card-actions');
    const read = el('button', q.read ? '✓ Read' : 'Mark read', q.read ? 'status-button read' : 'status-button');
    read.disabled = !!q.read;
    read.onclick = async () => {
      const response = await fetch('/api/admin/quotes/' + q._id + '/read', { method: 'PATCH' });
      if (response.ok) { q.read = true; renderRows(allRows); updateCounts(); }
    };
    const del = el('button', 'Delete', 'delete-button');
    del.onclick = async () => {
      if (!confirm('Delete this enquiry?')) return;
      const response = await fetch('/api/admin/quotes/' + q._id, { method: 'DELETE' });
      if (response.ok) {
        allRows = allRows.filter(row => row._id !== q._id);
        if (activeDate) {
          dateTotal = Math.max(0, dateTotal - 1);
          if (datePage > 0 && datePage * datePageSize >= dateTotal) {
            datePage -= 1;
            updateDateUrl();
            load();
            return;
          }
        }
        updateDateFilter();
        renderRows(allRows);
        updateCounts();
      }
    };
    actions.append(read, del);
    card.append(person, route, details, el('div', '', 'card-divider'), call, actions);
    if (!q.read) card.insertBefore(el('span', 'NEW', 'new-tag'), card.firstChild);
    return card;
  }));
}

async function load() {
  const run = ++latest;
  $('msg').textContent = '';
  $('list').replaceChildren(...[1, 2, 3].map(() => el('div', '', 'skeleton')));
  const params = new URLSearchParams({ q: $('search').value.trim() });
  if (activeDate) {
    params.set('date', activeDate);
    params.set('page', String(datePage));
  }
  const r = await fetch('/api/admin/quotes?' + params).catch(() => null);
  if (run !== latest) return; // purana jawab ignore
  $('list').replaceChildren();
  if (r?.status === 401) return show(false);
  show(true);
  if (!r?.ok) return ($('msg').textContent = 'Could not load enquiries. Please try again.');
  const result = await r.json();
  if (activeDate) {
    allRows = result.items;
    dateTotal = result.total;
    datePageSize = result.pageSize;
    datePage = result.page;
  } else {
    allRows = result;
    dateTotal = 0;
  }
  updateDateFilter();
  $('msg').textContent = '';
  renderRows(allRows);
  updateCounts();
}
if ($('search')) $('search').addEventListener('input', () => { clearTimeout(timer); datePage = 0; updateDateUrl(); timer = setTimeout(load, 350); }); // debounce
if ($('refresh')) $('refresh').onclick = load;
if ($('clear-date')) $('clear-date').onclick = () => {
  activeDate = null;
  datePage = 0;
  updateDateUrl();
  load();
  updateActivity();
};
if ($('date-prev')) $('date-prev').onclick = () => {
  if (datePage > 0) { datePage -= 1; updateDateUrl(); load(); }
};
if ($('date-next')) $('date-next').onclick = () => {
  if ((datePage + 1) * datePageSize < dateTotal) { datePage += 1; updateDateUrl(); load(); }
};
if ($('export')) $('export').onclick = () => {
  const rows = [['Name', 'Phone', 'Pickup', 'Destination', 'Goods', 'Status', 'Created']];
  allRows.forEach(q => rows.push([q.name, q.phone, q.from, q.to, q.goods, q.read ? 'Read' : 'New', new Date(q.createdAt).toISOString()]));
  const csv = rows.map(row => row.map(quoteCsvCell).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = el('a');
  link.href = url;
  link.download = 'swastik-enquiries-' + new Date().toISOString().slice(0, 10) + '.csv';
  link.click();
  URL.revokeObjectURL(url);
};
if ($('mark-all')) $('mark-all').onclick = async () => {
  if (!activeDate && !allRows.some(q => !q.read)) return;
  if (!confirm('Mark every enquiry as read?')) return;
  const dateQuery = activeDate ? '?date=' + encodeURIComponent(activeDate) : '';
  const r = await fetch('/api/admin/quotes/read-all' + dateQuery, { method: 'PATCH' });
  if (r.ok) { allRows.forEach(q => { q.read = true; }); renderRows(allRows); updateCounts(); }
};
document.querySelectorAll('.filter').forEach(button => button.onclick = () => {
  document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  activeFilter = button.dataset.filter;
  renderRows(allRows);
});
if ($('login-form')) $('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('password').value }) });
  $('password').value = '';
  if (r.ok) return location.assign('/admin');
  $('msg').textContent = r.status === 429 ? 'Try again after 15 minutes.' : r.status === 503 ? 'Admin password is not configured.' : 'Incorrect password.';
});
if ($('logout')) $('logout').onclick = async () => { await fetch('/api/admin/logout', { method: 'POST' }); location.assign('/admin/login'); };
if ($('notify')) $('notify').onclick = async () => {
  if (!('Notification' in window)) return ($('msg').textContent = 'Browser notifications are not supported.');
  const permission = await Notification.requestPermission();
  $('msg').textContent = permission === 'granted' ? 'New quote alerts are enabled.' : 'Browser alerts were not allowed.';
};
if ($('notify')) $('notify').hidden = !('Notification' in window);
if ($('panel')) {
  show(true);
  load();
} else {
  show(false);
}
