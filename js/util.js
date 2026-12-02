/* Shared helpers: seeded randomness, math formatting, answer parsing. */
(function (global) {
  'use strict';

  // ---------- Random numbers (optionally seeded, so Hard Files are reproducible) ----------
  let seeded = false;
  let state = 0;
  function mulberry32() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const rand = () => (seeded ? mulberry32() : Math.random());

  function withSeed(seed, fn) {
    const prevSeeded = seeded, prevState = state;
    seeded = true; state = seed | 0;
    try { return fn(); } finally { seeded = prevSeeded; state = prevState; }
  }
  function hashString(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  const int = (a, b) => Math.floor(rand() * (b - a + 1)) + a;
  function nz(a, b) { let x; do { x = int(a, b); } while (x === 0); return x; }
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; }

  // ---------- Formatting ----------
  const MINUS = '−';
  const X = '<i>x</i>', Y = '<i>y</i>', X2 = '<i>x</i><sup>2</sup>', X3 = '<i>x</i><sup>3</sup>';

  function num(n) {
    if (n === null || n === undefined || Number.isNaN(n)) return '';
    const r = Math.round(n * 10000) / 10000;
    const s = Math.abs(r).toLocaleString('en-US', { maximumFractionDigits: 4 });
    return (r < 0 ? MINUS : '') + s;
  }
  const neg = num;

  // Reduced fraction as HTML (stacked). Returns null when the denominator is 0.
  function fr(n, d) {
    if (d === 0) return null;
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1; n /= g; d /= g;
    if (d === 1) return num(n);
    const sign = n < 0 ? MINUS : '';
    return `${sign}<span class="frac"><span>${Math.abs(n)}</span><span>${d}</span></span>`;
  }
  // Fraction of two HTML expressions.
  const frHtml = (top, bottom) => `<span class="frac"><span>${top}</span><span>${bottom}</span></span>`;

  // poly([[coef, 'x'], [coef, '']]) -> "3x − 5"
  function poly(terms) {
    let out = '';
    for (const [c, v] of terms) {
      if (c === 0) continue;
      const abs = Math.abs(c);
      const coef = v && abs === 1 ? '' : num(abs);
      if (out === '') out = (c < 0 ? MINUS : '') + coef + v;
      else out += (c < 0 ? ` ${MINUS} ` : ' + ') + coef + v;
    }
    return out || '0';
  }
  // " + 5" / " − 5" for appending a constant
  const signed = (c) => (c < 0 ? ` ${MINUS} ${num(-c)}` : ` + ${num(c)}`);
  const pt = (x, y) => `(${num(x)}, ${num(y)})`;
  const fx = (name = 'f', arg = X) => `<i>${name}</i>(${arg})`;
  const sys = (...eqs) => `<div class="system">${eqs.map((e) => `<div>${e}</div>`).join('')}</div>`;

  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  // Admin-entered text: escape, then allow x^2 superscripts, sqrt(...) and line breaks.
  function richText(s) {
    return escapeHtml(s)
      .replace(/\^\(([^)]+)\)/g, '<sup>$1</sup>')
      .replace(/\^(-?[\w.]+)/g, '<sup>$1</sup>')
      .replace(/sqrt\(([^)]+)\)/g, '√<span class="ov">$1</span>')
      .replace(/\bpi\b/g, 'π')
      .replace(/\n/g, '<br>');
  }

  // ---------- Grid-in (student-produced response) answers ----------
  // Accepts integers, decimals (".75"), fractions ("3/4") and negatives.
  function parseGrid(str) {
    if (str === null || str === undefined) return NaN;
    const s = String(str).trim().replace(/−/g, '-').replace(/[\s,]/g, '');
    if (s === '') return NaN;
    let m = s.match(/^(-?)(\d+)\/(\d+)$/);
    if (m) { const d = +m[3]; if (d === 0) return NaN; return (m[1] ? -1 : 1) * (+m[2] / d); }
    if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return parseFloat(s);
    return NaN;
  }
  function gridCorrect(input, value) {
    const v = parseGrid(input);
    if (Number.isNaN(v)) return false;
    if (Math.abs(value - Math.round(value)) < 1e-9) return Math.abs(v - value) < 1e-9;
    return Math.abs(v - value) < 0.001; // e.g. 2/3 accepts .6666, .6667, 0.667
  }

  const fmtTime = (sec) => {
    sec = Math.max(0, Math.floor(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };
  const fmtDate = (ts) => new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);

  // ---- Password hashing: salted, iterated SHA-256 (pure JS so it also works from file://) ----
  const sha256 = (() => {
    const K = [], H0 = [];
    const frac = (x) => ((x - Math.floor(x)) * 0x100000000) | 0;
    for (let n = 2, found = 0; found < 64; n++) {
      let prime = true;
      for (let f = 2; f * f <= n; f++) if (n % f === 0) { prime = false; break; }
      if (!prime) continue;
      if (found < 8) H0[found] = frac(Math.sqrt(n));
      K[found++] = frac(Math.cbrt(n));
    }
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    return (str) => {
      const msg = new TextEncoder().encode(str), len = msg.length;
      const total = ((len + 9 + 63) >> 6) << 6;
      const buf = new Uint8Array(total); buf.set(msg); buf[len] = 0x80;
      const dv = new DataView(buf.buffer);
      dv.setUint32(total - 4, (len * 8) >>> 0); dv.setUint32(total - 8, Math.floor((len * 8) / 0x100000000));
      const H = H0.slice(), W = new Int32Array(64);
      for (let off = 0; off < total; off += 64) {
        for (let i = 0; i < 16; i++) W[i] = dv.getInt32(off + i * 4);
        for (let i = 16; i < 64; i++) {
          const a = W[i - 15], b = W[i - 2];
          W[i] = (W[i - 16] + (rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3)) + W[i - 7] + (rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10))) | 0;
        }
        let [a, b, c, d, e, f, g, h] = H;
        for (let i = 0; i < 64; i++) {
          const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
          const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
          h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
        }
        [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
      }
      return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
    };
  })();
  const newSalt = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  function hashPassword(password, salt) {
    let h = sha256(`${salt}:${password}`);
    for (let i = 0; i < 2000; i++) h = sha256(h + salt);
    return h;
  }
  const makePassword = (password) => { const salt = newSalt(); return { salt, hash: hashPassword(password, salt) }; };
  const checkPassword = (password, rec) => !!rec && !!rec.hash && hashPassword(password, rec.salt) === rec.hash;

  global.U = {
    rand, withSeed, hashString, int, nz, pick, shuffle, gcd,
    MINUS, X, Y, X2, X3, num, neg, fr, frHtml, poly, signed, pt, fx, sys,
    escapeHtml, richText, parseGrid, gridCorrect, fmtTime, fmtDate, uid,
    sha256, makePassword, checkPassword,
  };
})(typeof window !== 'undefined' ? window : globalThis);
