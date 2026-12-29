/* سیریوس — rule-based assistant UI. Answers come from the server (/assistant/ask) as structured blocks. */
import { $, esc, rich, ic, ORBIT, api, errMsg } from './core.js';

const st = { open: false, msgs: [], lastQ: '', busy: false };
const SUG = ['مرخصی چطور ثبت کنم؟', 'درخواست‌هایم کجاست؟', 'وام صندوق را چه کسی تصویب می‌کند؟', 'مأموریت خارج از کشور چه مسیری دارد؟', 'گواهی اشتغال چقدر طول می‌کشد؟', 'HRBP من کیست؟', 'کارتابلم چه دارد؟', 'از رفتار مدیرم شکایت دارم'];

export function orbitFab(hidden) {
  let b = $('.orbit-fab');
  if (!b) { b = document.createElement('button'); b.className = 'orbit-fab'; b.innerHTML = `${ORBIT(26, '#fff')}<span>سیریوس · دستیار</span>`; b.setAttribute('aria-label', 'باز کردن دستیار سیریوس'); b.onclick = () => openOrbit(); document.body.appendChild(b); }
  b.hidden = hidden || st.open;
}
function blocks(m) {
  return (m.blocks || []).map(b => {
    if (b.t === 'p') return `<p>${rich(b.text)}</p>`;
    if (b.t === 'list') return `<ul>${b.items.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
    if (b.t === 'route') return `<div class="route"><div class="rt">${esc(b.title)}</div><ol>${b.steps.map(s => `<li class="${s.skip ? 'skip' : ''}">${esc(s.name)} — <b>${esc(s.who)}</b>${s.sla ? ` <span class="faint">(${esc(s.sla)})</span>` : ''}${s.cond && !s.skip ? ` <span class="faint">· فقط اگر ${esc(s.cond)}</span>` : ''}${s.skip === 'self' ? ' <span class="faint">· برای شما خودکار</span>' : ''}</li>`).join('')}</ol></div>`;
    return '';
  }).join('');
}
function msgHtml(m) {
  if (m.who === 'me') return `<div class="msg me">${esc(m.text)}</div>`;
  if (m.typing) return `<div class="msg bot"><span class="typing"><i></i><i></i><i></i></span></div>`;
  return `<div class="msg bot">${blocks(m)}${m.source && m.source !== '—' ? `<span class="src">منبع: ${esc(m.source)}</span>` : ''}${m.actions?.length ? `<div class="acts">${m.actions.map(a => `<button class="btn xs" data-oa="${esc(a.action)}">${esc(a.label)}</button>`).join('')}</div>` : ''}</div>`;
}
function panelHtml(page) {
  if (!st.msgs.length) st.msgs.push({ who: 'bot', blocks: [{ t: 'p', text: 'سلام، من **سیریوس** هستم؛ دستیار سامانه درخواست‌ها. پاسخ‌هایم از تعریف واقعی خدمات، گردش‌کارها و چارت سازمانی ساخته می‌شود؛ پس مسیر و نام مسئول‌ها را دقیقاً برای خود شما می‌گویم. هرجا پاسخ قطعی نداشته باشم، به HRBP ارجاع می‌دهم.' }], source: 'سیریوس · موتور قاعده‌محور' });
  return `<div class="orbit ${page ? 'page-mode' : ''}"><div class="oh">${ORBIT(32, 'var(--ink)')}<div class="grow"><b>سیریوس</b><span>دستیار قاعده‌محور · بدون حدس</span></div>${page ? '' : `<button class="iconbtn" data-oclose aria-label="بستن">${ic('x')}</button>`}</div>
    <div class="ob">${st.msgs.map(msgHtml).join('')}</div><div class="sg">${SUG.map(s => `<button class="pill" data-os="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <form><input placeholder="پرسش خود را بنویسید…" autocomplete="off" aria-label="پیام به سیریوس"><button class="btn pri" type="submit" aria-label="ارسال">${ic('send')}</button></form></div>`;
}
let host = null;
function mount(el, page) {
  host = el; el.innerHTML = panelHtml(page);
  const ob = el.querySelector('.ob'); ob.scrollTop = ob.scrollHeight;
  const f = el.querySelector('form'), inp = f.querySelector('input');
  f.onsubmit = e => { e.preventDefault(); ask(inp.value); };
  el.querySelector('[data-oclose]')?.addEventListener('click', closeOrbit);
  el.onclick = e => { const s = e.target.closest('[data-os]'); if (s) return ask(s.dataset.os); const a = e.target.closest('[data-oa]'); if (a) act(a.dataset.oa); };
  if (!page) setTimeout(() => inp.focus(), 30);
}
export function openOrbit() { if (location.hash.startsWith('#/assistant')) return; st.open = true; let w = $('#orbitWin'); if (!w) { w = document.createElement('div'); w.id = 'orbitWin'; document.body.appendChild(w); } mount(w, false); orbitFab(true); }
export function closeOrbit() { st.open = false; $('#orbitWin')?.remove(); orbitFab(false); }
export function orbitPage(root) { $('#orbitWin')?.remove(); st.open = false; root.innerHTML = `<div class="page"><div class="row sb" style="margin-bottom:14px"><div><div class="en">سیریوس assistant</div><h1 style="font-size:24px;font-weight:850">دستیار سیریوس</h1><p class="muted" style="margin:2px 0 0">راهنمای دقیق خدمات، مسیر تأیید، مدارک، مهلت‌ها و وضعیت درخواست‌های شما.</p></div></div><div id="orbitPageHost"></div></div>`; mount($('#orbitPageHost'), true); orbitFab(true); }
export function askOrbit(q) { if (!location.hash.startsWith('#/assistant') && !st.open) openOrbit(); ask(q); }
async function ask(q) {
  q = String(q || '').trim(); if (!q || st.busy) return; st.busy = true; st.lastQ = q;
  st.msgs.push({ who: 'me', text: q }, { who: 'bot', typing: true }); rerender();
  try { const a = await api('/assistant/ask', { method: 'POST', body: { q } }); st.msgs.pop(); st.msgs.push({ who: 'bot', ...a }); }
  catch (e) { st.msgs.pop(); st.msgs.push({ who: 'bot', blocks: [{ t: 'p', text: errMsg(e) }] }); }
  st.busy = false; if (st.msgs.length > 60) st.msgs.splice(1, st.msgs.length - 60); rerender();
}
function rerender() { const page = !!$('#orbitPageHost'); const el = page ? $('#orbitPageHost') : $('#orbitWin'); if (el) mount(el, page); }
async function act(a) {
  const i = a.indexOf(':'); const k = i < 0 ? a : a.slice(0, i), v = i < 0 ? '' : a.slice(i + 1);
  if (k === 'svc') { closeOrbit(); location.hash = '#/s/' + v; }
  else if (k === 'open') { closeOrbit(); location.hash = '#/r/' + v; }
  else if (k === 'go') { closeOrbit(); location.hash = '#/' + v; }
  else if (k === 'guide') { const g = await api('/assistant/guide/' + v); st.msgs.push({ who: 'bot', ...g }); rerender(); }
  else if (k === 'faq') { const f = await api('/assistant/faq/' + v); st.msgs.push({ who: 'bot', blocks: [{ t: 'p', text: `**پرسش‌های رایج «${f.name}»**` }, { t: 'list', items: f.faq.map(x => `**${x[0]}** ${x[1]}`) }], source: 'FAQ خدمت' }); rerender(); }
  else if (k === 'ask') { await api('/drafts/s_ask', { method: 'PUT', body: { data: { topic: 'پرسش از دستیار', desc: st.lastQ } } }); closeOrbit(); location.hash = '#/s/s_ask'; }
}
