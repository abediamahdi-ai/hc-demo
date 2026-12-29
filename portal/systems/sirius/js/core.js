/* Core utilities: API client, formatting (Shamsi + Gregorian), icons, toasts, modal, router helpers. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const faD = s => String(s ?? '').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
export const fa = (n, d = 0) => (n == null || n === '' || isNaN(n)) ? '—' : Number(n).toLocaleString('fa-IR', { maximumFractionDigits: d });
/** Escape then allow **bold** (used by assistant blocks). */
export const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const debounce = (fn, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

/* ---------- API ---------- */
export class ApiError extends Error { constructor(status, body) { super(body?.error || 'خطا در ارتباط با سرور'); this.status = status; this.body = body; } }
export async function api(path, { method = 'GET', body, form, quiet } = {}) {
  const headers = { 'X-Nexus': '1' }; let payload;
  if (form) payload = form; else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  let res;
  try { res = await fetch('/api/v1' + path, { method, headers, body: payload, credentials: 'same-origin' }); }
  catch (e) { if (!quiet) toast('ارتباط برقرار نشد', 'اتصال شبکه یا سرور را بررسی کنید.', 'bad'); throw new ApiError(0, { error: 'network' }); }
  const ct = res.headers.get('content-type') || ''; const data = ct.includes('json') ? await res.json() : await res.text();
  if (res.status === 401 && !path.startsWith('/auth/')) { location.hash = '#/login'; throw new ApiError(401, data); }
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

/* ---------- dates: Shamsi primary, Gregorian alongside ---------- */
const J = window.Jalali;
export const sh = (t, o = {}) => t ? J.format(new Date(t), o) : '—';
export const gr = t => t ? new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Tehran' }).format(new Date(t)) : '';
export const both = t => t ? `${sh(t)} <span class="faint ltr xs">${gr(t)}</span>` : '—';
export function ago(t) { const s = (Date.now() - new Date(t)) / 1000; if (s < 60) return 'لحظاتی پیش'; if (s < 3600) return faD(Math.floor(s / 60)) + ' دقیقه پیش'; if (s < 86400) return faD(Math.floor(s / 3600)) + ' ساعت پیش'; if (s < 86400 * 7) return faD(Math.floor(s / 86400)) + ' روز پیش'; return sh(t, { short: true }); }
export function dur(ms) { const h = Math.abs(ms) / 36e5; if (h < 1) return faD(Math.max(1, Math.round(h * 60))) + ' دقیقه'; if (h < 24) return faD(Math.round(h)) + ' ساعت'; return fa(Math.round(h / 24 * 10) / 10, 1) + ' روز'; }
export const bizDays = (h, clock = 'business') => clock === 'business' ? (h >= 8.5 ? fa(Math.round(h / 8.5 * 10) / 10, 1) + ' روز کاری' : fa(h, 1) + ' ساعت کاری') : (h >= 24 ? fa(Math.round(h / 24 * 10) / 10, 1) + ' روز' : fa(h) + ' ساعت');

/* ---------- icons (stroke, 24px grid) ---------- */
const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', inbox: 'M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5',
  track: 'M5 6a2 2 0 1 0 0 .01M19 18a2 2 0 1 0 0 .01M5 8v3a3 3 0 0 0 3 3h8a3 3 0 0 1 3 3', check: 'M20 6L9 17l-5-5', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2', cash: 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5', heart: 'M12 20s-7-4.5-9-9a5 5 0 0 1 9-3a5 5 0 0 1 9 3c-2 4.5-9 9-9 9z',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5', org: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4', up: 'M12 19V5M5 12l7-7 7 7', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  door: 'M5 21V3h11v18M16 12h.01M3 21h18', data: 'M12 3c5 0 8 1.5 8 3s-3 3-8 3-8-1.5-8-3 3-3 8-3M4 6v12c0 1.5 3 3 8 3s8-1.5 8-3V6M4 12c0 1.5 3 3 8 3s8-1.5 8-3',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M21 21l-5-5', bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0', sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M21 13a8 8 0 1 1-10-10a7 7 0 0 0 10 10z', chev: 'M6 9l6 6 6-6', chevL: 'M15 6l-6 6 6 6', chevR: 'M9 6l6 6-6 6', user: 'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8M4 21c1-4 4-6 8-6s7 2 8 6',
  users: 'M9 11a4 4 0 1 0 0-8a4 4 0 1 0 0 8M2 21c.8-3.5 3.5-5.5 7-5.5s6.2 2 7 5.5M16 3.5a4 4 0 0 1 0 7.5M18 15.5c2 .7 3.4 2.5 4 5.5', key: 'M15 7a4 4 0 1 0 .01 0M12 11l-9 9M6 17l2 2M9 14l2 2',
  flow: 'M4 5h5v5H4zM15 14h5v5h-5zM9 7.5h4a2 2 0 0 1 2 2V14', plug: 'M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4', code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  book: 'M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6M20 4v14h-6', chat: 'M4 5h16v11H9l-5 4z', chart: 'M4 20V11M10 20V5M16 20v-8M21 20H3', audit: 'M9 4h6v3H9zM6 6h12v15H6zM9 12h6M9 16h4',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', copy: 'M8 8h12v12H8zM4 16V4h12', arrowD: 'M12 5v14M6 13l6 6 6-6', arrowU: 'M12 19V5M6 11l6-6 6 6',
  info: 'M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', warn: 'M12 3l10 18H2zM12 10v4M12 17h.01', lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
  plane: 'M2 13l20-8-6 16-4-6zM12 15l4-4', calendar: 'M4 6h16v15H4zM4 10h16M9 3v4M15 3v4', gift: 'M4 10h16v11H4zM2 7h20v3H2zM12 7v14M12 7c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1',
  file: 'M14 3H6v18h12V7zM14 3v4h4', send: 'M3 11l18-8-8 18-2-8z', reset: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5', settings: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2',
  hand: 'M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-2.5 0-4-1-5.5-3L3 14.5a1.5 1.5 0 0 1 2.3-2L8 15', layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', target: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8', logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10', link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16', download: 'M12 4v12M7 11l5 5 5-5M4 20h16', paper: 'M21 4L3 11l7 2 2 7z', admin: 'M4 6h16M4 12h10M4 18h7M18 15l3 3-3 3',
  user2: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8a4 4 0 1 0 0 8M17 11l2 2 4-4', cal2: 'M8 2v4M16 2v4M3 9h18M5 5h14v16H5z', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
};
export const ic = (n, sw = 1.8) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || P.doc}"/></svg>`;
export const ORBIT = (s = 26, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="7.5" fill="#0E7C74"/><ellipse cx="20" cy="20" rx="17" ry="7" fill="none" stroke="${c}" stroke-width="2.4" transform="rotate(-25 20 20)" opacity=".85"/><circle cx="35.5" cy="13" r="2.8" fill="#E8A35E"/></svg>`;
const AVC = ['#0E7C74', '#2F62D0', '#6447BF', '#B76E18', '#C2410C', '#1F6F8B', '#9D3A62', '#4B5D7A', '#2E7D32'];
export function avatar(p, sz = 30) { if (!p) return `<span class="av" style="width:${sz}px;height:${sz}px;background:#96A0B1;font-size:${sz * .4}px">؟</span>`; const k = [...String(p.id || p.name)].reduce((a, c) => a + c.charCodeAt(0), 0) % AVC.length; const ini = String(p.name || '?').split(' ').filter(Boolean).map(w => w[0]).join('‌').slice(0, 3); return `<span class="av" style="width:${sz}px;height:${sz}px;background:${AVC[k]};font-size:${Math.round(sz * .36)}px" title="${esc(p.name)}">${esc(ini)}</span>`; }

/* ---------- toasts & overlays ---------- */
export function toast(title, msg = '', kind = '') { const el = document.createElement('div'); el.className = 'toast ' + kind; el.innerHTML = `<div><b>${esc(title)}</b>${msg ? esc(msg) : ''}</div>`; $('#toasts').appendChild(el); setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = 0; setTimeout(() => el.remove(), 320); }, 4200); }
export function modal(html, { wide = false, onClose, cls = '' } = {}) {
  const host = $('#overlay'); host.innerHTML = `<div class="scrim"></div><div class="modal ${wide ? 'wide' : ''} ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { host.innerHTML = ''; document.removeEventListener('keydown', onKey); onClose && onClose(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey); $('.scrim', host).onclick = close; host.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
  return { el: $('.modal', host), close };
}
export function confirmBox(title, text, okLabel = 'تأیید', danger = false) {
  return new Promise(res => { const m = modal(`<h2>${esc(title)}</h2><p class="muted">${esc(text)}</p><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn" data-close>انصراف</button><button class="btn ${danger ? 'danger' : 'pri'}" id="cfOk">${esc(okLabel)}</button></div>`, { onClose: () => res(false) }); $('#cfOk', m.el).onclick = () => { res(true); $('#overlay').innerHTML = ''; }; });
}
export function errMsg(e) { return e?.body?.error || e?.message || 'خطا'; }
export async function guard(btn, fn) { if (btn) btn.classList.add('loading'); try { return await fn(); } catch (e) { if (e.status !== 401) toast('انجام نشد', errMsg(e), 'bad'); throw e; } finally { if (btn) btn.classList.remove('loading'); } }

/* ---------- small renderers ---------- */
export const STATUS_CHIP = { open: ['در جریان', 'accent'], waiting_info: ['منتظر پاسخ', 'you'], done: ['انجام شد', 'ok'], rejected: ['رد شد', 'bad'], cancelled: ['لغو شد', ''] };
export const statusChip = s => { const [t, k] = STATUS_CHIP[s] || [s, '']; return `<span class="chip ${k}">${t}</span>`; };
export function slaChip(s) { if (!s) return ''; const k = s.cls === 'bad' ? 'bad' : s.cls === 'warn' ? 'warn' : 'ok'; const left = s.dueAt - Date.now(); return `<span class="chip ${k}">${ic('clock')}${left >= 0 ? dur(left) + ' مانده' : dur(-left) + ' تأخیر'}</span>`; }
export function rail(progress) { return `<div class="rail" aria-hidden="true">${progress.map((s, i) => `${i ? `<i class="${s === 'done' || s === 'current' || s === 'waiting' || s === 'rejected' ? 'd' : ''}"></i>` : ''}<b class="${s === 'done' ? 'd' : s === 'current' ? 'c' : s === 'waiting' ? 'w' : s === 'rejected' ? 'r' : s === 'skipped' ? 's' : ''}"></b>`).join('')}</div>`; }
export const empty = (title, text = '', icon = 'inbox') => `<div class="empty">${ic(icon)}<b>${esc(title)}</b>${esc(text)}</div>`;
export const skel = (n = 3, h = 90) => Array.from({ length: n }, () => `<div class="skel" style="height:${h}px;margin-bottom:12px"></div>`).join('');
