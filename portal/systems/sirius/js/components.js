/* Reusable widgets: Jalali date picker, person picker, file uploader, route timeline, tracking card. */
import { $, $$, esc, fa, faD, ic, api, avatar, toast, errMsg, sh, gr, both, rail, statusChip, slaChip, ago, bizDays, debounce } from './core.js';
const J = window.Jalali;

/* ---------- Jalali date picker: value is ISO yyyy-mm-dd (Gregorian), display is Shamsi ---------- */
export function jdateHtml(id, iso) { return `<div class="jd" data-jd="${id}"><button type="button" class="inp" id="${id}" data-iso="${esc(iso || '')}">${ic('calendar')}<span class="${iso ? '' : 'ph'}">${iso ? jdLabel(iso) : 'انتخاب تاریخ'}</span></button></div>`; }
function jdLabel(iso) { const j = J.fromIsoDate(iso); if (!j) return iso; return `${faD(j.jd)} ${J.MONTHS[j.jm - 1]} ${faD(j.jy)} <span class="faint ltr xs">${gr(iso + 'T12:00:00Z')}</span>`; }
export function bindJdate(root, holidays = new Set(), onChange) {
  $$('[data-jd]', root).forEach(w => {
    const btn = $('button', w); let pop = null;
    const close = () => { pop?.remove(); pop = null; document.removeEventListener('mousedown', outside); };
    const outside = e => { if (!w.contains(e.target)) close(); };
    const draw = (jy, jm) => {
      const sel = btn.dataset.iso ? J.fromIsoDate(btn.dataset.iso) : null; const t = J.tehranParts(Date.now()); const today = J.toJalaali(t.gy, t.gm, t.gd);
      const first = J.toGregorian(jy, jm, 1); const wd = (new Date(Date.UTC(first.gy, first.gm - 1, first.gd)).getUTCDay() + 1) % 7; // Saturday = 0
      const n = J.monthLength(jy, jm); let cells = '';
      for (let i = 0; i < wd; i++) cells += '<span></span>';
      for (let d = 1; d <= n; d++) { const iso = J.toIsoDate(jy, jm, d); const col = (wd + d - 1) % 7; const cls = [sel && sel.jy === jy && sel.jm === jm && sel.jd === d ? 'sel' : '', today.jy === jy && today.jm === jm && today.jd === d ? 'today' : '', col === 6 ? 'off' : '', holidays.has(iso) ? 'hol' : ''].join(' '); cells += `<button type="button" class="d ${cls}" data-d="${iso}" title="${gr(iso + 'T12:00:00Z')}">${faD(d)}</button>`; }
      pop.innerHTML = `<div class="hd"><button type="button" class="btn ghost xs" data-nav="-1" aria-label="ماه قبل">${ic('chevR')}</button><span>${J.MONTHS[jm - 1]} ${faD(jy)}</span><button type="button" class="btn ghost xs" data-nav="1" aria-label="ماه بعد">${ic('chevL')}</button></div><div class="grid7">${J.WEEKDAYS.map(x => `<span class="wd">${x}</span>`).join('')}${cells}</div><div class="ft"><button type="button" class="btn ghost xs" data-today="1">امروز</button>${btn.dataset.iso ? '<button type="button" class="btn ghost xs" data-clear="1">پاک کردن</button>' : ''}</div>`;
      pop.onclick = e => {
        const b = e.target.closest('button'); if (!b) return; e.preventDefault();
        if (b.dataset.nav) { let m = jm + +b.dataset.nav, y = jy; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } draw(y, m); }
        else if (b.dataset.d || b.dataset.today || b.dataset.clear) { const iso = b.dataset.clear ? '' : b.dataset.d || J.toIsoDate(today.jy, today.jm, today.jd); btn.dataset.iso = iso; btn.innerHTML = `${ic('calendar')}<span class="${iso ? '' : 'ph'}">${iso ? jdLabel(iso) : 'انتخاب تاریخ'}</span>`; close(); onChange && onChange(iso); }
      };
    };
    btn.onclick = () => { if (pop) return close(); pop = document.createElement('div'); pop.className = 'jd-pop'; w.appendChild(pop); const s = btn.dataset.iso ? J.fromIsoDate(btn.dataset.iso) : (() => { const t = J.tehranParts(Date.now()); return J.toJalaali(t.gy, t.gm, t.gd); })(); draw(s.jy, s.jm); setTimeout(() => document.addEventListener('mousedown', outside), 0); };
  });
}

/* ---------- person picker (async search) ---------- */
export function personHtml(id, person) { return `<div class="pp" data-pp="${id}"><input type="hidden" id="${id}" value="${esc(person?.id || '')}"><div class="pp-val" ${person ? '' : 'hidden'}>${person ? avatar(person, 26) : ''}<span class="grow ell">${person ? `${esc(person.name)} <span class="muted xs">${esc(person.title || '')}</span>` : ''}</span><button type="button" class="btn ghost xs" data-ppclear aria-label="حذف">${ic('x')}</button></div><input type="search" class="pp-q" placeholder="جستجوی نام، عنوان یا واحد…" autocomplete="off" ${person ? 'hidden' : ''}><div class="pp-list" hidden></div></div>`; }
export function bindPeople(root, onChange, scope = '') {
  $$('[data-pp]', root).forEach(w => {
    const hid = $('input[type=hidden]', w), q = $('.pp-q', w), list = $('.pp-list', w), val = $('.pp-val', w); let items = [], sel = 0;
    const show = p => { hid.value = p?.id || ''; if (p) { val.hidden = false; q.hidden = true; val.querySelector('.grow').innerHTML = `${esc(p.name)} <span class="muted xs">${esc(p.title || '')}</span>`; val.querySelector('.av')?.remove(); val.insertAdjacentHTML('afterbegin', avatar(p, 26)); } else { val.hidden = true; q.hidden = false; q.value = ''; q.focus(); } list.hidden = true; onChange && onChange(p); };
    const draw = () => { list.hidden = !items.length; list.innerHTML = items.map((p, i) => `<button type="button" class="${i === sel ? 'sel' : ''}" data-i="${i}">${avatar(p, 28)}<span class="grow"><b class="sm">${esc(p.name)}</b><span class="xs muted" style="display:block">${esc(p.title)} · ${esc(p.unit)}</span></span></button>`).join(''); };
    const search = debounce(async () => { try { items = await api('/people/search?q=' + encodeURIComponent(q.value) + (scope ? '&scope=' + scope : ''), { quiet: true }); sel = 0; draw(); } catch (_) { } }, 200);
    q.addEventListener('input', search); q.addEventListener('focus', search);
    q.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); draw(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); } if (e.key === 'Enter' && items[sel]) { e.preventDefault(); show(items[sel]); } if (e.key === 'Escape') list.hidden = true; });
    list.addEventListener('mousedown', e => { const b = e.target.closest('[data-i]'); if (b) { e.preventDefault(); show(items[+b.dataset.i]); } });
    q.addEventListener('blur', () => setTimeout(() => list.hidden = true, 150));
    $('[data-ppclear]', w).onclick = () => show(null);
  });
}

/* ---------- file uploader ---------- */
export function filesHtml(id, files = []) { return `<div data-up="${id}"><label class="drop" for="${id}_in">${ic('upload')}<span>فایل را اینجا رها کنید یا <b>انتخاب کنید</b></span><span class="xs faint" style="display:block">PDF، تصویر، Word یا Excel</span></label><input type="file" id="${id}_in" hidden multiple><div class="files">${files.map(fileRow).join('')}</div></div>`; }
const fileRow = f => `<div class="f" data-fid="${esc(f.id)}">${ic('file')}<span class="grow ell">${esc(f.name)}</span><span class="xs faint">${f.size ? fa(Math.round(f.size / 1024)) + ' KB' : ''}</span><button type="button" class="btn ghost xs" data-fdel aria-label="حذف">${ic('x')}</button></div>`;
export function bindFiles(root, fieldId, onChange) {
  $$('[data-up]', root).forEach(w => {
    const inp = $('input[type=file]', w), list = $('.files', w), drop = $('.drop', w);
    const send = async files => { for (const f of files) { const row = document.createElement('div'); row.className = 'f'; row.innerHTML = `${ic('upload')}<span class="grow ell">${esc(f.name)}</span><span class="xs faint">در حال بارگذاری…</span>`; list.appendChild(row); try { const fd = new FormData(); fd.append('file', f); fd.append('field', w.dataset.up); const r = await api('/files', { method: 'POST', form: fd }); row.outerHTML = fileRow(r); onChange && onChange(); } catch (e) { row.remove(); toast('بارگذاری نشد', errMsg(e), 'bad'); } } };
    inp.onchange = () => { send([...inp.files]); inp.value = ''; };
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); send([...e.dataTransfer.files]); };
    list.onclick = e => { const d = e.target.closest('[data-fdel]'); if (d) { d.closest('.f').remove(); onChange && onChange(); } };
  });
}
export const fileIds = el => $$('.f[data-fid]', el).map(x => x.dataset.fid);

/* ---------- vertical route timeline ---------- */
export function vroute(steps, { live = false, clock = 'business', waiting = false } = {}) {
  return `<ol class="vroute">${steps.map((s, i) => {
    const st = s.skip ? 'skipped' : s.state === 'current' ? (waiting ? 'waiting' : 'current') : s.state;
    const dot = st === 'done' ? ic('check', 2.6) : st === 'rejected' ? ic('x', 2.6) : st === 'skipped' ? '–' : faD(i + 1);
    const type = s.type === 'approval' ? '<span class="chip accent">تأیید</span>' : s.type === 'parallel' ? '<span class="chip conf">موازی</span>' : s.type === 'task' ? '<span class="chip info">اجرا</span>' : '<span class="chip ok">خودکار</span>';
    let who = '';
    if (s.skip === 'cond') who = `<div class="sub">لازم نشد؛ ${esc(s.condText)} برقرار نیست</div>`;
    else if (s.skip === 'self') who = '<div class="sub">خودکار؛ تأییدکننده همان ثبت‌کننده است</div>';
    else if (s.type === 'parallel') who = `<div class="br">${s.branches.map(b => `<div>${b.state === 'done' ? `<span style="color:var(--ok)">${ic('check', 2.4)}</span>` : b.state === 'current' ? `<span style="color:var(--accent)">${ic('clock')}</span>` : `<span class="faint">${ic('minus')}</span>`}<span>${esc(b.name)}</span><span class="faint">· ${esc(b.by ? b.by.name : b.pool ? b.label : b.assignees[0]?.name || '—')}</span></div>`).join('')}</div>`;
    else if (s.type === 'notify') who = '<div class="sub">سامانه</div>';
    else { const p = s.by && s.by.id ? s.by : (s.pool ? null : s.assignees[0]); who = `<div class="who">${p ? avatar(p, 22) + `<span>${esc(p.name)}</span>` : `${ic('users')}<span>${esc(s.label)} <span class="faint">(${faD(s.assignees.length)} نفر · اولین نفر برمی‌دارد)</span></span>`}${s.note ? `<span class="chip warn">${esc(s.note)}</span>` : ''}</div>`; }
    const sub = [];
    if (s.at) sub.push(sh(s.at, { short: true, time: true }));
    else if (st === 'current' && s.slaStatus) sub.push(slaChip(s.slaStatus));
    else if (!s.skip && s.sla) sub.push('هدف: ' + bizDays(s.sla, clock));
    if (live && s.eta && !s.skip) sub.push('تا ' + sh(s.eta, { short: true }));
    if (s.condText && !s.skip) sub.push(`<span class="chip warn">شرطی: ${esc(s.condText)}</span>`);
    return `<li class="${st}"><span class="dt">${dot}</span><div class="grow"><div class="nm">${esc(s.name)} ${type}</div>${who}${sub.length ? `<div class="sub row" style="gap:6px">${sub.join(' ')}</div>` : ''}${s.stepNote ? `<div class="note xs" style="margin-top:6px">${esc(s.stepNote)}</div>` : ''}</div></li>`;
  }).join('')}</ol>`;
}

/* ---------- tracking card ---------- */
export function trackCard(r, me) {
  const you = r.holder?.you; const cur = r.current;
  return `<a class="track ${you ? 'you' : ''}" href="#/r/${r.id}">
    <div class="hd"><span class="ico ${r.confidential ? 'conf' : you ? 'you' : ''}">${ic(r.service.icon || 'doc')}</span><div class="grow"><div class="t">${esc(r.service.name)}${r.requester && r.requester.id !== me ? ` <span class="muted sm">· ${esc(r.requester.name)}</span>` : ''}</div><div class="id">${r.id}</div></div>${statusChip(r.status)}</div>
    ${rail(r.progress)}
    <div class="now"><span class="lbl">${r.status === 'open' || r.status === 'waiting_info' ? 'اکنون:' : 'وضعیت:'}</span><b>${esc(r.holder?.text || '')}</b>${cur?.sla && r.status === 'open' ? slaChip(cur.sla) : ''}</div>
    <div class="meta"><span>ثبت ${ago(r.createdAt)}</span>${r.dueAt && (r.status === 'open' || r.status === 'waiting_info') ? `<span>زمان هدف: ${sh(r.dueAt, { short: true })}</span>` : ''}${r.endedAt ? `<span>پایان: ${sh(r.endedAt, { short: true })}</span>` : ''}${r.confidential ? `<span class="chip conf">${ic('lock')}محرمانه</span>` : ''}</div></a>`;
}
export { both };
