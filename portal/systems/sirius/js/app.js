/* HR Nexus · درخواست‌ها — employee app shell + views. */
import { $, $$, esc, fa, faD, rich, ic, ORBIT, api, avatar, toast, modal, confirmBox, errMsg, guard, sh, gr, both, ago, dur, bizDays, statusChip, slaChip, rail, empty, skel, debounce } from './core.js';
import { jdateHtml, bindJdate, personHtml, bindPeople, filesHtml, bindFiles, fileIds, vroute, trackCard } from './components.js';
import { orbitFab, openOrbit, orbitPage, askOrbit } from './orbit.js';
import { renderLogin, leaveLogin } from './login.js';

export const S = { me: null, cfg: null, catalog: null, notif: [], route: '' };
const root = () => $('#root');
const isAdminUser = () => S.me && S.me.perms.some(p => p.startsWith('admin.') || p === 'report.view');

/* ---------- theme ---------- */
try { const t = localStorage.getItem('nx-theme'); if (t) document.documentElement.dataset.theme = t; } catch (_) { }
const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
function toggleTheme() { const n = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('nx-theme', n); } catch (_) { } shell(); }

/* ---------- shell ---------- */
const NAV = [['home', 'خانه', 'home'], ['catalog', 'خدمات', 'grid'], ['requests', 'پیگیری', 'track'], ['inbox', 'کارتابل', 'inbox']];
function shell(active = S.route.split('/')[0] || 'home') {
  const c = S.me?.counts || {};
  const nav = NAV.map(([k, t, i]) => `<a href="#/${k}" class="${active === k ? 'cur' : ''}">${t}${k === 'inbox' && c.tasks ? `<span class="cnt">${faD(c.tasks)}</span>` : k === 'requests' && c.waiting ? `<span class="cnt">${faD(c.waiting)}</span>` : ''}</a>`).join('');
  const tab = [...NAV, ['assistant', 'سیریوس', 'chat']].map(([k, t, i]) => `<a href="#/${k}" class="${active === k ? 'cur' : ''}">${ic(i)}<span>${t}</span>${k === 'inbox' && c.tasks ? `<span class="cnt">${faD(c.tasks)}</span>` : ''}</a>`).join('');
  if (!$('#top')) root().insertAdjacentHTML('beforebegin', `<header class="topbar" id="top"></header>`);
  if (!$('#tabbar')) root().insertAdjacentHTML('afterend', `<nav class="tabbar" id="tabbar" aria-label="ناوبری"></nav>`);
  const top = $('#top');
  top.innerHTML = `<div class="in"><a class="brand" href="#/home">${ORBIT(30, 'var(--ink)')}<span>سیریوس<small>سامانه درخواست‌ها · ${esc(S.cfg?.org || '')}</small></span></a>
    <nav class="mainnav" aria-label="ناوبری اصلی">${nav}${isAdminUser() ? `<a href="#/admin/overview" class="${active === 'admin' ? 'cur' : ''}">مدیریت</a>` : ''}</nav>
    <div class="top-actions"><button class="searchbtn" id="palBtn">${ic('search')}<span>جستجوی خدمت یا شناسه</span><kbd>Ctrl K</kbd></button>
    <div style="position:relative"><button class="iconbtn" id="bellBtn" aria-label="اعلان‌ها">${ic('bell')}${c.unread ? '<span class="dot"></span>' : ''}</button><div class="pop" id="bellPop" hidden></div></div>
    <button class="iconbtn" id="themeBtn" aria-label="تغییر پوسته">${ic(isDark() ? 'sun' : 'moon')}</button>
    <div style="position:relative"><button class="userbtn" id="userBtn">${avatar(S.me, 28)}<span class="nm sm b">${esc(S.me?.name || '')}</span>${ic('chev')}</button><div class="pop" id="userPop" hidden></div></div></div></div>`;
  $('#tabbar').innerHTML = tab;
  $('#palBtn').onclick = palette; $('#themeBtn').onclick = toggleTheme;
  $('#bellBtn').onclick = e => { e.stopPropagation(); togglePop('#bellPop', bellPop); };
  $('#userBtn').onclick = e => { e.stopPropagation(); togglePop('#userPop', userPop); };
  orbitFab(S.route.startsWith('assistant') || S.route.startsWith('admin'));
}
function togglePop(sel, fill) { const p = $(sel); const open = p.hidden; $$('.pop').forEach(x => x.hidden = true); if (open) { p.hidden = false; fill(p); } }
document.addEventListener('click', e => { if (!e.target.closest('.pop, #bellBtn, #userBtn')) $$('.pop').forEach(x => x.hidden = true); });
async function bellPop(p) {
  p.innerHTML = '<div class="hd">اعلان‌ها</div>' + skel(3, 40);
  const l = await api('/notifications'); S.notif = l;
  p.innerHTML = `<div class="hd"><span>اعلان‌ها</span>${l.some(n => !n.read) ? '<button class="btn ghost xs" id="readAll">همه خوانده شد</button>' : ''}</div>` + (l.map(n => `<button class="it" data-n="${n.id}" data-r="${esc(n.requestId || '')}">${n.read ? '<span style="width:8px"></span>' : '<span class="unread"></span>'}<span class="grow"><span>${esc(n.text)}</span><span class="xs faint" style="display:block">${ago(n.at)}</span></span></button>`).join('') || empty('اعلانی ندارید', '', 'bell'));
  $('#readAll', p)?.addEventListener('click', async () => { await api('/notifications/read', { method: 'POST', body: { all: true } }); S.me.counts.unread = 0; shell(); });
  p.onclick = async e => { const b = e.target.closest('[data-n]'); if (!b) return; api('/notifications/read', { method: 'POST', body: { ids: [b.dataset.n] }, quiet: true }); p.hidden = true; if (b.dataset.r) location.hash = '#/r/' + b.dataset.r; };
}
function userPop(p) {
  const m = S.me;
  p.innerHTML = `<div class="row nw" style="padding:10px">${avatar(m, 40)}<div class="grow"><b>${esc(m.name)}</b><div class="xs muted">${esc(m.title)} · ${esc(m.unit.name || '')}</div></div></div>
  <a class="it" href="#/me">${ic('user')}<span>پروفایل و جانشین</span></a>${isAdminUser() ? `<a class="it" href="#/admin/overview">${ic('admin')}<span>کنسول مدیریت</span></a>` : ''}
  <button class="it" id="thBtn">${ic(isDark() ? 'sun' : 'moon')}<span>${isDark() ? 'پوسته روشن' : 'پوسته تیره'}</span></button><button class="it" id="logoutBtn">${ic('logout')}<span>خروج</span></button>`;
  $('#thBtn', p).onclick = toggleTheme;
  $('#logoutBtn', p).onclick = async () => { await api('/auth/logout', { method: 'POST' }); location.hash = '#/login'; location.reload(); };
}

/* ---------- command palette ---------- */
function palette() {
  const m = modal(`<input id="palQ" placeholder="خدمت، شناسه درخواست (مثلاً HR-1405-0012) یا پرسش از سیریوس…" autocomplete="off"><div class="res" id="palRes" style="position:static;box-shadow:none;border:0;max-height:60vh"></div>`, { cls: 'palette' });
  const q = $('#palQ', m.el), res = $('#palRes', m.el); let items = [], sel = 0;
  const draw = () => {
    const v = q.value.trim(); const n = normalize(v); items = [];
    if (/^[a-z]{2,4}-?1[34]\d\d-?\d{1,5}$/i.test(v.replace(/\s/g, ''))) items.push({ k: 'req', id: v.toUpperCase().replace(/\s/g, ''), t: 'باز کردن درخواست ' + v.toUpperCase() });
    const svcs = (n ? searchSvc(v) : [...(S.catalog?.services || [])].sort((a, b) => b.popularity - a.popularity)).slice(0, 7);
    svcs.forEach(s => items.push({ k: 'svc', id: s.id, t: s.name, s }));
    NAV.forEach(([k, t]) => { if (!n || normalize(t).includes(n)) items.push({ k: 'go', id: k, t: 'رفتن به ' + t }); });
    if (v) items.push({ k: 'ask', t: `از سیریوس بپرسید: «${v}»` });
    sel = Math.min(sel, items.length - 1);
    res.innerHTML = items.map((x, i) => `<button class="it ${i === sel ? 'sel' : ''}" data-i="${i}">${x.k === 'svc' ? `<span class="ico">${ic(x.s.icon || 'doc')}</span>` : x.k === 'ask' ? `<span class="ico">${ORBIT(22)}</span>` : `<span class="ico">${ic(x.k === 'req' ? 'track' : 'chevL')}</span>`}<span class="grow"><b class="sm">${esc(x.t)}</b>${x.s ? `<span class="xs muted" style="display:block">${esc(x.s.descr)}</span>` : ''}</span></button>`).join('') || empty('نتیجه‌ای نیست');
  };
  const pick = x => { m.close(); if (!x) return; if (x.k === 'svc') location.hash = '#/s/' + x.id; else if (x.k === 'req') location.hash = '#/r/' + x.id.replace(/^([A-Z]+)-?(\d{4})-?(\d+)$/, (_, a, b, c) => `${a}-${b}-${c.padStart(4, '0')}`); else if (x.k === 'go') location.hash = '#/' + x.id; else askOrbit(q.value); };
  q.oninput = () => { sel = 0; draw(); }; q.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } if (e.key === 'Enter') { e.preventDefault(); pick(items[sel]); } };
  res.onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(items[+b.dataset.i]); };
  draw(); setTimeout(() => q.focus(), 20);
}
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && S.me) { e.preventDefault(); palette(); } });
export function normalize(s) { return String(s || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[‌]/g, ' ').replace(/[آ]/g, 'ا').replace(/[؟?!.,،:;«»"()]/g, ' ').toLowerCase().replace(/\s+/g, ' ').trim(); }

/* ---------- data helpers ---------- */
export async function refreshMe() { S.me = await api('/me'); return S.me; }
async function catalog(force) { if (!S.catalog || force) S.catalog = await api('/catalog'); return S.catalog; }
function searchSvc(q) {
  const n = normalize(q); if (!n) return []; const toks = n.split(' ').filter(t => t.length > 1);
  return (S.catalog?.services || []).map(s => { const nm = normalize(s.name), hay = normalize(s.name + ' ' + s.keywords + ' ' + s.descr); let sc = nm.includes(n) ? 10 : 0; toks.forEach(t => { sc += nm.includes(t) ? 4 : hay.includes(t) ? 2 : 0; }); return { s, sc }; }).filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc).map(x => x.s);
}
const greet = () => { const h = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Tehran' }).format(new Date()); return h < 11 ? 'صبح بخیر' : h < 16 ? 'روز بخیر' : 'عصر بخیر'; };
const svcFoot = s => `<span class="chip line">${ic('clock')}${s.slaHours != null ? bizDays(s.slaHours, S.catalog?.slaClock) : '—'}</span>${s.steps ? `<span class="chip line">${faD(s.steps)} مرحله</span>` : ''}${s.confidential ? `<span class="chip conf">${ic('lock')}محرمانه</span>` : ''}${s.who && s.who !== 'all' ? '<span class="chip info">ویژه مدیران</span>' : ''}`;
const svcCard = s => `<a class="svc" href="#/s/${s.id}"><span class="ico ${s.confidential ? 'conf' : ''}">${ic(s.icon || 'doc')}</span><h4>${esc(s.name)}</h4><p>${esc(s.descr)}</p><div class="ft">${svcFoot(s)}</div></a>`;

/* =====================================================================
   VIEWS
   ===================================================================== */
async function vHome() {
  root().innerHTML = `<div class="page">${skel(1, 160)}${skel(3, 120)}</div>`;
  const [cat, mine, tasks, drafts] = await Promise.all([catalog(), api('/requests?scope=mine&status=open&limit=8'), api('/tasks'), api('/drafts')]);
  const m = S.me, c = m.counts; const pop = [...cat.services].sort((a, b) => b.popularity - a.popularity);
  const firstName = m.name.split(' ')[0];
  root().innerHTML = `<div class="page">
  <section class="hello"><div><div class="date">${greet()} · ${sh(Date.now())} <span class="ltr faint">${gr(Date.now())}</span></div><h1>${esc(firstName)}، امروز <em>چه کاری</em> را جلو ببریم؟</h1>
    <div class="ask"><div class="box">${ic('search')}<input id="ask" type="search" autocomplete="off" placeholder="بنویسید چه می‌خواهید؛ مثلاً «مرخصی سه‌روزه»، «گواهی اشتغال»، «وام»" aria-label="جستجوی خدمت"><button class="btn pri sm" id="askGo">برو</button></div><div class="res" id="askRes" hidden></div></div>
    <div class="quick">${pop.slice(0, 5).map(s => `<a class="pill" href="#/s/${s.id}">${ic(s.icon || 'doc')}${esc(s.name)}</a>`).join('')}</div></div>
    <div class="stats"><a class="stat" href="#/requests"><span class="v">${faD(c.open)}</span><span class="l">درخواست در جریان</span></a><a class="stat ${c.waiting ? 'you' : ''}" href="#/requests?f=waiting"><span class="v">${faD(c.waiting)}</span><span class="l">منتظر پاسخ شما</span></a><a class="stat ${c.tasks ? 'you' : ''}" href="#/inbox"><span class="v">${faD(c.tasks)}</span><span class="l">در کارتابل شما</span></a></div></section>
  <div class="home-grid"><section><div class="sec-h">پیگیری درخواست‌ها <span class="en">Live tracking</span></div>
    <div class="col">${mine.items.length ? mine.items.map(r => trackCard(r, m.id)).join('') : `<div class="card">${empty('درخواست بازی ندارید', 'هر درخواستی ثبت کنید، اینجا مرحله‌به‌مرحله دنبالش می‌کنید.', 'track')}</div>`}</div>
    ${mine.total > mine.items.length ? `<a class="btn ghost sm" href="#/requests" style="margin-top:10px">همه ${faD(mine.total)} درخواست ${ic('chevL')}</a>` : ''}</section>
  <aside class="col" style="gap:18px">
    ${tasks.items.length ? `<div class="card"><h3>${ic('inbox')} منتظر تصمیم شما <span class="chip you">${faD(tasks.items.length)}</span></h3>${tasks.items.slice(0, 4).map(t => taskRow(t)).join('')}<a class="btn sm" href="#/inbox" style="width:100%;margin-top:8px">کارتابل کامل</a></div>` : ''}
    ${drafts.length ? `<div class="card"><h3>${ic('edit')} پیش‌نویس‌ها</h3>${drafts.map(d => `<a class="list-it" href="#/s/${d.serviceId}"><span class="grow sm b">${esc(d.name)}</span><span class="xs faint">${ago(d.updatedAt)}</span></a>`).join('')}</div>` : ''}
    <div class="card"><h3>${ic('users')} همراهان شما</h3>
      <div class="col" style="gap:10px">${[['مدیر مستقیم', m.manager, m.managerChat], ['HRBP واحد', m.hrbp, m.hrbpChat]].map(([l, p, chat]) => p ? `<div class="row nw">${avatar(p, 36)}<div class="grow"><div class="xs muted">${l}</div><b class="sm">${esc(p.name)}</b></div>${chat ? `<a class="btn xs" href="${esc(chat)}" target="_blank" rel="noopener">${ic('chat')}پیام</a>` : ''}</div>` : '').join('')}</div></div>
  </aside></div>
  <section><div class="cat-h"><h2>خدمات پرکاربرد</h2><a class="btn ghost sm" href="#/catalog" style="margin-inline-start:auto">همه خدمات ${ic('chevL')}</a></div><div class="svc-grid">${pop.slice(0, 8).map(svcCard).join('')}</div></section></div>`;
  bindAsk(); bindTaskRows(root());
}
function taskRow(t) {
  const quick = t.actions.includes('approve') && !t.confidential;
  return `<div class="task-row" data-tid="${t.id}">${avatar(t.requester, 34)}<a class="grow" href="#/r/${t.id}" style="color:inherit;text-decoration:none"><div class="who">${esc(t.requester.name)}</div><div class="xs muted ell">${esc(t.service.name)} · ${esc(t.current?.name || '')}</div></a>${quick ? `<button class="btn ok xs" data-quick="approve" title="تأیید سریع">${ic('check')}</button>` : `<a class="btn xs" href="#/r/${t.id}">باز کردن</a>`}</div>`;
}
function bindTaskRows(el) {
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-quick]'); if (!b) return; const id = b.closest('[data-tid]').dataset.tid;
    await guard(b, () => api(`/requests/${id}/actions`, { method: 'POST', body: { action: b.dataset.quick, note: '' } }));
    toast('تأیید شد', id); await refreshMe(); route();
  });
}
function bindAsk() {
  const q = $('#ask'), res = $('#askRes'); let sel = 0, list = [];
  const draw = () => { const v = q.value.trim(); if (!v) { res.hidden = true; return; } list = searchSvc(v).slice(0, 6); res.hidden = false; res.innerHTML = list.map((s, i) => `<button class="it ${i === sel ? 'sel' : ''}" data-s="${s.id}"><span class="ico ${s.confidential ? 'conf' : ''}">${ic(s.icon || 'doc')}</span><span class="grow"><b class="sm">${esc(s.name)}</b><span class="xs muted" style="display:block">${esc(s.descr)}</span></span><span class="xs faint">${s.slaHours != null ? bizDays(s.slaHours, S.catalog.slaClock) : ''}</span></button>`).join('') + `<button class="it ${sel === list.length ? 'sel' : ''}" data-orbit="1"><span class="ico">${ORBIT(22)}</span><span class="grow sm">${list.length ? 'یا بپرسید' : 'خدمتی با این عبارت نیست؛ بپرسید'}: «${esc(v)}»</span></button>`; };
  q.oninput = () => { sel = 0; draw(); };
  q.onkeydown = e => { const n = list.length + 1; if (e.key === 'ArrowDown') { sel = (sel + 1) % n; draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = (sel - 1 + n) % n; draw(); e.preventDefault(); } if (e.key === 'Enter') { e.preventDefault(); if (list[sel]) location.hash = '#/s/' + list[sel].id; else askOrbit(q.value); } if (e.key === 'Escape') res.hidden = true; };
  res.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) location.hash = '#/s/' + b.dataset.s; else askOrbit(q.value); };
  $('#askGo').onclick = () => { const l = searchSvc(q.value); if (l[0]) location.hash = '#/s/' + l[0].id; else if (q.value.trim()) askOrbit(q.value); };
  document.addEventListener('click', e => { if (!e.target.closest('.ask')) res.hidden = true; }, { once: true });
}

/* ---------- catalog ---------- */
async function vCatalog(params) {
  const cat = await catalog(); const sel = params.get('c') || 'all'; const q = params.get('q') || '';
  let list = q ? searchSvc(q) : cat.services; if (sel !== 'all') list = list.filter(s => s.cat === sel);
  const groups = sel === 'all' && !q ? cat.categories.map(c => [c, list.filter(s => s.cat === c.id)]).filter(x => x[1].length) : [[null, list]];
  root().innerHTML = `<div class="page"><div class="row sb" style="align-items:flex-end;margin-bottom:16px"><div><div class="en">Service catalog</div><h1 style="font-size:24px;font-weight:850">خدمات سرمایه انسانی</h1><p class="muted" style="margin:2px 0 0">قبل از ثبت هر خدمت، دقیقاً می‌بینید درخواست شما نزد چه کسانی می‌رود و چقدر طول می‌کشد.</p></div>
    <div class="ask" style="width:min(380px,100%)"><div class="box" style="box-shadow:none;padding:2px 8px 2px 12px">${ic('search')}<input id="catQ" type="search" value="${esc(q)}" placeholder="جستجو در ${faD(cat.services.length)} خدمت" style="height:42px"></div></div></div>
    <div class="pillrow" style="margin-bottom:6px"><a class="pill ${sel === 'all' ? 'cur' : ''}" href="#/catalog">همه</a>${cat.categories.filter(c => cat.services.some(s => s.cat === c.id)).map(c => `<a class="pill ${sel === c.id ? 'cur' : ''}" href="#/catalog?c=${c.id}">${ic(c.icon)}${esc(c.name)}</a>`).join('')}</div>
    ${groups.map(([c, l]) => `${c ? `<div class="cat-h">${ic(c.icon)}<h2>${esc(c.name)}</h2><span class="en">${esc(c.en)}</span></div>` : '<div style="height:14px"></div>'}<div class="svc-grid">${l.map(svcCard).join('') || `<div class="card" style="grid-column:1/-1">${empty('خدمتی پیدا نشد', 'عبارت دیگری امتحان کنید یا از سیریوس بپرسید.', 'search')}<div class="row" style="justify-content:center"><button class="btn" id="askQ">${ORBIT(18)} پرسیدن از سیریوس</button></div></div>`}</div>`).join('')}
    ${cat.hidden ? `<p class="xs muted" style="margin-top:22px">${faD(cat.hidden)} خدمت ویژه مدیران یا نقش‌های خاص است و برای شما نمایش داده نمی‌شود.</p>` : ''}</div>`;
  const inp = $('#catQ'); inp.oninput = debounce(() => { location.hash = '#/catalog?' + new URLSearchParams({ ...(sel !== 'all' ? { c: sel } : {}), ...(inp.value ? { q: inp.value } : {}) }); }, 300);
  if (q) { inp.focus(); inp.setSelectionRange(q.length, q.length); }
  $('#askQ')?.addEventListener('click', () => askOrbit(q));
}

/* ---------- service form ---------- */
async function vService(id) {
  root().innerHTML = `<div class="page">${skel(1, 60)}<div class="formpage"><div>${skel(5, 64)}</div><div>${skel(1, 300)}</div></div></div>`;
  const [svc, cat] = await Promise.all([api('/catalog/' + id), catalog()]);
  const holidays = new Set();
  if (!svc.allowed) { root().innerHTML = `<div class="page"><a class="back" href="#/catalog">${ic('chevR')}کاتالوگ</a><div class="card" style="max-width:640px"><div class="row nw top"><span class="ico lg">${ic(svc.icon || 'doc')}</span><div><h1 style="font-size:20px;font-weight:850">${esc(svc.name)}</h1><p class="muted">${esc(svc.descr)}</p></div></div><div class="banner info" style="margin-top:14px">${ic('info')}<div>این فرآیند را ${svc.who.includes('manager') ? `مدیر مستقیم آغاز می‌کند. می‌توانید موضوع را با <b>${esc(svc.managerName)}</b> مطرح کنید` : 'نقش‌های مشخصی آغاز می‌کنند'}، یا پرسش خود را برای HRBP بفرستید.</div></div><div class="row" style="margin-top:14px"><a class="btn pri" href="#/s/s_ask">پرسش از منابع انسانی</a><a class="btn ghost" href="#/catalog">بازگشت</a></div></div></div>`; return; }
  const d = svc.draft || {};
  const fieldHtml = f => {
    const v = d[f.id]; const lab = `<label for="f_${f.id}">${esc(f.label)}${f.req ? '<span class="req">*</span>' : ''}</label>`;
    const hint = f.help ? `<span class="hint">${esc(f.help)}</span>` : '';
    let inner;
    if (f.type === 'checkbox') return `<div class="field full" data-w="${f.id}"><label class="check"><input type="checkbox" id="f_${f.id}" ${v ? 'checked' : ''}><span>${esc(f.label)}${f.help ? `<span class="hint" style="display:block">${esc(f.help)}</span>` : ''}</span></label><span class="err"></span></div>`;
    if (f.type === 'textarea') inner = `<textarea id="f_${f.id}" ${f.min ? `minlength="${f.min}"` : ''}>${esc(v || '')}</textarea>`;
    else if (f.type === 'select') inner = `<select id="f_${f.id}"><option value="">انتخاب کنید</option>${f.opts.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    else if (f.type === 'date') inner = jdateHtml('f_' + f.id, v);
    else if (f.type === 'person') inner = personHtml('f_' + f.id, null);
    else if (f.type === 'unit') inner = `<select id="f_${f.id}"><option value="">انتخاب واحد</option></select>`;
    else if (f.type === 'file') inner = filesHtml('f_' + f.id);
    else inner = `<input id="f_${f.id}" type="${f.type === 'number' ? 'number' : 'text'}" ${f.type === 'number' ? `inputmode="decimal" step="any" ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''}` : ''} value="${esc(v ?? '')}">`;
    return `<div class="field ${['textarea', 'file'].includes(f.type) ? 'full' : ''}" data-w="${f.id}">${lab}${inner}${hint}<span class="err"></span></div>`;
  };
  root().innerHTML = `<div class="page"><a class="back" href="#/catalog?c=${svc.cat}">${ic('chevR')}${esc(svc.catName)}</a>
  <div class="formpage"><div class="card"><div class="svc-head"><span class="ico lg ${svc.confidential ? 'conf' : ''}">${ic(svc.icon || 'doc')}</span><div class="grow"><h1>${esc(svc.name)}</h1><p>${esc(svc.descr)}</p></div></div>
    ${svc.confidential ? `<div class="banner conf" style="margin-bottom:18px">${ic('shield')}<div>این ثبت <b>محرمانه</b> است. فقط افرادی که در مسیر رسیدگی‌اند پرونده را می‌بینند. اگر گزینه «مربوط به مدیر مستقیم» را بزنید، مدیر شما هیچ اعلان یا دسترسی‌ای نخواهد داشت.</div></div>` : ''}
    ${svc.draft ? `<div class="banner info" style="margin-bottom:18px">${ic('edit')}<div class="grow">پیش‌نویس ذخیره‌شده ${ago(svc.draftAt)} بارگذاری شد.</div><button class="btn xs" id="dropDraft">شروع از نو</button></div>` : ''}
    <form id="rf" novalidate><div class="form-grid">
      ${svc.team.length ? `<div class="field full"><label for="onBehalf">درخواست برای</label><select id="onBehalf"><option value="">خودم (${esc(S.me.name)})</option>${svc.team.map(p => `<option value="${p.id}">${esc(p.name)} · ${esc(p.title)}</option>`).join('')}</select><span class="hint">به‌عنوان مدیر می‌توانید از طرف اعضای تیم ثبت کنید؛ در این حالت تأیید مدیر مستقیم خودکار انجام می‌شود.</span></div>` : ''}
      ${svc.fields.map(fieldHtml).join('')}</div>
      ${svc.docs.length ? `<div class="banner" style="margin-top:18px">${ic('file')}<div><b>مدارک لازم:</b> ${svc.docs.map(esc).join('، ')}</div></div>` : ''}
      <div class="row" style="margin-top:22px"><button class="btn pri" type="submit" id="sendBtn">${ic('send')}${svc.confidential ? 'ثبت محرمانه' : 'ثبت و ارسال'}</button><button class="btn" type="button" id="draftBtn">${ic('edit')}ذخیره پیش‌نویس</button><span class="grow"></span><span class="xs faint">بعد از ثبت، شماره پیگیری و مسیر زنده را می‌بینید.</span></div></form></div>
    <aside class="side-sticky"><div class="card"><h3>${ic('flow')} مسیر درخواست شما <span class="en">Live route</span></h3><div id="routeBox">${skel(3, 40)}</div></div>
      ${svc.faq.length ? `<div class="card"><h3>${ic('info')} پرسش‌های رایج</h3>${svc.faq.map(q => `<details style="margin-bottom:8px"><summary class="sm b" style="cursor:pointer">${esc(q[0])}</summary><p class="sm muted" style="margin:6px 0 0">${esc(q[1])}</p></details>`).join('')}</div>` : ''}
      <button class="btn" id="askSvc">${ORBIT(18)} از سیریوس درباره این خدمت بپرسید</button></aside></div></div>`;
  // populate units
  const unitSel = svc.fields.filter(f => f.type === 'unit'); if (unitSel.length) { const units = await api('/units'); unitSel.forEach(f => { const el = $('#f_' + f.id); el.insertAdjacentHTML('beforeend', units.filter(u => u.parent).map(u => `<option value="${u.id}" ${d[f.id] === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')); }); }
  const read = () => { const o = {}; svc.fields.forEach(f => { const el = $('#f_' + f.id); if (!el) return; if (f.type === 'checkbox') o[f.id] = el.checked; else if (f.type === 'date') o[f.id] = el.dataset.iso || ''; else if (f.type === 'file') o[f.id] = fileIds($(`[data-w="${f.id}"]`)); else if (f.type === 'number') o[f.id] = el.value === '' ? '' : +el.value; else o[f.id] = el.value.trim(); }); return o; };
  const preview = debounce(async () => {
    if (!$('#routeBox')) return;
    try {
      const rq = $('#onBehalf')?.value || undefined; const p = await api(`/catalog/${id}/route-preview`, { method: 'POST', body: { data: read(), requesterId: rq }, quiet: true });
      if (!$('#routeBox')) return;
      $('#routeBox').innerHTML = (p.compa ? `<div class="banner ${p.compa.ratio > 1.2 ? 'warn' : 'info'}" style="margin-bottom:12px">${ic('target')}<div>Range: ${fa(p.compa.min)} / ${fa(p.compa.mid)} / ${fa(p.compa.max)} · Compa-Ratio <b class="ltr">${p.compa.ratio.toFixed(2)}</b>${p.compa.ratio > 1.2 ? ' · نیاز به تصویب مدیرعامل' : ''}</div></div>` : '') + vroute(p.steps, { live: true, clock: p.slaClock }) + `<div class="eta"><span>پیش‌بینی پایان</span><b>${sh(p.eta)}</b></div><p class="xs faint" style="margin:8px 0 0">${p.slaClock === 'business' ? 'بر اساس روزهای کاری (شنبه تا چهارشنبه) و تعطیلات رسمی.' : ''} مسیر از چارت سازمانی و قواعد گردش‌کار محاسبه می‌شود و با تغییر فرم به‌روز می‌شود.</p>`;
    } catch (e) { if ($('#routeBox')) $('#routeBox').innerHTML = `<p class="muted sm">${esc(errMsg(e))}</p>`; }
  }, 300);
  const rf = $('#rf'); rf.addEventListener('input', preview); rf.addEventListener('change', preview);
  bindJdate(rf, holidays, preview); bindPeople(rf, preview); svc.fields.filter(f => f.type === 'file').forEach(f => bindFiles($(`[data-w="${f.id}"]`), f.id, preview));
  preview();
  $('#askSvc').onclick = () => askOrbit('راهنمای ' + svc.name);
  $('#dropDraft')?.addEventListener('click', async () => { await api('/drafts/' + id, { method: 'DELETE' }); route(); });
  $('#draftBtn').onclick = e => guard(e.currentTarget, async () => { await api('/drafts/' + id, { method: 'PUT', body: { data: read() } }); toast('پیش‌نویس ذخیره شد', 'از صفحه خانه می‌توانید ادامه دهید.'); });
  rf.onsubmit = async e => {
    e.preventDefault(); $$('.field', rf).forEach(w => { w.classList.remove('invalid'); const er = $('.err', w); if (er) er.textContent = ''; });
    try {
      const r = await guard($('#sendBtn'), () => api('/requests', { method: 'POST', body: { serviceId: id, data: read(), onBehalfOf: $('#onBehalf')?.value || undefined } }));
      toast('درخواست ثبت شد', `${r.id} · ${r.holder.text}`); await refreshMe(); location.hash = '#/r/' + r.id;
    } catch (er) {
      const f = er.body?.fields; if (f) { Object.entries(f).forEach(([k, m]) => { const w = $(`[data-w="${k}"]`); if (w) { w.classList.add('invalid'); $('.err', w).textContent = m; } }); $(`[data-w="${Object.keys(f)[0]}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
  };
}

/* ---------- my requests ---------- */
async function vRequests(params) {
  const f = params.get('f') || 'open'; const map = { open: 'open', waiting: 'waiting', closed: 'closed', all: 'all' };
  root().innerHTML = `<div class="page">${skel(4, 120)}</div>`;
  const [l, all] = await Promise.all([api(`/requests?scope=mine&status=${map[f] || 'open'}&limit=100`), api('/requests?scope=mine&status=all&limit=1')]);
  const c = S.me.counts;
  root().innerHTML = `<div class="page"><div class="row sb" style="align-items:flex-end;margin-bottom:16px"><div><div class="en">My requests</div><h1 style="font-size:24px;font-weight:850">پیگیری درخواست‌ها</h1><p class="muted" style="margin:2px 0 0">هر درخواست الان کجاست، نزد چه کسی است و تا کی باید تمام شود.</p></div><a class="btn pri" href="#/catalog">${ic('plus')}درخواست جدید</a></div>
  <div class="seg" style="margin-bottom:18px">${[['open', 'در جریان', c.open - c.waiting], ['waiting', 'منتظر پاسخ من', c.waiting], ['closed', 'بسته‌شده'], ['all', 'همه', all.total]].map(([k, t, n]) => `<button class="${f === k ? 'cur' : ''}" data-f="${k}">${t}${n != null ? `<span class="n">${faD(n)}</span>` : ''}</button>`).join('')}</div>
  <div class="grid g2">${l.items.map(r => trackCard(r, S.me.id)).join('') || `<div class="card" style="grid-column:1/-1">${empty('موردی در این دسته نیست', '', 'track')}</div>`}</div></div>`;
  $$('[data-f]').forEach(b => b.onclick = () => location.hash = '#/requests?f=' + b.dataset.f);
}

/* ---------- request detail ---------- */
const EV_IC = { s: 'send', g: 'check', r: 'x', a: 'chat', b: 'info', v: 'shield' };
async function vRequest(id) {
  root().innerHTML = `<div class="page">${skel(1, 120)}<div class="req-grid"><div>${skel(3, 90)}</div><div>${skel(1, 320)}</div></div></div>`;
  let r; try { r = await api('/requests/' + id); } catch (e) { root().innerHTML = `<div class="page"><div class="card" style="max-width:560px;margin:40px auto;text-align:center">${ic('lock')}<h2 style="margin:10px 0 4px">${e.status === 404 ? 'درخواست پیدا نشد' : 'دسترسی مجاز نیست'}</h2><p class="muted">${esc(errMsg(e))}</p><a class="btn" href="#/home">بازگشت به خانه</a></div></div>`; return; }
  const me = S.me.id; const waiting = r.status === 'waiting_info';
  const timeline = [...r.events.filter(e => e.text !== 'پیام گذاشت').map(e => ({ t: new Date(e.at), html: `<div class="ev ${e.kind}"><span class="i">${ic(EV_IC[e.kind] || 'info')}</span><div><b>${esc(e.actor.name)}</b> · ${esc(e.text)}${e.note ? `<div class="note" style="margin-top:5px">${esc(e.note)}</div>` : ''}<div class="tm">${sh(e.at, { time: true })} · <span class="ltr">${gr(e.at)}</span></div></div></div>` })),
    ...r.comments.map(c => ({ t: new Date(c.at), html: `<div class="bubble ${c.author.id === me ? 'me' : ''}">${avatar(c.author, 32)}<div><div class="who">${esc(c.author.name)}${c.source === 'jira' ? '<span class="chip info">از Jira</span>' : ''}<span class="xs faint">${ago(c.at)}</span></div><div class="body">${esc(c.body)}</div></div></div>` }))].sort((a, b) => a.t - b.t);
  const fields = r.fields.map(f => { let v = r.data[f.id]; if (f.type === 'checkbox') v = v ? 'بله' : 'خیر'; else if (f.type === 'date') v = v ? `${sh(v + 'T12:00:00Z')} <span class="faint ltr xs">${gr(v + 'T12:00:00Z')}</span>` : '—'; else if (f.type === 'file') v = (r.files.filter(x => (v || []).includes(x.id))).map(x => `<a href="${x.url}">${ic('download')} ${esc(x.name)}</a>`).join('<br>') || '—'; else if (f.type === 'person' || f.type === 'unit') v = esc(r.display?.[f.id] || v || '—'); else v = v === '' || v == null ? '—' : esc(typeof v === 'number' ? fa(v, 2) : v); return `<dt>${esc(f.label)}</dt><dd>${v}</dd>`; }).join('');
  const decide = actionPanel(r);
  root().innerHTML = `<div class="page"><a class="back" href="#/requests">${ic('chevR')}پیگیری درخواست‌ها</a>
  <div class="card"><div class="req-head"><span class="ico lg ${r.confidential ? 'conf' : ''}">${ic(r.service.icon || 'doc')}</span><div class="grow"><div class="row" style="gap:8px"><span class="mono faint">${r.id}</span>${statusChip(r.status)}${r.confidential ? `<span class="chip conf">${ic('lock')}محرمانه</span>` : ''}</div><h1>${esc(r.service.name)}</h1><div class="sm muted">${esc(r.requester.name)} · ${esc(r.requester.unit)}${r.submitter ? ` · ثبت توسط ${esc(r.submitter.name)}` : ''} · ${both(r.createdAt)}</div></div>
    <div class="row">${r.chat?.url ? `<a class="btn sm" href="${esc(r.chat.url)}" target="_blank" rel="noopener">${ic('chat')}پیام به ${esc(r.chat.name)}</a>` : ''}${r.canCancel ? '<button class="btn danger sm" id="cancelBtn">لغو درخواست</button>' : ''}</div></div>
    ${rail(r.progress)}<div class="now sm"><span class="muted">اکنون:</span> <b>${esc(r.holder.text)}</b> ${r.current?.sla ? slaChip(r.current.sla) : ''}</div></div>
  <div class="req-grid"><div class="col" style="gap:18px">${decide}
    <div class="card"><h3>${ic('doc')} اطلاعات درخواست</h3><dl class="kv">${fields}</dl></div>
    <div class="card"><h3>${ic('chat')} گفتگو و رویدادها <span class="en">Timeline</span></h3><div class="thread">${timeline.map(x => x.html).join('')}</div>
      ${r.status === 'open' || waiting ? `<form class="composer" id="cmt"><textarea id="cmtIn" placeholder="پیام برای افراد درگیر در این درخواست…" aria-label="پیام"></textarea><button class="btn pri sm" type="submit">${ic('send')}ارسال</button></form>` : ''}</div></div>
  <aside class="side-sticky"><div class="card"><h3>${ic('flow')} مسیر <span class="en">Route</span></h3>${vroute(r.path, { waiting })}${r.dueAt ? `<div class="eta"><span>زمان هدف کل</span><b>${sh(r.dueAt)}</b></div>` : ''}</div>
    <div class="card tight"><h3 style="margin-bottom:8px">${ic('plug')} Jira</h3><dl class="kv sm"><dt>کلید</dt><dd>${r.jira?.key ? (r.jira.url ? `<a class="mono" href="${esc(r.jira.url)}" target="_blank" rel="noopener">${r.jira.key}</a>` : `<span class="mono">${r.jira.key}</span>`) : r.jira?.enabled ? '<span class="faint">در صف ایجاد</span>' : '<span class="faint">اتصال غیرفعال</span>'}</dd>${r.jira?.enabled ? `<dt>همگام‌سازی</dt><dd>${r.jira.failed ? `<span class="chip bad">${faD(r.jira.failed)} خطا</span>` : r.jira.pending ? `<span class="chip warn">${faD(r.jira.pending)} در صف</span>` : '<span class="chip ok">به‌روز</span>'}${r.jira.lastSync ? ` <span class="xs faint">${ago(r.jira.lastSync)}</span>` : ''}</dd>` : ''}</dl></div></aside></div></div>`;
  bindDetail(r);
}
function actionPanel(r) {
  const a = r.actions; if (!a.length) return '';
  const st = r.path.find(s => s.state === 'current');
  if (a.includes('resubmit')) { const ask = [...r.events].reverse().find(e => e.kind === 'a'); return `<div class="decide you"><h3>${ic('chat')} پاسخ شما لازم است</h3>${ask ? `<div class="note" style="margin:8px 0 12px"><b>${esc(ask.actor.name)}:</b> ${esc(ask.note || '')}</div>` : ''}<textarea id="actNote" placeholder="پاسخ یا اطلاعات تکمیلی…"></textarea><div class="row" style="margin-top:12px"><button class="btn pri" data-act="resubmit">${ic('send')}ارسال پاسخ</button></div></div>`; }
  if (a.includes('branch')) return `<div class="decide"><h3>${ic('layers')} اقدام شما در «${esc(st.name)}»</h3><div class="col" style="gap:8px;margin-top:10px">${st.branches.map((b, i) => `<div class="row nw" style="padding:10px 12px;border:1px solid var(--line);border-radius:12px"><span class="grow"><b class="sm">${esc(b.name)}</b> <span class="xs muted">· ${esc(b.by?.name || (b.pool ? b.label : b.assignees[0]?.name || ''))}</span></span>${b.state === 'current' && b.assignees.some(x => x.id === S.me.id) ? `<button class="btn ok sm" data-act="branch" data-bi="${i}">${ic('check')}انجام شد</button>` : `<span class="chip ${b.state === 'done' ? 'ok' : ''}">${b.state === 'done' ? 'انجام شد' : 'در انتظار'}</span>`}</div>`).join('')}</div><textarea id="actNote" placeholder="توضیح (اختیاری)" style="margin-top:12px;min-height:64px"></textarea></div>`;
  const appr = st.type === 'approval';
  return `<div class="decide"><h3>${ic(appr ? 'check' : 'bolt')} ${appr ? 'تصمیم شما' : 'اقدام شما'}: ${esc(st.name)} ${st.slaStatus ? slaChip(st.slaStatus) : ''}</h3>${st.desc ? `<p class="sm muted" style="margin:0 0 8px">${esc(st.desc)}</p>` : ''}
    ${a.includes('claim') ? `<div class="banner info" style="margin:10px 0">${ic('users')}<div class="grow">این کار به ${esc(st.label)} ارجاع شده. با «برداشتن» مسئول آن می‌شوید و از کارتابل دیگران حذف می‌شود.</div><button class="btn sm" data-act="claim">برداشتن</button></div>` : ''}
    <div class="field" style="margin-top:8px"><label for="actNote">توضیح <span class="hint">(برای رد یا درخواست اطلاعات الزامی است)</span></label><textarea id="actNote" placeholder="توضیح شما در تاریخچه درخواست و Jira ثبت می‌شود"></textarea></div>
    <div class="row" style="margin-top:12px"><button class="btn ${appr ? 'ok' : 'pri'}" data-act="${appr ? 'approve' : 'complete'}">${ic('check')}${appr ? 'تأیید' : 'انجام شد'}</button><button class="btn" data-act="return">${ic('chat')}درخواست اطلاعات</button><button class="btn danger" data-act="reject">${ic('x')}رد</button></div></div>`;
}
function bindDetail(r) {
  const run = async (btn, action, extra = {}) => {
    const note = $('#actNote')?.value || '';
    if ((action === 'reject' || action === 'return') && !note.trim()) { toast('توضیح لازم است', 'برای رد یا درخواست اطلاعات، دلیل را بنویسید.', 'warn'); $('#actNote')?.focus(); return; }
    if (action === 'reject' && !(await confirmBox('رد درخواست', 'درخواست بسته می‌شود و نتیجه به درخواست‌کننده اعلام می‌شود.', 'رد کن', true))) return;
    await guard(btn, () => api(`/requests/${r.id}/actions`, { method: 'POST', body: { action, note, ...extra } }));
    const M = { approve: 'تأیید ثبت شد', complete: 'به مرحله بعد رفت', return: 'درخواست اطلاعات ارسال شد', reject: 'درخواست رد شد', resubmit: 'پاسخ ارسال شد', claim: 'مسئولیت را برداشتید', branch: 'اقدام ثبت شد', cancel: 'درخواست لغو شد' };
    toast(M[action] || 'انجام شد', r.id); await refreshMe(); shell(); route();
  };
  $$('[data-act]').forEach(b => b.onclick = () => run(b, b.dataset.act, b.dataset.bi != null ? { branch: +b.dataset.bi } : {}));
  $('#cancelBtn')?.addEventListener('click', async e => { if (await confirmBox('لغو درخواست', 'این درخواست بسته می‌شود و دیگر قابل پیگیری نیست.', 'لغو کن', true)) run(e.target, 'cancel'); });
  const f = $('#cmt'); if (f) { const t = $('#cmtIn'); t.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) f.requestSubmit(); }; f.onsubmit = async e => { e.preventDefault(); if (!t.value.trim()) return; await guard($('button', f), () => api(`/requests/${r.id}/comments`, { method: 'POST', body: { body: t.value } })); route(); }; }
}

/* ---------- inbox ---------- */
async function vInbox(params) {
  const f = params.get('f') || 'all';
  root().innerHTML = `<div class="page">${skel(5, 76)}</div>`;
  const d = await api('/tasks'); const all = d.items;
  const F = { all: () => true, appr: t => t.current?.type === 'approval', task: t => t.current?.type !== 'approval', pool: t => t.pool, late: t => (t.sla?.pct || 0) >= 75 };
  const l = all.filter(F[f] || F.all);
  root().innerHTML = `<div class="page"><div style="margin-bottom:16px"><div class="en">My tasks</div><h1 style="font-size:24px;font-weight:850">کارتابل</h1><p class="muted" style="margin:2px 0 0">کارهایی که مرحله فعلی‌شان با شماست؛ نزدیک‌ترین مهلت بالاتر است. تأییدهای ساده را می‌توانید گروهی انجام دهید.</p></div>
  <div class="seg" style="margin-bottom:16px">${[['all', 'همه'], ['appr', 'تأیید'], ['task', 'اجرا'], ['pool', 'گروهی، برداشته‌نشده'], ['late', 'نزدیک یا گذشته از مهلت']].map(([k, t]) => `<button class="${f === k ? 'cur' : ''}" data-f="${k}">${t}<span class="n">${faD(all.filter(F[k]).length)}</span></button>`).join('')}</div>
  ${l.length ? `<div class="card" style="padding:0;overflow:hidden">${l.map(t => { const s = t.sla; const bulk = t.actions.includes('approve') && !t.confidential; return `<div class="inbox-item" data-tid="${t.id}">${bulk ? `<input type="checkbox" class="bk" aria-label="انتخاب ${t.id}" style="width:18px;height:18px;accent-color:var(--accent)">` : '<span style="width:18px"></span>'}
    <a href="#/r/${t.id}" style="color:inherit;text-decoration:none;min-width:0"><div class="row nw" style="gap:10px">${avatar(t.requester, 36)}<div class="grow"><div class="t ell">${esc(t.service.name)} · ${esc(t.requester.name)}</div><div class="xs muted ell">${esc(t.current?.name || '')} · ${esc(t.requester.unit)} · <span class="mono">${t.id}</span>${t.delegatedFor ? ` · به جانشینی ${esc(t.delegatedFor)}` : ''}</div></div></div></a>
    <div class="acts">${s ? `<div style="text-align:left"><div class="slabar ${s.cls}"><i style="width:${Math.min(100, s.pct)}%"></i></div><div class="xs ${s.late ? '' : 'muted'}" style="${s.late ? 'color:var(--bad)' : ''}">${s.late ? dur(Date.now() - s.dueAt) + ' تأخیر' : dur(s.dueAt - Date.now()) + ' مانده'}</div></div>` : ''}${t.pool ? '<span class="chip warn">گروهی</span>' : ''}${t.confidential ? `<span class="chip conf">${ic('lock')}</span>` : ''}${bulk ? `<button class="btn ok xs" data-q="approve">${ic('check')}تأیید</button>` : ''}<a class="btn xs" href="#/r/${t.id}">باز کردن</a></div></div>`; }).join('')}</div>
  <div class="bulkbar" id="bulk" hidden><b id="bulkN"></b><span class="grow"></span><button class="btn ok sm" id="bulkOk">${ic('check')}تأیید گروهی</button><button class="btn ghost sm" id="bulkClear" style="color:inherit">انصراف</button></div>` : `<div class="card">${empty('کارتابل شما خالی است', 'کاری منتظر اقدام شما نیست.', 'check')}</div>`}
  ${d.recent.length ? `<div class="sec-h" style="margin-top:28px">اخیراً توسط شما رسیدگی شد</div><div class="grid g2">${d.recent.map(r => trackCard(r, S.me.id)).join('')}</div>` : ''}</div>`;
  $$('[data-f]').forEach(b => b.onclick = () => location.hash = '#/inbox?f=' + b.dataset.f);
  const upd = () => { const n = $$('.bk:checked').length; $('#bulk').hidden = !n; if (n) $('#bulkN').textContent = `${faD(n)} مورد انتخاب شده`; };
  $$('.bk').forEach(c => c.onchange = upd);
  $('#bulkClear')?.addEventListener('click', () => { $$('.bk').forEach(c => c.checked = false); upd(); });
  $('#bulkOk')?.addEventListener('click', async e => { const ids = $$('.bk:checked').map(c => c.closest('[data-tid]').dataset.tid); if (!(await confirmBox('تأیید گروهی', `${faD(ids.length)} درخواست تأیید و به مرحله بعد فرستاده می‌شود.`, 'تأیید همه'))) return; let ok = 0; for (const id of ids) { try { await api(`/requests/${id}/actions`, { method: 'POST', body: { action: 'approve', note: '' } }); ok++; } catch (_) { } } toast('تأیید گروهی انجام شد', `${faD(ok)} از ${faD(ids.length)} مورد`); await refreshMe(); shell(); route(); });
  root().addEventListener('click', async e => { const b = e.target.closest('[data-q]'); if (!b) return; const id = b.closest('[data-tid]').dataset.tid; await guard(b, () => api(`/requests/${id}/actions`, { method: 'POST', body: { action: 'approve', note: '' } })); toast('تأیید شد', id); await refreshMe(); shell(); route(); });
}

/* ---------- profile & delegation ---------- */
async function vMe() {
  const m = await refreshMe();
  root().innerHTML = `<div class="page" style="max-width:860px"><div class="card"><div class="row nw" style="gap:16px">${avatar(m, 64)}<div class="grow"><h1 style="font-size:22px;font-weight:850">${esc(m.name)}</h1><div class="muted">${esc(m.title)} · ${esc(m.unit.name)} ${m.grade ? `· <span class="ltr">${esc(m.grade)}</span>` : ''}</div><div class="row" style="margin-top:8px;gap:6px">${m.roles.map(r => `<span class="chip">${esc(r.name)}</span>`).join('')}</div></div></div>
    <hr class="sep"><dl class="kv"><dt>نام کاربری</dt><dd class="ltr" style="text-align:right">${esc(m.username)}</dd><dt>مدیر مستقیم</dt><dd>${esc(m.manager?.name || '—')}</dd><dt>HRBP</dt><dd>${esc(m.hrbp?.name || '—')}</dd><dt>تیم زیرمجموعه</dt><dd>${m.isManager ? faD(m.team) + ' نفر' : '—'}</dd></dl></div>
  ${m.policy.delegation ? `<div class="card" style="margin-top:18px"><h3>${ic('users')} جانشین کارتابل در مرخصی</h3><p class="sm muted" style="margin-top:-6px">در این بازه، کارهای جدیدی که به شما ارجاع می‌شود به جانشین می‌رسد و در تاریخچه «به جانشینی» ثبت می‌شود. کارهای قبلی در کارتابل خودتان می‌ماند.</p>
    ${m.delegate ? `<div class="banner ok" style="margin-bottom:14px">${ic('check')}<div class="grow">کارتابل شما تا ${both(m.delegate.until)} به <b>${esc(m.delegate.name)}</b> تفویض شده است.</div><button class="btn sm" id="delClear">لغو تفویض</button></div>` : ''}
    <div class="form-grid"><div class="field"><label>جانشین</label>${personHtml('delP', m.delegate)}</div><div class="field"><label>تا تاریخ</label>${jdateHtml('delU', m.delegate?.until ? new Date(m.delegate.until).toISOString().slice(0, 10) : '')}</div></div>
    <div class="row" style="margin-top:14px"><button class="btn pri" id="delSave">ذخیره تفویض</button></div></div>` : ''}</div>`;
  bindPeople(root()); bindJdate(root());
  $('#delSave')?.addEventListener('click', e => guard(e.target, async () => { const until = $('#delU').dataset.iso; await api('/me/delegation', { method: 'PUT', body: { delegateId: $('#delP').value || null, until: until ? until + 'T20:29:00Z' : null } }); toast('تفویض ذخیره شد'); route(); }));
  $('#delClear')?.addEventListener('click', e => guard(e.target, async () => { await api('/me/delegation', { method: 'PUT', body: { delegateId: null } }); toast('تفویض لغو شد'); route(); }));
}

/* ---------- login ---------- */
async function vLogin() {
  $('#top')?.remove(); $('#tabbar')?.remove(); $('.orbit-fab')?.remove(); $('.orbit')?.remove();
  const cfg = S.cfg || await api('/auth/config', { quiet: true }).catch(() => ({}));
  await renderLogin(root(), cfg, () => boot(true));
}

/* ---------- router ---------- */
export async function route() {
  const h = location.hash.replace(/^#\/?/, '') || 'home'; const [p, qs] = h.split('?'); const params = new URLSearchParams(qs || ''); const [a, b, c] = p.split('/');
  S.route = p;
  if (a === 'login') return vLogin();
  if (!S.me) return boot();
  leaveLogin();
  shell(a);
  window.scrollTo(0, 0);
  try {
    if (a === 'home' || !a) await vHome();
    else if (a === 'catalog') await vCatalog(params);
    else if (a === 's' && b) await vService(b);
    else if (a === 'r' && b) await vRequest(decodeURIComponent(b));
    else if (a === 'requests') await vRequests(params);
    else if (a === 'inbox') await vInbox(params);
    else if (a === 'me') await vMe();
    else if (a === 'assistant') orbitPage(root());
    else if (a === 'admin') { const mod = await import('./admin.js'); await mod.render(root(), b || 'overview', c, params); }
    else await vHome();
  } catch (e) { if (e.status !== 401) root().innerHTML = `<div class="page"><div class="card">${empty('نمایش این صفحه ممکن نشد', errMsg(e), 'warn')}<div class="row" style="justify-content:center"><button class="btn" onclick="location.reload()">تلاش دوباره</button></div></div></div>`; }
}
async function boot(fromLogin) {
  try { S.cfg = await api('/auth/config'); await refreshMe(); }
  catch (e) { if (e.status === 401 || e.status === 0) { location.hash = '#/login'; return vLogin(); } throw e; }
  catalog().catch(() => { });
  if (fromLogin || location.hash.startsWith('#/login')) location.hash = '#/home';
  route();
  setInterval(async () => { if (document.hidden || !S.me) return; try { const old = S.me.counts; await refreshMe(); if (old.tasks !== S.me.counts.tasks || old.unread !== S.me.counts.unread) shell(); } catch (_) { } }, 60000);
}
window.addEventListener('hashchange', () => { if (S.me || location.hash.startsWith('#/login')) route(); });
boot();
export { shell };
