/* Inline SVG figures for questions (triangles, circles, scatterplots, dot plots).
   Figures use fixed ink colours so they render the same in saved attempts and reviews. */
(function (global) {
  'use strict';
  const INK = '#1c1f3a', SOFT = '#eceefa', ACCENT = '#1f2272', GRID = '#d7dae8', MUTED = '#5d6280';
  const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${o.size || 15}" ${o.italic === false ? '' : 'font-style="italic"'} fill="${o.fill || INK}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="middle">${s}</text>`;
  const svg = (w, h, body, label, note) => `<figure class="fig-wrap"><svg class="fig" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${label}">${body}</svg>${note ? `<figcaption>Note: Figure not drawn to scale.</figcaption>` : ''}</figure>`;
  const r1 = (n) => Math.round(n * 10) / 10;

  /** Right triangle with the right angle at C. Legs: BC vertical (opp), AC horizontal (adj). */
  function rightTriangle({ opp, adj, labels = {} }) {
    const s = Math.min(230 / adj, 150 / opp), w = adj * s, h = Math.max(opp * s, 50);
    const C = [50, 30 + h], A = [50 + w, 30 + h], B = [50, 30];
    const sq = 12;
    const body = `<polygon points="${A} ${B} ${C}" fill="${SOFT}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <polyline points="${C[0]},${C[1] - sq} ${C[0] + sq},${C[1] - sq} ${C[0] + sq},${C[1]}" fill="none" stroke="${INK}" stroke-width="1.5"/>
      ${t(C[0] - 14, C[1] + 12, 'C', { italic: true })}${t(A[0] + 14, A[1] + 12, 'A')}${t(B[0] - 14, B[1] - 6, 'B')}
      ${labels.adj ? t((C[0] + A[0]) / 2, C[1] + 18, labels.adj, { italic: false }) : ''}
      ${labels.opp ? t(C[0] - 22, (B[1] + C[1]) / 2, labels.opp, { italic: false, anchor: 'end' }) : ''}
      ${labels.hyp ? t((A[0] + B[0]) / 2 + 16, (A[1] + B[1]) / 2 - 12, labels.hyp, { italic: false, anchor: 'start' }) : ''}`;
    return svg(r1(w + 120), r1(h + 70), body, 'Right triangle ABC with the right angle at C', false);
  }

  /** Triangle ABC with segment DE parallel to BC (D on AB, E on AC). */
  function parallelTriangle({ AD, DB, DE }) {
    const A = [170, 24], B = [40, 200], C = [300, 200], k = AD / (AD + DB);
    const D = [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k], E = [A[0] + (C[0] - A[0]) * k, A[1] + (C[1] - A[1]) * k];
    const body = `<polygon points="${A} ${B} ${C}" fill="${SOFT}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <line x1="${D[0]}" y1="${D[1]}" x2="${E[0]}" y2="${E[1]}" stroke="${ACCENT}" stroke-width="2"/>
      ${t(A[0], A[1] - 12, 'A')}${t(B[0] - 12, B[1] + 10, 'B')}${t(C[0] + 12, C[1] + 10, 'C')}${t(D[0] - 14, D[1], 'D')}${t(E[0] + 14, E[1], 'E')}
      ${t((A[0] + D[0]) / 2 - 16, (A[1] + D[1]) / 2, AD, { italic: false, anchor: 'end', size: 14 })}
      ${t((D[0] + B[0]) / 2 - 16, (D[1] + B[1]) / 2, DB, { italic: false, anchor: 'end', size: 14 })}
      ${t((D[0] + E[0]) / 2, D[1] - 12, DE, { italic: false, size: 14 })}`;
    return svg(340, 230, body, 'Triangle ABC with segment DE parallel to BC', true);
  }

  /** Circle with centre O and a central angle of theta degrees. */
  function circleAngle({ theta, r }) {
    const cx = 120, cy = 115, R = 85, a0 = -10 * Math.PI / 180, a1 = a0 - theta * Math.PI / 180;
    const P = [cx + R * Math.cos(a0), cy + R * Math.sin(a0)], Q = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)];
    const large = theta > 180 ? 1 : 0, mid = (a0 + a1) / 2;
    const body = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${SOFT}" stroke="${INK}" stroke-width="2"/>
      <path d="M ${r1(P[0])} ${r1(P[1])} A ${R} ${R} 0 ${large} 0 ${r1(Q[0])} ${r1(Q[1])}" fill="none" stroke="${ACCENT}" stroke-width="5" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy}" x2="${r1(P[0])}" y2="${r1(P[1])}" stroke="${INK}" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${r1(Q[0])}" y2="${r1(Q[1])}" stroke="${INK}" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="3.5" fill="${INK}"/>${t(cx - 12, cy + 12, 'O')}
      ${t(r1(cx + 30 * Math.cos(mid)), r1(cy + 30 * Math.sin(mid)), `${theta}°`, { italic: false, size: 13 })}
      ${t(r1(cx + (R / 2) * Math.cos(a0)), r1(cy + (R / 2) * Math.sin(a0)) + 14, r, { italic: false, size: 14 })}`;
    return svg(240, 230, body, `Circle with centre O and a ${theta} degree central angle`, true);
  }

  /** Scatterplot with optional line of best fit. */
  function scatter({ points, line, xMax, yMax, yStep, xLabel, yLabel }) {
    const L = 58, T = 14, W = 330, H = 230, pw = W - L - 14, ph = H - T - 46;
    const X = (x) => r1(L + (x / xMax) * pw), Y = (y) => r1(T + ph - (y / yMax) * ph);
    let g = '';
    for (let x = 0; x <= xMax; x++) g += `<line x1="${X(x)}" y1="${T}" x2="${X(x)}" y2="${T + ph}" stroke="${GRID}" stroke-width="1"/>` + (x % 2 === 0 ? t(X(x), T + ph + 14, x, { italic: false, size: 11, fill: MUTED }) : '');
    const every = yMax / yStep > 8 ? 2 : 1; // label every other gridline when they get dense
    for (let y = 0, i = 0; y <= yMax; y += yStep, i++) g += `<line x1="${L}" y1="${Y(y)}" x2="${L + pw}" y2="${Y(y)}" stroke="${GRID}" stroke-width="1"/>` + (i % every === 0 ? t(L - 8, Y(y), y, { italic: false, size: 11, fill: MUTED, anchor: 'end' }) : '');
    const axes = `<line x1="${L}" y1="${T + ph}" x2="${L + pw}" y2="${T + ph}" stroke="${INK}" stroke-width="1.5"/><line x1="${L}" y1="${T}" x2="${L}" y2="${T + ph}" stroke="${INK}" stroke-width="1.5"/>`;
    let ln = '';
    if (line) {
      // clip the line to the plotting window
      const ys = [0, xMax].map((x) => line.m * x + line.b);
      let x0 = 0, x1 = xMax;
      if (ys[0] > yMax) x0 = (yMax - line.b) / line.m; if (ys[0] < 0) x0 = -line.b / line.m;
      if (ys[1] > yMax) x1 = (yMax - line.b) / line.m; if (ys[1] < 0) x1 = -line.b / line.m;
      ln = `<line x1="${X(x0)}" y1="${Y(line.m * x0 + line.b)}" x2="${X(x1)}" y2="${Y(line.m * x1 + line.b)}" stroke="${ACCENT}" stroke-width="2"/>`;
    }
    const dots = points.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="4.5" fill="${INK}" stroke="#fff" stroke-width="1.5"/>`).join('');
    const labels = t(L + pw / 2, H - 8, xLabel, { italic: false, size: 12 }) + `<text transform="translate(14 ${T + ph / 2}) rotate(-90)" font-family="Arial, sans-serif" font-size="12" fill="${INK}" text-anchor="middle">${yLabel}</text>`;
    return svg(W, H, g + axes + ln + dots + labels, `Scatterplot of ${yLabel} versus ${xLabel}${line ? ' with a line of best fit' : ''}`, false);
  }

  /** Dot plot: values on a number line with stacked dots for frequency. */
  function dotplot({ values, freq, label }) {
    const L = 30, step = 56, base = 30 + Math.max(...freq) * 18, W = L * 2 + step * (values.length - 1);
    let b = `<line x1="${L - 16}" y1="${base}" x2="${W - L + 16}" y2="${base}" stroke="${INK}" stroke-width="1.5"/>`;
    values.forEach((v, i) => {
      const x = L + i * step;
      b += `<line x1="${x}" y1="${base}" x2="${x}" y2="${base + 6}" stroke="${INK}" stroke-width="1.5"/>` + t(x, base + 18, v, { italic: false, size: 13 });
      for (let j = 0; j < freq[i]; j++) b += `<circle cx="${x}" cy="${base - 10 - j * 18}" r="7" fill="${ACCENT}"/>`;
    });
    b += t(W / 2, base + 38, label, { italic: false, size: 12 });
    return svg(W, base + 50, b, `Dot plot of ${label}`, false);
  }

  global.FIG = { rightTriangle, parallelTriangle, circleAngle, scatter, dotplot };
})(typeof window !== 'undefined' ? window : globalThis);
