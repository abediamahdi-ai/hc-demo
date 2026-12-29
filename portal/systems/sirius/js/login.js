/* سیریوس (SIRIUS) · سامانه درخواست‌ها · صفحه ورود — ایجنت «خدمات کارکنان و عملیات» در Orbit Galaxy
   این سامانه یکی از سیاره‌های «منظومه کاری کارکنان» (HR Nexus) است. صحنه: سیاره آبی درخواست‌ها روی مدار میانیِ
   منظومه، با «مسیر طلایی» یک درخواست روی سطحش (ثبت ← مدیر ← HRBP ← انجام) که نور در آن حرکت می‌کند.
   اتصال واقعی: POST /api/v1/auth/login {username, password, remember}. */
import { api, esc, faD, gr } from './core.js';

const T = {
  submit: 'ورود به سامانه',
  submitting: 'در حال ورود…',
  showPw: 'نمایش رمز عبور',
  hidePw: 'پنهان‌کردن رمز عبور',
  errUserEmpty: 'نام کاربری سیستم را وارد کنید',
  errUserSpace: 'نام کاربری نباید فاصله داشته باشد',
  errPwEmpty: 'رمز عبور سیستم را وارد کنید',
  hintCaps: 'Caps Lock روشن است.',
  hintPersian: 'رمز عبور حروف فارسی دارد؛ زبان صفحه‌کلید را بررسی کنید.',
  hintUserPersian: 'نام کاربری حروف فارسی دارد؛ زبان صفحه‌کلید را بررسی کنید.',
  errCreds: 'نام کاربری یا رمز عبور درست نیست.',
  errNetwork: 'ارتباط با سرور برقرار نشد. اتصال شبکه را بررسی کنید و دوباره تلاش کنید.',
  errServer: 'سرویس ورود موقتاً در دسترس نیست. چند دقیقه دیگر دوباره تلاش کنید.',
  errRate: 'تعداد تلاش‌های ورود بیش از حد مجاز شد. چند دقیقه دیگر دوباره تلاش کنید.',
  retry: 'تلاش دوباره',
};

const DEMO_ACCOUNTS = [
  ['s.ahmadi', 'کارمند'], ['a.rezaei', 'مدیر مستقیم'], ['n.mousavi', 'HRBP'],
  ['f.ghasemi', 'جبران خدمات'], ['m.abedi', 'CHRO · ادمین فرآیند'], ['r.farahani', 'ادمین سامانه'],
];

/* ایستگاه‌های مسیر نمونه روی سطح سیاره (عرض، طول جغرافیایی به درجه) */
const ROUTE = [
  { lat: 40, lon: -50, fa: 'ثبت درخواست' },
  { lat: 22, lon: -8, fa: 'مدیر مستقیم' },
  { lat: -10, lon: 22, fa: 'HRBP' },
  { lat: -38, lon: 46, fa: 'انجام شد' },
];

const SYM = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<radialGradient id="lx-pl" cx=".38" cy=".36" r=".72"><stop offset="0" stop-color="#3a7fd6"/><stop offset=".26" stop-color="#1b4c96"/><stop offset=".54" stop-color="#0d2a58"/><stop offset="1" stop-color="#050d1d"/></radialGradient>
<clipPath id="lx-pl-clip"><circle cx="50" cy="50" r="50"/></clipPath>
<symbol id="lx-user" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></symbol>
<symbol id="lx-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></symbol>
<symbol id="lx-eye" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></symbol>
<symbol id="lx-eye-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></symbol>
<symbol id="lx-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></symbol>
<symbol id="lx-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></symbol>
<symbol id="lx-alert" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></symbol>
<symbol id="lx-info" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></symbol>
<symbol id="lx-check-circle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="lx-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></symbol>
<symbol id="lx-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol>
<symbol id="lx-key" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/></symbol>
<symbol id="lx-galaxy" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-24 12 12)"/><circle cx="20.6" cy="8.4" r="1.4" fill="currentColor" stroke="none"/></symbol>
</defs></svg>`;
const icon = (id, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} aria-hidden="true"><use href="#${id}"/></svg>`;

/* همان کره‌ای که در منظومه برای «درخواست‌ها» کشیده شده */
const MARK = `<svg class="lx-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g clip-path="url(#lx-pl-clip)">
<circle cx="50" cy="50" r="50" fill="url(#lx-pl)"/>
<g fill="none" stroke="#64caff" stroke-width="1.1" opacity=".35"><path d="M-4 30C20 20 30 44 52 38S84 18 104 26"/><path d="M-4 50C22 40 34 64 56 58S86 40 104 48"/><path d="M-4 70C22 62 36 84 58 78S88 62 104 70"/></g>
<path d="M18 31L36 47L58 58L76 72" fill="none" stroke="#E3C98B" stroke-width="1.4" opacity=".75"/>
<g fill="#E3C98B"><circle cx="18" cy="31" r="3"/><circle cx="36" cy="47" r="2.6"/><circle cx="58" cy="58" r="3"/><circle cx="76" cy="72" r="2.6" opacity=".6"/></g></g></svg>`;

function ensureCss() {
  const href = new URL('../css/login.css', import.meta.url).href;
  if (document.getElementById('lx-css')) return Promise.resolve();
  return new Promise(res => {
    const l = document.createElement('link'); l.id = 'lx-css'; l.rel = 'stylesheet'; l.href = href;
    l.onload = l.onerror = () => res(); document.head.appendChild(l); setTimeout(res, 1500);
  });
}

function todayParts(now = new Date()) {
  try {
    const p = {}; new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-arabext', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Tehran' })
      .formatToParts(now).forEach(x => { p[x.type] = x.value; });
    const n = s => faD(String(s || '')).replace(/[^۰-۹]/g, '');
    return { sh: `${p.weekday} ${n(p.day)} ${p.month} ${n(p.year)}`, year: n(p.year), gr: gr(now) };
  } catch (_) { return { sh: '', year: '', gr: gr(now) }; }
}

/* ================= صحنه: سیاره درخواست‌ها روی مدار منظومه ================= */
function startScene(canvas, slot) {
  const ctx = canvas.getContext && canvas.getContext('2d'); if (!ctx) return () => { };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = Math.PI / 180, STILL = 5200, start = performance.now();
  const GOLD = '227,201,139', GOLD_L = '244,226,180', ICE = '100,202,255';
  let W = 0, H = 0, cx = 0, cy = 0, R = 120, sx = 0, sy = 0, compact = false, raf = 0, alive = true;
  let stars = [], siblings = [];
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const rand = (a, b) => a + Math.random() * (b - a);

  function build() {
    stars = []; const n = Math.min(800, Math.round(W * H / 2600));
    for (let i = 0; i < n; i++) {
      const c = Math.random();
      stars.push({ x: Math.random() * W, y: Math.random() * H, z: rand(.15, 1), s: Math.random() < .05 ? rand(1.1, 1.6) : rand(.35, .9), a: rand(.2, .8), ph: rand(0, 6.28), sp: rand(.0004, .0015), c: c < .08 ? GOLD_L : (c < .4 ? '190,210,255' : '236,240,250') });
    }
    if (!siblings.length) siblings = [
      { k: .55, a0: 2.2, sp: .00005, r: 3.2, c: GOLD_L },
      { k: .55, a0: 4.6, sp: .00005, r: 2.4, c: '200,210,225' },
      { k: 1.42, a0: 3.4, sp: .00003, r: 3.6, c: '120,160,220' },
      { k: 1.42, a0: 5.6, sp: .00003, r: 2.6, c: GOLD_L },
      { k: 1.42, a0: 1.1, sp: .00003, r: 2.2, c: '200,210,225' },
    ];
  }
  function anchor() {
    const r = slot.getBoundingClientRect(); compact = innerWidth < 1024;
    if (compact) { R = Math.min(r.width * .26, r.height * .36); cx = r.left + r.width * .56; cy = r.top + r.height * .52; sx = cx - R * 2.6; sy = cy - R * .95; }
    else { R = Math.min(r.width * .27, r.height * .27, 230); cx = r.left + r.width * .58; cy = r.top + r.height * .36; sx = Math.max(r.left + 70, cx - R * 2.3); sy = Math.max(r.top + 20, cy - R * 1.05); }
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build(); anchor(); if (reduce) frame(start + STILL);
  }

  const sprites = {};
  function glow(col) { if (sprites[col]) return sprites[col]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr2 = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr2.addColorStop(0, `rgba(${col},1)`); gr2.addColorStop(.35, `rgba(${col},.35)`); gr2.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr2; g.fillRect(0, 0, 64, 64); return (sprites[col] = c); }

  function drawStars(t) {
    const px = mouse.x * 12, py = mouse.y * 8;
    for (const s of stars) {
      const tw = reduce ? 1 : (.72 + .28 * Math.sin(t * s.sp + s.ph)), x = s.x + px * s.z, y = s.y + py * s.z;
      ctx.fillStyle = `rgba(${s.c},${s.a * tw})`;
      if (s.s > 1) { ctx.beginPath(); ctx.arc(x, y, s.s, 0, 6.283); ctx.fill(); } else ctx.fillRect(x, y, s.s * 1.4, s.s * 1.4);
    }
  }

  /* منظومه در دوردست: هسته طلایی، مدار میانی که سیاره ما روی آن است، و مدارهای دیگر با سیاره‌های همسایه */
  const ORB_K = .48; // ry/rx
  function orbitRx() { const dx = cx - sx, dy = (cy - sy) / ORB_K; return Math.sqrt(dx * dx + dy * dy); }
  function drawGalaxy(t, intro) {
    const rx = orbitRx(), a = intro;
    // هسته منظومه
    ctx.globalAlpha = .9 * a; ctx.drawImage(glow(GOLD_L), sx - 26, sy - 26, 52, 52); ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(255,246,221,${a})`; ctx.beginPath(); ctx.arc(sx, sy, compact ? 3.5 : 4.5, 0, 6.283); ctx.fill();
    ctx.strokeStyle = `rgba(${GOLD},${.35 * a})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sx, sy, compact ? 8 : 10, 0, 6.283); ctx.stroke();
    // مدارها
    [[.55, .10, null], [1, .30, [3, 6]], [1.42, .08, null]].forEach(([k, al, dash]) => {
      ctx.save(); ctx.beginPath(); ctx.ellipse(sx, sy, rx * k, rx * k * ORB_K, 0, 0, 6.283 * intro);
      ctx.strokeStyle = k === 1 ? `rgba(201,209,220,${al * a})` : `rgba(201,209,220,${al * a})`; ctx.lineWidth = k === 1 ? 1.1 : .9; if (dash) ctx.setLineDash(dash); ctx.stroke(); ctx.restore();
    });
    // سیاره‌های همسایه
    for (const p of siblings) {
      const ang = p.a0 + (reduce ? 0 : t * p.sp), x = sx + Math.cos(ang) * rx * p.k, y = sy + Math.sin(ang) * rx * p.k * ORB_K;
      ctx.globalAlpha = .55 * a; ctx.drawImage(glow(p.c), x - p.r * 4, y - p.r * 4, p.r * 8, p.r * 8); ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(${p.c},${.85 * a})`; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
    }
    if (!compact) {
      ctx.save(); ctx.globalAlpha = .85 * a; ctx.font = '600 13px Vazirmatn, Tahoma, sans-serif'; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillStyle = `rgba(${GOLD},.9)`; ctx.fillText('اربیت', sx, sy + 16); ctx.restore();
    }
  }

  /* سیاره: کره سه‌بعدی با محور مایل، نوارهای جوّی و مسیر طلایی درخواست */
  const TILT = -.30;
  function proj(lat, lon, rot) {
    const la = lat * D, lo = lon * D + rot;
    const x0 = R * Math.cos(la) * Math.sin(lo), y0 = -R * Math.sin(la), z = Math.cos(la) * Math.cos(lo);
    const c = Math.cos(TILT), s = Math.sin(TILT);
    return { x: cx + x0 * c - y0 * s, y: cy + x0 * s + y0 * c, z };
  }
  function slerp(a, b, u) { // great-circle interpolation between two (lat,lon)
    const v = p => [Math.cos(p.lat * D) * Math.cos(p.lon * D), Math.cos(p.lat * D) * Math.sin(p.lon * D), Math.sin(p.lat * D)];
    const A = v(a), B = v(b); const dot = Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])), om = Math.acos(dot) || 1e-6;
    const k1 = Math.sin((1 - u) * om) / Math.sin(om), k2 = Math.sin(u * om) / Math.sin(om), P = [A[0] * k1 + B[0] * k2, A[1] * k1 + B[1] * k2, A[2] * k1 + B[2] * k2];
    return { lat: Math.asin(P[2]) / D, lon: Math.atan2(P[1], P[0]) / D };
  }
  const PATH = []; const SEG = 24;
  for (let i = 0; i < ROUTE.length - 1; i++) for (let j = 0; j < SEG; j++) PATH.push(slerp(ROUTE[i], ROUTE[i + 1], j / SEG));
  PATH.push(ROUTE[ROUTE.length - 1]);

  function drawPlanet(t, intro) {
    const rot = reduce ? 0 : .22 * Math.sin(t * .00008);
    // جوّ
    const at = ctx.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.32);
    at.addColorStop(0, `rgba(${ICE},${.30 * intro})`); at.addColorStop(.35, `rgba(57,149,252,${.14 * intro})`); at.addColorStop(1, 'rgba(57,149,252,0)');
    ctx.fillStyle = at; ctx.beginPath(); ctx.arc(cx, cy, R * 1.32, 0, 6.283); ctx.fill();
    // کره
    ctx.save(); ctx.globalAlpha = intro;
    const g = ctx.createRadialGradient(cx - R * .26, cy - R * .30, 0, cx, cy, R * 1.05);
    g.addColorStop(0, '#3a7fd6'); g.addColorStop(.26, '#1b4c96'); g.addColorStop(.54, '#0d2a58'); g.addColorStop(1, '#050d1d');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.fill();
    ctx.clip();
    // نوارهای جوّی موج‌دار
    const ph = reduce ? 0 : t * .00025;
    ctx.lineWidth = Math.max(.8, R / 160);
    for (let lat = -60; lat <= 60; lat += 12) {
      ctx.beginPath(); let first = true;
      for (let lv = -90; lv <= 90; lv += 4) {
        const la = lat + 4.5 * Math.sin(lv * D * 3 + ph + lat * .11);
        const p = proj(la, lv - rot / D, rot);
        if (first) { ctx.moveTo(p.x, p.y); first = false; } else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = `rgba(${ICE},${.16 + .06 * Math.cos(lat * D)})`; ctx.stroke();
    }
    // سایه شب
    const sh = ctx.createLinearGradient(cx - R * .7, cy - R * .8, cx + R * .9, cy + R * .9);
    sh.addColorStop(0, 'rgba(2,5,12,0)'); sh.addColorStop(.55, 'rgba(2,5,12,.15)'); sh.addColorStop(1, 'rgba(2,5,12,.62)');
    ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    // لبه روشن
    ctx.save(); ctx.globalAlpha = intro; ctx.strokeStyle = `rgba(${ICE},.45)`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R - .5, Math.PI * .95, Math.PI * 1.6); ctx.stroke(); ctx.restore();
    return rot;
  }

  function drawRoute(t, intro, rot) {
    const pts = PATH.map(p => proj(p.lat, p.lon, rot));
    const N = pts.length - 1, CYCLE = 6200, HOLD = 1400;
    const tt = reduce ? CYCLE * .78 : t % (CYCLE + HOLD), u = Math.min(1, tt / CYCLE), head = u * N;
    // مسیر کامل (کم‌رنگ) و بخش طی‌شده (پررنگ)
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < N; i++) {
      const a = pts[i], b = pts[i + 1], vis = Math.min(a.z, b.z); if (vis <= 0) continue;
      const done = i < head;
      ctx.strokeStyle = `rgba(${GOLD},${(done ? .9 : .32) * intro * Math.min(1, vis * 2.2)})`;
      ctx.lineWidth = done ? Math.max(1.6, R / 110) : 1.1; ctx.setLineDash(done ? [] : [3, 5]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();
    // ایستگاه‌ها
    ROUTE.forEach((s, i) => {
      const p = proj(s.lat, s.lon, rot); if (p.z <= 0) return;
      const reached = i * SEG <= head + .01, current = reached && (i === ROUTE.length - 1 || (i + 1) * SEG > head);
      const r = Math.max(3, R / 48) * (current ? 1.25 : 1), al = intro * Math.min(1, p.z * 2);
      if (reached) { ctx.globalAlpha = .8 * al; ctx.drawImage(glow(GOLD_L), p.x - r * 5, p.y - r * 5, r * 10, r * 10); ctx.globalAlpha = 1; }
      ctx.fillStyle = reached ? `rgba(255,246,221,${al})` : `rgba(7,17,31,${al})`; ctx.strokeStyle = `rgba(${GOLD},${al})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill(); ctx.stroke();
      if (current && !reduce) { const k = (t % 1600) / 1600; ctx.strokeStyle = `rgba(${GOLD},${(1 - k) * .7 * al})`; ctx.beginPath(); ctx.arc(p.x, p.y, r + 2 + k * r * 3, 0, 6.283); ctx.stroke(); }
      if (!compact) label(p, s.fa, reached, current, al, i);
    });
    // نور درخواست در حرکت
    if (u < 1) {
      const i = Math.floor(head), f = head - i, a = pts[i], b = pts[Math.min(N, i + 1)];
      const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, z = a.z + (b.z - a.z) * f;
      if (z > 0) { ctx.globalAlpha = intro * Math.min(1, z * 2); ctx.drawImage(glow('255,247,226'), x - 11, y - 11, 22, 22); ctx.globalAlpha = 1; }
    }
  }

  function label(p, text, reached, current, al, i) {
    ctx.save(); ctx.font = `${current ? 600 : 400} 12px Vazirmatn, Tahoma, sans-serif`; ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
    let vx = p.x - cx, vy = p.y - cy; const vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl;
    if (vl < R * .35) { vx = i % 2 ? .7 : -.7; vy = i % 2 ? .7 : -.7; }
    const w = ctx.measureText(text).width + 18, h = 24, lx = p.x + vx * 26, ly = p.y + vy * 26;
    const bx = vx < -.25 ? lx - w : vx > .25 ? lx : lx - w / 2, by = ly - h / 2;
    ctx.globalAlpha = al;
    ctx.strokeStyle = `rgba(${GOLD},.45)`; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = current ? 'rgba(23,40,70,.92)' : 'rgba(7,17,31,.82)'; ctx.strokeStyle = current ? `rgba(${GOLD},.75)` : `rgba(${ICE},.22)`;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, w, h, 12); else ctx.rect(bx, by, w, h); ctx.fill(); ctx.stroke();
    ctx.fillStyle = current ? 'rgba(244,226,180,1)' : reached ? 'rgba(244,245,247,.92)' : 'rgba(168,179,194,.8)'; ctx.textAlign = 'center'; ctx.fillText(text, bx + w / 2, ly + 1);
    ctx.restore();
  }

  function frame(now) {
    const t = Math.max(0, now - start), intro = reduce ? 1 : Math.min(1, t / 1400), ease = 1 - Math.pow(1 - intro, 3);
    mouse.x += (mouse.tx - mouse.x) * .04; mouse.y += (mouse.ty - mouse.y) * .04;
    ctx.clearRect(0, 0, W, H); drawStars(t); drawGalaxy(t, ease);
    const rot = drawPlanet(t, ease); drawRoute(t, ease, rot);
  }
  const loop = now => { if (!alive || !canvas.isConnected) return stop(); frame(now); raf = requestAnimationFrame(loop); };
  const run = () => { if (!raf && !reduce && alive) raf = requestAnimationFrame(loop); };
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  const onMove = e => { mouse.tx = e.clientX / W - .5; mouse.ty = e.clientY / H - .5; };
  const onScroll = () => { anchor(); if (reduce) frame(start + STILL); };
  const onVis = () => { if (document.hidden) stop(); else run(); };
  addEventListener('resize', resize); addEventListener('scroll', onScroll, { passive: true });
  if (!reduce && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  resize(); document.fonts?.ready.then(() => { anchor(); if (reduce) frame(start + STILL); }); run();
  return function dispose() { alive = false; stop(); removeEventListener('resize', resize); removeEventListener('scroll', onScroll); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis); };
}

let disposeScene = null;
export function leaveLogin() { if (disposeScene) { disposeScene(); disposeScene = null; } }

export async function renderLogin(root, cfg, onSuccess) {
  await ensureCss();
  leaveLogin();
  const d = todayParts(), ldap = cfg.mode !== 'local', org = cfg.org || '';
  const it = cfg.itSupport || null, portal = cfg.portalUrl || null;
  root.innerHTML = `${SYM}<div class="lx">
  <div class="lx-sky" aria-hidden="true"><canvas id="lxScene"></canvas></div>
  <div class="lx-page">
    <header class="lx-top">
      <div class="lx-brand lx-rise" style="--i:0">${MARK}<span class="lx-brand-text"><span class="lx-brand-name">سیریوس</span>
        <span class="lx-crumb"><span class="gx">ORBIT GALAXY</span>${icon('lx-chev')}<span>سامانه درخواست‌ها و خدمات کارکنان${org ? ' · ' + esc(org) : ''}</span></span></span></div>
      <div class="lx-top-end lx-rise" style="--i:1">
        <p class="lx-today"><span>${esc(d.sh)}</span><span class="g">${esc(d.gr)}</span></p>
        ${portal ? `<a class="lx-portal" href="${esc(portal)}" aria-label="بازگشت به منظومه کاری">${icon('lx-galaxy')}<span>منظومه کاری</span></a>` : ''}
      </div>
    </header>
    <main class="lx-main">
      <div class="lx-panel lx-rise" style="--i:2">
        <section id="lxLogin" aria-labelledby="lxTitle">
          <div class="lx-head">
            <h1 id="lxTitle" class="lx-rise" style="--i:4" tabindex="-1">درخواست‌هایتان را <em>ثبت و پیگیری</em> کنید</h1>
          </div>
          <form id="lxForm" class="lx-stack" novalidate>
            <div class="lx-field lx-rise" style="--i:6">
              <div class="lx-label-row"><label for="lxUser">نام کاربری سیستم</label></div>
              <div class="lx-control"><input class="lx-input" id="lxUser" name="username" type="text" dir="ltr" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="${ldap ? 's.ahmadi' : 'firstname.lastname'}" required aria-describedby="lxUser-msg">${icon('lx-user', 'lx-ficon')}</div>
              <p class="lx-msg" id="lxUser-msg"></p>
            </div>
            <div class="lx-field lx-rise" style="--i:7">
              <div class="lx-label-row"><label for="lxPw">رمز عبور سیستم</label></div>
              <div class="lx-control lx-has-toggle"><input class="lx-input" id="lxPw" name="password" type="password" dir="ltr" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" required aria-describedby="lxPw-msg">${icon('lx-lock', 'lx-ficon')}<button type="button" class="lx-toggle" id="lxPwT" aria-controls="lxPw">${icon('lx-eye')}</button></div>
              <p class="lx-msg" id="lxPw-msg"></p>
            </div>
            <div class="lx-row lx-rise" style="--i:8">
              <label class="lx-check" for="lxRem"><input type="checkbox" id="lxRem" name="remember"><span class="lx-box" aria-hidden="true">${icon('lx-check')}</span><span>مرا به خاطر بسپار</span></label>
              <button type="button" class="lx-link" id="lxForgot">رمز عبور را فراموش کرده‌اید؟</button>
            </div>
            <div class="lx-alert-slot" id="lxAlertSlot"><div><div id="lxAlert" role="alert"></div></div></div>
            <button type="submit" class="lx-btn lx-primary lx-rise" style="--i:9" id="lxSubmit"><span class="lx-spin" aria-hidden="true"></span><span class="lx-lbl">${T.submit}</span>${icon('lx-arrow', 'lx-arrow')}</button>
          </form>
          ${cfg.demo ? `<div class="lx-demo lx-rise" style="--i:10"><div class="lx-demo-h"><span><b>نسخه ارزیابی</b> · یک نقش را انتخاب کنید</span>${cfg.demoPassword ? `<span>رمز همه: <code>${esc(cfg.demoPassword)}</code></span>` : ''}</div>
            <div class="lx-accts">${DEMO_ACCOUNTS.map(([u, r]) => `<button type="button" class="lx-acct" data-u="${u}"><b>${esc(r)}</b><span>${u}</span></button>`).join('')}</div></div>` : ''}
        </section>

        <section id="lxForgotV" aria-labelledby="lxFTitle" hidden>
          <div class="lx-badge">${icon('lx-key')}</div>
          <div class="lx-head"><h1 id="lxFTitle" tabindex="-1">فراموشی <em>رمز عبور</em></h1>
            <p>${ldap ? 'رمز این سامانه همان رمز عبور سیستم شماست و از این صفحه تغییر نمی‌کند.' : 'رمز این سامانه را ادمین سامانه بازنشانی می‌کند.'}</p></div>
          <ul class="lx-list">
            <li><span>برای بازنشانی رمز با <strong>${esc(it?.label || (ldap ? 'واحد فناوری اطلاعات' : 'ادمین سامانه'))}</strong> تماس بگیرید${it?.contact ? ` (${esc(it.contact)})` : ''}.</span></li>
            <li><span>پس از تغییر رمز، با رمز جدید وارد شوید؛ رمز همه سیاره‌های منظومه یکی است.</span></li>
            <li><span>اگر رمز را می‌دانید ولی ورود انجام نمی‌شود، زبان صفحه‌کلید و Caps Lock را بررسی کنید.</span></li>
          </ul>
          <div class="lx-stack" style="margin-top:24px"><button type="button" class="lx-btn lx-ghost" id="lxBack">بازگشت به صفحه ورود</button></div>
        </section>

        <section id="lxOk" aria-labelledby="lxOkTitle" hidden>
          <div class="lx-badge burst">${icon('lx-check-circle')}</div>
          <div class="lx-head"><h1 id="lxOkTitle" tabindex="-1">ورود <em>انجام شد</em></h1><p>در حال آماده‌سازی کارتابل و درخواست‌های شما…</p></div>
        </section>
      </div>

      <div class="lx-slot" id="lxSlot">
        <div class="lx-caption lx-rise" style="--i:6">
          <h2>هیچ درخواستی <b>در مسیر گم</b> نمی‌شود</h2>
          <p>«درخواستت ثبت شد؛ تا رسیدن به نتیجه همراهتم.» مرخصی، گواهی، وام، ارتقا و دیگر خدمات سرمایه انسانی را اینجا ثبت کنید؛ پیش از ثبت مسیرش را می‌بینید و بعد از ثبت، مرحله‌به‌مرحله پیگیری می‌کنید.</p>
          <div class="lx-legend" aria-hidden="true"><span><i class="l-stop"></i>ایستگاه مسیر</span><span><i class="l-route"></i>مسیر درخواست</span><span><i class="l-orbit"></i>مدار منظومه</span></div>
        </div>
      </div>
    </main>
    <footer class="lx-foot">
      <nav aria-label="پیوندهای حقوقی"><button type="button" class="lx-link quiet" data-legal="privacy">حریم خصوصی</button><button type="button" class="lx-link quiet" data-legal="terms">شرایط استفاده</button></nav>
      <div class="lx-foot-end"><span class="lx-copy">© ${esc(d.year)} <span>Orbit Galaxy</span></span></div>
    </footer>
  </div>
  <dialog class="lx-dlg" id="lxDlg" aria-labelledby="lxDlgT"><div class="lx-dlg-in"><div class="lx-dlg-head"><h2 id="lxDlgT"></h2><button type="button" class="lx-icon-btn" id="lxDlgX" aria-label="بستن">${icon('lx-x')}</button></div><div class="lx-dlg-body"><ul class="lx-list" id="lxDlgB"></ul></div></div></dialog>
  <div class="vh" aria-live="polite" id="lxLive"></div>
</div>`;

  const $ = id => root.querySelector('#' + id);
  disposeScene = startScene($('lxScene'), $('lxSlot'));

  const user = $('lxUser'), pw = $('lxPw'), btn = $('lxSubmit'), form = $('lxForm');
  const state = { busy: false, errors: {}, hints: {}, pwVisible: false };
  const announce = m => { const a = $('lxLive'); a.textContent = ''; setTimeout(() => { a.textContent = m; }, 50); };

  function renderMsg(id) {
    const input = $(id), msg = $(id + '-msg'), err = state.errors[id], hint = state.hints[id];
    if (err) { input.setAttribute('aria-invalid', 'true'); msg.className = 'lx-msg err'; msg.innerHTML = icon('lx-alert') + `<span>${esc(err)}</span>`; }
    else { input.removeAttribute('aria-invalid'); msg.className = 'lx-msg'; msg.innerHTML = hint ? icon('lx-info') + `<span>${esc(hint)}</span>` : ''; }
  }
  const setErr = (id, m) => { if (m) state.errors[id] = m; else delete state.errors[id]; renderMsg(id); };
  const setHint = (id, m) => { if (m) state.hints[id] = m; else delete state.hints[id]; renderMsg(id); };
  function setAlert(a) {
    const host = $('lxAlert'), wrap = $('lxAlertSlot');
    if (!a) { wrap.classList.remove('open'); host.innerHTML = ''; return; }
    host.innerHTML = `<div class="lx-alert ${a.tone}">${icon(a.tone === 'error' ? 'lx-alert' : 'lx-info')}<div style="flex:1;min-width:0"><p>${esc(a.text)}</p></div></div>`;
    if (a.retry) { const b = document.createElement('button'); b.type = 'button'; b.className = 'lx-link'; b.style.cssText = 'min-height:30px;color:inherit;text-decoration:underline;text-underline-offset:4px;font-weight:600'; b.textContent = T.retry; b.onclick = a.retry; host.querySelector('p').parentNode.appendChild(b); }
    wrap.classList.add('open');
  }
  function setBusy(on) {
    state.busy = on; btn.classList.toggle('busy', on); btn.setAttribute('aria-disabled', on ? 'true' : 'false');
    btn.querySelector('.lx-lbl').textContent = on ? T.submitting : T.submit; on ? btn.setAttribute('aria-busy', 'true') : btn.removeAttribute('aria-busy');
  }
  function show(view) { ['lxLogin', 'lxForgotV', 'lxOk'].forEach(k => { $(k).hidden = k !== view; }); $(view).querySelector('h1')?.focus({ preventScroll: true }); }

  /* password visibility */
  const pwT = $('lxPwT');
  function renderPwT() { const l = state.pwVisible ? T.hidePw : T.showPw; pwT.setAttribute('aria-label', l); pwT.title = l; pwT.setAttribute('aria-pressed', String(state.pwVisible)); pwT.querySelector('use').setAttribute('href', state.pwVisible ? '#lx-eye-off' : '#lx-eye'); }
  pwT.addEventListener('pointerdown', e => { if (document.activeElement === pw) e.preventDefault(); });
  pwT.addEventListener('click', () => { const had = document.activeElement === pw, s = pw.selectionStart, e = pw.selectionEnd; state.pwVisible = !state.pwVisible; pw.type = state.pwVisible ? 'text' : 'password'; renderPwT(); if (had) { pw.focus(); try { pw.setSelectionRange(s, e); } catch (_) { } } });
  renderPwT();

  /* validation & hints */
  const PERSIAN = /[؀-ۿ]/;
  const normUser = v => v.trim().replace(/^.*\\/, '').replace(/@.*$/, '');
  function validateUser() { const v = normUser(user.value); if (!v) return setErr('lxUser', T.errUserEmpty), false; if (/\s/.test(v)) return setErr('lxUser', T.errUserSpace), false; setErr('lxUser', null); return true; }
  function validatePw() { if (!pw.value) return setErr('lxPw', T.errPwEmpty), false; setErr('lxPw', null); return true; }
  let userDirty = false;
  user.addEventListener('input', () => { userDirty = true; setHint('lxUser', PERSIAN.test(user.value) ? T.hintUserPersian : null); if (state.errors.lxUser) validateUser(); setAlert(null); root.querySelectorAll('.lx-acct.on').forEach(x => x.classList.remove('on')); });
  user.addEventListener('blur', () => { if (userDirty) validateUser(); });
  pw.addEventListener('input', () => { setHint('lxPw', PERSIAN.test(pw.value) ? T.hintPersian : state.hints.lxPw === T.hintCaps ? T.hintCaps : null); if (state.errors.lxPw) validatePw(); setAlert(null); });
  const caps = e => { if (!e.getModifierState || PERSIAN.test(pw.value)) return; setHint('lxPw', e.getModifierState('CapsLock') ? T.hintCaps : null); };
  pw.addEventListener('keydown', caps); pw.addEventListener('keyup', caps);
  pw.addEventListener('blur', () => { if (state.hints.lxPw === T.hintCaps) setHint('lxPw', null); });

  /* demo account picker */
  root.querySelectorAll('.lx-acct').forEach(b => b.addEventListener('click', () => {
    root.querySelectorAll('.lx-acct').forEach(x => x.classList.toggle('on', x === b));
    user.value = b.dataset.u; setErr('lxUser', null); setHint('lxUser', null);
    if (cfg.demoPassword) { pw.value = cfg.demoPassword; setErr('lxPw', null); btn.focus(); } else pw.focus();
    setAlert(null);
  }));

  /* submit */
  async function submit() {
    if (state.busy) return;
    setAlert(null);
    const okU = validateUser(), okP = validatePw();
    if (!okU || !okP) { (okU ? pw : user).focus(); return; }
    setBusy(true);
    try {
      await api('/auth/login', { method: 'POST', quiet: true, body: { username: normUser(user.value), password: pw.value, remember: $('lxRem').checked } });
      pw.value = ''; show('lxOk'); announce('ورود انجام شد');
      await new Promise(r => setTimeout(r, 650));
      leaveLogin(); await onSuccess();
    } catch (e) {
      setBusy(false);
      if (e.status === 401 || e.status === 400) { setAlert({ tone: 'error', text: T.errCreds }); pw.focus(); }
      else if (e.status === 429) setAlert({ tone: 'error', text: e.body?.error || T.errRate });
      else if (e.status === 0) setAlert({ tone: 'error', text: T.errNetwork, retry: submit });
      else setAlert({ tone: 'error', text: T.errServer, retry: submit });
      announce($('lxAlert').textContent);
    }
  }
  form.addEventListener('submit', e => { e.preventDefault(); submit(); });
  btn.addEventListener('click', e => { if (btn.getAttribute('aria-disabled') === 'true') e.preventDefault(); });

  $('lxForgot').onclick = () => show('lxForgotV');
  $('lxBack').onclick = () => { show('lxLogin'); user.focus(); };

  /* legal dialog */
  const LEGAL = {
    privacy: ['حریم خصوصی', [
      'در این صفحه فقط نام کاربری و رمز عبور شما برای احراز هویت دریافت می‌شود' + (ldap ? ' و مستقیم با سرویس شبکه سازمان (Active Directory) بررسی می‌شود.' : '.'),
      'رمز عبور در مرورگر ذخیره نمی‌شود و در هیچ گزارشی ثبت نمی‌شود. نشست ورود با کوکی امن سرور مدیریت می‌شود.',
      'گزینه «مرا به خاطر بسپار» نشست را پس از بستن مرورگر هم نگه می‌دارد. روی رایانه‌های مشترک از آن استفاده نکنید.',
      'درخواست‌های محرمانه فقط برای افراد مجاز در مسیر رسیدگی قابل مشاهده است.',
    ]],
    terms: ['شرایط استفاده', [
      'دسترسی به سامانه شخصی است و نباید در اختیار دیگران قرار بگیرد.',
      'اطلاعات پرسنلی فقط برای انجام وظایف سازمانی مشاهده و استفاده شود.',
      'ورودها و اقدام‌ها در سامانه برای حفظ امنیت اطلاعات ثبت می‌شود.',
      'اگر فعالیت مشکوکی در حساب خود دیدید، فوراً به HRBP خود یا واحد فناوری اطلاعات اطلاع دهید.',
    ]],
  };
  const dlg = $('lxDlg');
  root.querySelectorAll('[data-legal]').forEach(b => b.addEventListener('click', () => {
    const [title, items] = LEGAL[b.dataset.legal]; $('lxDlgT').textContent = title;
    $('lxDlgB').innerHTML = items.map(x => `<li><span>${esc(x)}</span></li>`).join('');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }));
  $('lxDlgX').onclick = () => dlg.close ? dlg.close() : dlg.removeAttribute('open');
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  user.focus({ preventScroll: true });
}
