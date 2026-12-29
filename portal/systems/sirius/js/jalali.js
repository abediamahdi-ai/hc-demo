/* Jalali (Shamsi) calendar conversion — shared by server (require) and browser (window.Jalali).
   Algorithm: Borkowski / jalaali-js (MIT). */
(function (root) {
  'use strict';
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const div = (a, b) => ~~(a / b);
  const mod = (a, b) => a - ~~(a / b) * b;
  function jalCal(jy) {
    const bl = breaks.length, gy = jy + 621; let leapJ = -14, jp = breaks[0], jm, jump = 0, n, i;
    if (jy < jp || jy >= breaks[bl - 1]) throw new Error('Invalid Jalali year ' + jy);
    for (i = 1; i < bl; i += 1) { jm = breaks[i]; jump = jm - jp; if (jy < jm) break; leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4); jp = jm; }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    const march = 20 + leapJ - leapG;
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    let leap = mod(mod(n + 1, 33) - 1, 4); if (leap === -1) leap = 4;
    return { leap, gy, march };
  }
  function g2d(gy, gm, gd) { let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408; d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752; return d; }
  function d2g(jdn) { let j = 4 * jdn + 139361631; j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908; const i = div(mod(j, 1461), 4) * 5 + 308; const gd = div(mod(i, 153), 5) + 1; const gm = mod(div(i, 153), 12) + 1; const gy = div(j, 1461) - 100100 + div(8 - gm, 6); return { gy, gm, gd }; }
  function j2d(jy, jm, jd) { const r = jalCal(jy); return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1; }
  function d2j(jdn) {
    const gy = d2g(jdn).gy; let jy = gy - 621; const r = jalCal(jy); const jdn1f = g2d(gy, 3, r.march); let k = jdn - jdn1f, jm, jd;
    if (k >= 0) { if (k <= 185) { jm = 1 + div(k, 31); jd = mod(k, 31) + 1; return { jy, jm, jd }; } k -= 186; }
    else { jy -= 1; k += 179; if (r.leap === 1) k += 1; }
    jm = 7 + div(k, 30); jd = mod(k, 30) + 1; return { jy, jm, jd };
  }
  const toJalaali = (gy, gm, gd) => d2j(g2d(gy, gm, gd));
  const toGregorian = (jy, jm, jd) => d2g(j2d(jy, jm, jd));
  const isLeap = jy => jalCal(jy).leap === 0;
  const monthLength = (jy, jm) => jm <= 6 ? 31 : jm <= 11 ? 30 : isLeap(jy) ? 30 : 29;
  const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  const WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']; // Saturday first
  const pad = n => String(n).padStart(2, '0');
  /** Tehran local Y-M-D of an instant (fixed +03:30, Iran has no DST). */
  function tehranParts(t) { const d = new Date((t instanceof Date ? t.getTime() : +t) + 210 * 60000); return { gy: d.getUTCFullYear(), gm: d.getUTCMonth() + 1, gd: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), wd: d.getUTCDay() }; }
  function fromIsoDate(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); if (!m) return null; return toJalaali(+m[1], +m[2], +m[3]); }
  function toIsoDate(jy, jm, jd) { const g = toGregorian(jy, jm, jd); return `${g.gy}-${pad(g.gm)}-${pad(g.gd)}`; }
  function format(t, opt = {}) { const p = tehranParts(t); const j = toJalaali(p.gy, p.gm, p.gd); let s = opt.short ? `${j.jd} ${MONTHS[j.jm - 1]}` : `${j.jd} ${MONTHS[j.jm - 1]} ${j.jy}`; if (opt.time) s += ` · ${pad(p.h)}:${pad(p.mi)}`; return opt.latin ? s : s.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]); }
  function yearOf(t) { const p = tehranParts(t); return toJalaali(p.gy, p.gm, p.gd).jy; }
  const api = { toJalaali, toGregorian, isLeap, monthLength, MONTHS, WEEKDAYS, tehranParts, fromIsoDate, toIsoDate, format, yearOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Jalali = api;
})(typeof self !== 'undefined' ? self : this);
