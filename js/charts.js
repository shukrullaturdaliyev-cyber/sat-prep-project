/* Small SVG chart helpers for the Admin Panel. Colors come from CSS variables, so every chart follows the light/dark theme.
   Every mark carries data-tip, shown by one shared hover tooltip. */
(function () {
  'use strict';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let W = 640;
  // Gridline count that gives round tick values (e.g. 0, 500, 1000… rather than 625).
  const tickCount = (max) => [4, 5, 3, 2].find((t) => { const st = max / t; return Math.abs(st - Math.round(st)) < 1e-9 || [0.5, 0.25, 0.2].some((f) => Math.abs(st / f - Math.round(st / f)) < 1e-9 && st < 1); }) || 4;
  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }
  const fmtN = (v) => (Math.abs(v) >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(Math.round(v * 10) / 10));
  // Rounded top corners only (data end), flat on the baseline.
  function barPath(x, y, w, h, r = 4) {
    if (h <= 0) return '';
    r = Math.min(r, w / 2, h);
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  }
  function yAxis(max, H, T, B, L, fmt, ticks = tickCount(max)) {
    let out = '';
    for (let i = 0; i <= ticks; i++) {
      const v = (max / ticks) * i, y = H - B - ((H - T - B) * i) / ticks;
      out += `<line class="grid" x1="${L}" x2="${W - 8}" y1="${y}" y2="${y}"/><text class="axis" x="${L - 8}" y="${y + 4}" text-anchor="end">${fmt(v)}</text>`;
    }
    return out;
  }
  // Enough room for each x label (~46px), so labels never collide.
  const xLabelEvery = (n) => { const fit = Math.max(2, Math.floor((W - 60) / 46)); for (const k of [1, 2, 3, 5, 7, 10, 14, 15, 30]) if (Math.ceil(n / k) <= fit) return k; return Math.ceil(n / fit); };

  /** Vertical bars. data: [{ label, value, tip?, hi? }] */
  function bars(data, o = {}) {
    W = o.w || 640;
    const H = o.h || 220, T = 12, B = 26, L = 40, n = data.length;
    if (!n) return '';
    const max = o.max || niceMax(Math.max(1, ...data.map((d) => d.value)));
    const slot = (W - 8 - L) / n, bw = Math.max(2, Math.min(o.barMax || 34, slot - 2));
    const fmt = o.fmt || fmtN, every = Math.max(o.every || 1, xLabelEvery(n));
    const marks = data.map((d, i) => {
      const x = L + i * slot + (slot - bw) / 2, h = ((H - T - B) * d.value) / max, y = H - B - h;
      const tip = d.tip || `${d.label}: ${fmt(d.value)}`;
      return `<g class="hit" data-tip="${esc(tip)}"><rect class="hitbox" x="${L + i * slot}" y="${T}" width="${slot}" height="${H - T - B}"/>
        <path class="bar ${d.hi ? 'hi' : ''} ${o.cls || ''}" d="${barPath(x, y, bw, Math.max(d.value ? 1.5 : 0, h))}"/></g>
        ${i % every === 0 ? `<text class="axis" x="${L + i * slot + slot / 2}" y="${H - 8}" text-anchor="middle">${esc(d.short ?? d.label)}</text>` : ''}`;
    }).join('');
    return `<svg class="viz" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Bar chart')}">${yAxis(max, H, T, B, L, fmt)}${marks}<line class="base" x1="${L}" x2="${W - 8}" y1="${H - B}" y2="${H - B}"/></svg>`;
  }

  /** Line chart, one axis. series: [{ name, cls: 'c1'|'c2', values: [number|null] }], labels: [string] */
  function line(series, labels, o = {}) {
    W = o.w || 640;
    const H = o.h || 220, T = 14, B = 26, L = 44, n = labels.length;
    if (!n) return '';
    const all = series.flatMap((s) => s.values).filter((v) => v !== null && v !== undefined);
    const lo = o.min ?? 0, max = o.max ?? niceMax(Math.max(1, ...all));
    const fmt = o.fmt || fmtN;
    const x = (i) => (n === 1 ? (L + W - 8) / 2 : L + ((W - 8 - L - 10) * i) / (n - 1) + 5);
    const y = (v) => H - B - ((H - T - B) * (v - lo)) / (max - lo);
    let marks = '';
    series.forEach((s, si) => {
      const pts = s.values.map((v, i) => (v === null || v === undefined ? null : [x(i), y(v)]));
      let d = '', started = false;
      pts.forEach((p) => { if (!p) { started = o.connect ? started : false; return; } d += `${started ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`; started = true; });
      if (series.length === 1 && o.area !== false) {
        const f = pts.filter(Boolean);
        if (f.length > 1) marks += `<path class="area ${s.cls}" d="M${f[0][0]},${H - B}${f.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('')}L${f[f.length - 1][0]},${H - B}Z"/>`;
      }
      marks += `<path class="ln ${s.cls}" d="${d}"/>`;
      const sparse = pts.filter(Boolean).length <= 40;
      if (sparse || o.dots) marks += pts.map((p) => (p ? `<circle class="dot ${s.cls}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4"/>` : '')).join('');
      if (o.endLabels && series.length > 1) { const lastI = s.values.map((v, i) => (v === null ? -1 : i)).filter((i) => i >= 0).pop(); if (lastI !== undefined) marks += `<text class="endlab" x="${x(lastI) + 8}" y="${y(s.values[lastI]) + 4}">${esc(s.name)}</text>`; }
    });
    const step = n > 1 ? (W - 8 - L - 10) / (n - 1) : W;
    const cols = labels.map((lab, i) => {
      const tip = `${lab}${series.map((s) => `\n${series.length > 1 ? s.name + ': ' : ''}${s.values[i] === null || s.values[i] === undefined ? '—' : fmt(s.values[i])}`).join('')}`;
      return `<g class="hit col" data-tip="${esc(tip)}"><rect class="hitbox" x="${x(i) - step / 2}" y="${T}" width="${step}" height="${H - T - B}"/><line class="cross" x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${H - B}"/></g>`;
    }).join('');
    const every = Math.max(o.every || 1, xLabelEvery(n));
    const xl = labels.map((lab, i) => (i % every === 0 ? `<text class="axis" x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc((o.short || ((l) => l))(lab))}</text>` : '')).join('');
    const ticks = o.ticks || tickCount(max - lo);
    let grid = '';
    for (let i = 0; i <= ticks; i++) { const v = lo + ((max - lo) / ticks) * i, yy = y(v); grid += `<line class="grid" x1="${L}" x2="${W - 8}" y1="${yy}" y2="${yy}"/><text class="axis" x="${L - 8}" y="${yy + 4}" text-anchor="end">${fmt(v)}</text>`; }
    return `<svg class="viz" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Line chart')}">${grid}${cols}${marks}${xl}</svg>`;
  }

  /** Heatmap (one hue, light → dark). rows: labels, cols: labels, m[r][c] numbers */
  function heat(m, rows, cols, o = {}) {
    const max = Math.max(1, ...m.flat());
    const fmt = o.fmt || ((v) => v);
    return `<div class="heat-wrap"><table class="heat-grid" role="img" aria-label="${esc(o.label || 'Heatmap')}"><tbody>${m.map((r, ri) => `<tr><th>${esc(rows[ri])}</th>${r.map((v, ci) => {
      const k = v ? 0.12 + 0.88 * (v / max) : 0;
      return `<td data-tip="${esc(`${rows[ri]} ${cols[ci]}: ${fmt(v)}`)}"><i style="${v ? `background:color-mix(in srgb, var(--c1) ${Math.round(k * 100)}%, var(--surface-2))` : ''}"></i></td>`;
    }).join('')}</tr>`).join('')}
      <tr class="heat-x"><th></th>${cols.map((c, i) => `<td>${i % (o.every || 3) === 0 ? esc(c) : ''}</td>`).join('')}</tr></tbody></table>
      <div class="heat-key"><span>Less</span>${[0.12, 0.34, 0.56, 0.78, 1].map((k) => `<i style="background:color-mix(in srgb, var(--c1) ${k * 100}%, var(--surface-2))"></i>`).join('')}<span>More</span></div></div>`;
  }

  /** Horizontal bars as HTML rows. rows: [{ label, value, max?, text?, cls?, href?, tip? }] */
  function hbars(rows, o = {}) {
    const max = o.max || Math.max(1, ...rows.map((r) => r.value));
    return `<div class="hbars">${rows.map((r) => {
      const tag = r.href ? 'a' : 'div';
      return `<${tag} class="hb" ${r.href ? `href="${r.href}"` : ''} data-tip="${esc(r.tip || `${r.label}: ${r.text ?? fmtN(r.value)}`)}"><span class="hb-l">${r.html || esc(r.label)}</span><span class="hb-m"><i class="${r.cls || o.cls || ''}" style="width:${Math.max(r.value ? 1.5 : 0, (100 * r.value) / max)}%"></i></span><span class="hb-v tnum">${esc(r.text ?? fmtN(r.value))}</span></${tag}>`;
    }).join('')}</div>`;
  }

  /** One 100% stacked bar with a legend. parts: [{ label, value, cls }] */
  function stack(parts) {
    const tot = parts.reduce((a, p) => a + p.value, 0) || 1;
    return `<div class="stackbar">${parts.map((p) => `<i class="${p.cls}" style="width:${(100 * p.value) / tot}%" data-tip="${esc(`${p.label}: ${p.value} (${Math.round((100 * p.value) / tot)}%)`)}"></i>`).join('')}</div>
      <div class="viz-legend">${parts.map((p) => `<span><i class="${p.cls}"></i>${esc(p.label)} <b class="tnum">${Math.round((100 * p.value) / tot)}%</b></span>`).join('')}</div>`;
  }
  const legend = (items) => `<div class="viz-legend">${items.map(([label, cls]) => `<span><i class="${cls}"></i>${esc(label)}</span>`).join('')}</div>`;

  // One shared tooltip for every [data-tip] (mouse and touch).
  let tip = null;
  function showTip(el, x, y) {
    if (!tip) { tip = document.createElement('div'); tip.className = 'viz-tip'; document.body.appendChild(tip); }
    tip.textContent = el.getAttribute('data-tip');
    tip.style.opacity = '1';
    const r = tip.getBoundingClientRect();
    let left = x + 14, top = y - r.height - 12;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
    if (top < 8) top = y + 18;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  const hideTip = () => { if (tip) tip.style.opacity = '0'; };
  document.addEventListener('mousemove', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el, e.clientX, e.clientY); else hideTip(); });
  document.addEventListener('touchstart', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); const t = e.touches[0]; if (el && t) showTip(el, t.clientX, t.clientY); else hideTip(); }, { passive: true });
  window.addEventListener('scroll', hideTip, { passive: true });
  window.addEventListener('hashchange', hideTip);

  const slots = new Map(); let seq = 0;
  function slot(draw, h = 220) { const id = 'v' + ++seq; slots.set(id, draw); return `<div class="viz-slot" data-viz="${id}" style="min-height:${h}px"></div>`; }
  function mount() {
    for (const [id, draw] of slots) {
      const el = document.querySelector(`[data-viz="${id}"]`);
      if (!el) { slots.delete(id); continue; }
      const w = Math.max(260, Math.round(el.clientWidth));
      if (el.dataset.w === String(w)) continue;
      el.dataset.w = w; el.innerHTML = draw(w);
    }
  }
  let rt = null;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(mount, 120); });
  window.Charts = { bars, line, heat, hbars, stack, legend, niceMax, fmtN, slot, mount };
})();
