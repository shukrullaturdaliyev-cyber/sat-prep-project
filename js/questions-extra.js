/* Additional question variants and the "Two-variable data & models" skill.
   Each function returns the same shape as the generators in questions.js. */
(function () {
  'use strict';
  const { int, nz, pick, shuffle, gcd, MINUS, X, Y, X2, num, neg, fr, poly, signed, pt, sys } = U;
  const add = QB.addVariant;
  const sup = (s) => `<sup>${s}</sup>`;
  const abs = Math.abs;
  const piFr = (n, d) => { const f = fr(n, d); return f === '1' ? 'π' : f + 'π'; };

  // ---------------- Algebra ----------------
  const CONTEXTS = [
    { eq: (m, b) => `<i>C</i> = ${m}<i>h</i> + ${b}`, intro: 'The equation gives the total cost <i>C</i>, in dollars, to rent a kayak for <i>h</i> hours.',
      slope: 'The cost per hour to rent the kayak', icpt: 'The fixed fee to rent the kayak', one: 'The total cost to rent the kayak for 1 hour', other: 'The number of hours the kayak is rented' },
    { eq: (m, b) => `<i>V</i> = ${b} ${MINUS} ${m}<i>t</i>`, intro: 'The equation gives the volume <i>V</i>, in liters, of water in a tank <i>t</i> minutes after the tank starts draining.',
      slope: 'The number of liters of water that drain from the tank each minute', icpt: 'The volume of water in the tank before it starts draining', one: 'The volume of water in the tank after 1 minute', other: 'The number of minutes it takes the tank to empty' },
    { eq: (m, b) => `<i>S</i> = ${b} + ${m}<i>w</i>`, intro: 'The equation gives the amount <i>S</i>, in dollars, in a savings account <i>w</i> weeks after it was opened.',
      slope: 'The amount added to the account each week', icpt: 'The amount in the account when it was opened', one: 'The amount in the account after 1 week', other: 'The number of weeks the account has been open' },
  ];
  add('linf', 'easy', () => {
    const c = pick(CONTEXTS), m = int(3, 25), b = int(20, 90) * (c === CONTEXTS[1] ? 10 : 1), askSlope = U.rand() < 0.5;
    return {
      stem: `${c.eq(m, b)}<br>${c.intro} What is the best interpretation of ${askSlope ? m : b} in this context?`,
      ans: askSlope ? c.slope : c.icpt, val: null, mcqOnly: true,
      dis: [askSlope ? c.icpt : c.slope, c.one, c.other],
      exp: askSlope ? `${m} is the coefficient of the variable, so it is the rate of change: ${c.slope.toLowerCase()}.` : `${b} is the value when the variable is 0, so it is the starting amount: ${c.icpt.toLowerCase()}.`,
    };
  });

  add('ineq', 'medium', () => {
    let p, q; do { p = int(2, 9); q = int(1, 6); } while (p === q);
    const B = int(4, 12) * 5;
    return {
      stem: `A student has at most $${B} to spend on notebooks that cost $${p} each and pens that cost $${q} each. Which inequality represents the possible numbers of notebooks, <i>n</i>, and pens, <i>k</i>, the student can buy?`,
      ans: `${p}<i>n</i> + ${q}<i>k</i> ≤ ${B}`, val: null, mcqOnly: true,
      dis: [`${p}<i>n</i> + ${q}<i>k</i> ≥ ${B}`, `${q}<i>n</i> + ${p}<i>k</i> ≤ ${B}`, `<i>n</i> + <i>k</i> ≤ ${B}`],
      exp: `Notebooks cost ${p}<i>n</i> dollars and pens cost ${q}<i>k</i> dollars. "At most $${B}" means the total is less than or equal to ${B}: ${p}<i>n</i> + ${q}<i>k</i> ≤ ${B}.`,
    };
  });

  add('sys', 'medium', () => {
    let A, S; do { A = int(6, 20); S = int(3, 12); } while (A <= S);
    const x = int(10, 60), y = int(10, 60), n = x + y, R = A * x + S * y;
    return {
      stem: `A school play sold ${n} tickets for a total of $${num(R)}. Adult tickets cost $${A} each and student tickets cost $${S} each. How many adult tickets were sold?`,
      ans: num(x), val: x,
      dis: [num(y), num(Math.round(n / 2)), num(Math.round(R / A)), num(x + 5)],
      exp: `Let <i>a</i> = adult and <i>s</i> = student tickets. <i>a</i> + <i>s</i> = ${n} and ${A}<i>a</i> + ${S}<i>s</i> = ${num(R)}. Substitute <i>s</i> = ${n} ${MINUS} <i>a</i>: ${A}<i>a</i> + ${S}(${n} ${MINUS} <i>a</i>) = ${num(R)} → ${A - S}<i>a</i> = ${num(R - S * n)} → <i>a</i> = ${x}.`,
    };
  });

  // ---------------- Advanced Math ----------------
  add('equiv', 'medium', () => {
    if (U.rand() < 0.5) {
      let m, n; do { n = int(2, 5); m = int(1, 7); } while (m === n || gcd(m, n) !== 1);
      const root = n === 2 ? `√<span class="ov">${X}${sup(m)}</span>` : `${sup(n)}√<span class="ov">${X}${sup(m)}</span>`;
      return {
        stem: `Which expression is equivalent to ${root}, where ${X} &gt; 0?`,
        ans: `${X}${sup(`${m}/${n}`)}`, val: null, mcqOnly: true,
        dis: [`${X}${sup(`${n}/${m}`)}`, `${X}${sup(m * n)}`, `${X}${sup(m - n)}`, `${X}${sup(m + n)}`],
        exp: `The ${n === 2 ? 'square' : n === 3 ? 'cube' : n + 'th'} root of a power divides the exponent by ${n}: ${root} = ${X}${sup(`${m}/${n}`)}.`,
      };
    }
    const a = int(2, 5), b = int(2, 4), c = int(1, 6);
    return {
      stem: `Which expression is equivalent to (${X}${sup(a)})${sup(b)} · ${X}${sup(c)}?`,
      ans: `${X}${sup(a * b + c)}`, val: null, mcqOnly: true,
      dis: [`${X}${sup(a + b + c)}`, `${X}${sup(a * b * c)}`, `${X}${sup(a * b - c)}`, `${X}${sup(a + b * c)}`],
      exp: `A power of a power multiplies exponents: (${X}${sup(a)})${sup(b)} = ${X}${sup(a * b)}. Multiplying adds exponents: ${X}${sup(a * b)} · ${X}${sup(c)} = ${X}${sup(a * b + c)}.`,
    };
  });

  add('nleq', 'medium', () => {
    const b = int(2, 9), a = nz(-20, 20), x = b * b - a;
    return {
      stem: `What is the solution to the equation √<span class="ov">${poly([[1, X], [a, '']])}</span> = ${b}?`,
      ans: neg(x), val: x,
      dis: [neg(b - a), neg(b * b + a), neg(b * b), neg(b + a)],
      exp: `Square both sides: ${poly([[1, X], [a, '']])} = ${b * b}, so ${X} = ${neg(x)}. Check: √<span class="ov">${b * b}</span> = ${b} ✓.`,
    };
  });
  add('nleq', 'hard', () => {
    let r1, r2; do { r1 = int(-6, 6); r2 = int(-6, 6); } while (r1 >= r2);
    const m = nz(-4, 4), k = int(-8, 8), p = m - r1 - r2, q = k + r1 * r2, y2 = m * r2 + k;
    return {
      stem: `${sys(`${Y} = ${poly([[1, X2], [p, X], [q, '']])}`, `${Y} = ${poly([[m, X], [k, '']])}`)}The graphs of the equations above intersect at two points, (${X}<sub>1</sub>, ${Y}<sub>1</sub>) and (${X}<sub>2</sub>, ${Y}<sub>2</sub>), where ${X}<sub>1</sub> &lt; ${X}<sub>2</sub>. What is the value of ${Y}<sub>2</sub>?`,
      ans: neg(y2), val: y2,
      dis: [neg(r2), neg(m * r1 + k), neg(r1 + r2), neg(y2 + m)],
      exp: `Set the right sides equal: ${poly([[1, X2], [p - m, X], [q - k, '']])} = 0, which factors as (${poly([[1, X], [-r1, '']])})(${poly([[1, X], [-r2, '']])}) = 0. So ${X}<sub>2</sub> = ${r2} and ${Y}<sub>2</sub> = ${neg(m)}(${neg(r2)})${signed(k)} = ${neg(y2)}.`,
    };
  });

  add('nlf', 'medium', () => {
    const P0 = int(1, 9) * 100, d = pick([2, 3, 4, 5, 6]), n = int(2, 5), t = d * n, ans = P0 * 2 ** n;
    return {
      stem: `A colony of bacteria has an initial population of ${num(P0)}. The population doubles every ${d} hours. What is the population ${t} hours after the initial measurement?`,
      ans: num(ans), val: ans,
      dis: [num(P0 * 2 * n), num(P0 * n * n), num(P0 * 2 ** (n - 1)), num(P0 + 2 ** n)],
      exp: `${t} hours is ${t} ÷ ${d} = ${n} doubling periods. Population = ${num(P0)} · 2${sup(n)} = ${num(P0)} · ${2 ** n} = ${num(ans)}.`,
    };
  });

  // ---------------- Problem Solving & Data ----------------
  add('pct', 'easy', () => {
    let b, p, a;
    do { b = pick([20, 25, 40, 50, 80, 120, 200, 400]); p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 120, 150]); a = (b * p) / 100; } while (!Number.isInteger(a));
    return {
      stem: `${a} is what percent of ${b}?`,
      ans: num(p), val: p,
      dis: [num(Math.round((b / a) * 1000) / 10), num(Math.round((a / b) * 1000) / 1000), num(p / 10), num(100 - p)],
      exp: `${a} ÷ ${b} = ${num(a / b)}, which is ${p}%.`,
    };
  });

  // ---------------- Geometry & Trig ----------------
  add('angles', 'medium', () => {
    const alt = U.rand() < 0.5;
    let a, b, c, d, x;
    for (let tries = 0; tries < 200; tries++) {
      x = int(8, 30); a = int(2, 5); c = int(2, 6);
      if (a === c) continue;
      b = int(-20, 40);
      d = alt ? a * x + b - c * x : 180 - (a * x + b) - c * x;
      const A1 = a * x + b, A2 = c * x + d;
      if (A1 > 10 && A1 < 170 && A2 > 10 && A2 < 170 && Math.abs(d) <= 90) break;
      x = null;
    }
    if (x === null) throw new Error('retry');
    return {
      stem: `Two parallel lines are cut by a transversal. Two ${alt ? 'alternate interior' : 'same-side interior'} angles formed measure (${poly([[a, X], [b, '']])})° and (${poly([[c, X], [d, '']])})°. What is the value of ${X}?`,
      ans: num(x), val: x,
      dis: [num(alt ? Math.round(((180 - b - d) / (a + c)) * 100) / 100 : Math.round(((d - b) / (a - c)) * 100) / 100), num(a * x + b), num(x + 10), num(180 - x)],
      exp: alt ? `Alternate interior angles are congruent: ${poly([[a, X], [b, '']])} = ${poly([[c, X], [d, '']])} → ${X} = ${x}.`
        : `Same-side interior angles are supplementary: ${poly([[a, X], [b, '']])} + ${poly([[c, X], [d, '']])} = 180 → ${poly([[a + c, X], [b + d, '']])} = 180 → ${X} = ${x}.`,
    };
  });

  add('circ', 'easy', () => {
    const th = pick([30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330]);
    return {
      stem: `What is the measure of an angle of ${th}° in radians?`,
      ans: piFr(th, 180), val: null, mcqOnly: true,
      dis: [piFr(th, 360), piFr(180, th), piFr(th, 90), piFr(2 * th, 45)],
      exp: `Multiply by π/180: ${th} · π/180 = ${piFr(th, 180)}.`,
    };
  });
  add('circ', 'hard', () => {
    const h = int(-6, 6), k = int(-6, 6); let p, q; do { p = int(-6, 8); q = int(-6, 8); } while (p === h && q === k);
    const c = (p - h) ** 2 + (q - k) ** 2;
    return {
      stem: `A circle in the ${X}${Y}-plane has its center at ${pt(h, k)} and passes through the point ${pt(p, q)}. The equation of the circle is (${poly([[1, X], [-h, '']])})${sup(2)} + (${poly([[1, Y], [-k, '']])})${sup(2)} = <i>c</i>. What is the value of <i>c</i>?`,
      ans: num(c), val: c,
      dis: [num(Math.round(Math.sqrt(c) * 100) / 100), num(abs(p - h) + abs(q - k)), num((p + h) ** 2 + (q + k) ** 2), num(c + 1)],
      exp: `<i>c</i> is the square of the radius, the distance from the center to the point: (${p} ${MINUS} ${h < 0 ? `(${neg(h)})` : h})${sup(2)} + (${q} ${MINUS} ${k < 0 ? `(${neg(k)})` : k})${sup(2)} = ${(p - h) ** 2} + ${(q - k) ** 2} = ${c}.`,
    };
  });

  // ---------------- New skill: Two-variable data & models ----------------
  const SCATTER_CTX = [
    { x: 'Time (weeks)', y: 'Height (cm)', xs: 'time', ys: 'height', unit: 'week' },
    { x: 'Hours practiced', y: 'Points scored', xs: 'number of hours practiced', ys: 'number of points scored', unit: 'hour' },
    { x: 'Price (dollars)', y: 'Units sold', xs: 'price', ys: 'number of units sold', unit: 'dollar' },
  ];
  function scatterData() {
    const down = U.rand() < 0.35;
    const ctx = down ? SCATTER_CTX[2] : pick(SCATTER_CTX.slice(0, 2));
    const m = down ? -pick([1, 2, 3]) : pick([1, 2, 3, 4]);
    const b = down ? int(30, 40) : int(2, 12);
    const top = Math.max(b, m * 10 + b) + 4, yStep = top > 30 ? 5 : 2, yMax = Math.ceil(top / yStep) * yStep;
    const xs = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 8).sort((a, c) => a - c);
    const points = xs.map((x) => [x, Math.max(0, Math.min(yMax, m * x + b + int(-3, 3)))]);
    return { ctx, m, b, yStep, yMax, points };
  }
  const fig = (d, withLine = true) => FIG.scatter({ points: d.points, line: withLine ? { m: d.m, b: d.b } : null, xMax: 10, yMax: d.yMax, yStep: d.yStep, xLabel: d.ctx.x, yLabel: d.ctx.y });

  QB.addSkill({ id: 'twovar', domain: 'psda', name: 'Two-variable data & models' }, {
    easy() {
      const d = scatterData();
      const ks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((k) => (d.m * k + d.b) % d.yStep === 0);
      if (!ks.length) throw new Error('retry');
      const k = pick(ks), pred = d.m * k + d.b, actual = (d.points.find(([x]) => x === k) || [])[1];
      return {
        stem: `${fig(d)}The scatterplot shows the relationship between ${d.ctx.xs} and ${d.ctx.ys} for 8 observations. A line of best fit is also shown. Based on the line of best fit, what is the predicted ${d.ctx.ys} when the ${d.ctx.xs} is ${k}?`,
        ans: num(pred), val: pred,
        dis: [actual !== undefined && actual !== pred ? num(actual) : num(pred + 2 * d.yStep), num(pred + d.yStep), num(pred - d.yStep), num(d.b)],
        exp: `Find ${k} on the horizontal axis, go up to the line of best fit, then read across: the line passes through (${k}, ${pred}). The predicted value is ${pred}.`,
      };
    },
    medium() {
      const d = scatterData();
      const eq = (m, b) => `${Y} = ${poly([[m, X], [b, '']])}`;
      const far = d.b + (d.m > 0 ? 3 : -3) * d.yStep;
      return {
        stem: `${fig(d)}The scatterplot shows the relationship between ${d.ctx.xs}, ${X}, and ${d.ctx.ys}, ${Y}. A line of best fit is shown. Which of the following equations best represents this line of best fit?`,
        ans: eq(d.m, d.b), val: null, mcqOnly: true,
        dis: [eq(-d.m, d.b), eq(d.b, d.m), eq(d.m, far), eq(-d.m, far)],
        exp: `The line crosses the ${Y}-axis at about ${d.b} and ${d.m > 0 ? 'rises' : 'falls'} about ${Math.abs(d.m)} unit${Math.abs(d.m) > 1 ? 's' : ''} for each 1-unit increase in ${X}, so the slope is ${neg(d.m)}: ${eq(d.m, d.b)}.`,
      };
    },
    hard() {
      const d = scatterData();
      const cands = d.points.filter(([x, y]) => y !== d.m * x + d.b);
      if (!cands.length) throw new Error('retry');
      const [xk, yk] = pick(cands), pred = d.m * xk + d.b, res = yk - pred;
      return {
        stem: `${fig(d)}The scatterplot shows 8 data points and the line of best fit, ${Y} = ${poly([[d.m, X], [d.b, '']])}. One of the data points is ${pt(xk, yk)}. What is the actual ${Y}-value of this point minus the ${Y}-value predicted by the line of best fit?`,
        ans: neg(res), val: res,
        dis: [neg(-res), num(pred), num(yk), neg(res + d.m)],
        exp: `Predicted value: ${neg(d.m)}(${xk})${signed(d.b)} = ${pred}. Actual ${MINUS} predicted = ${yk} ${MINUS} ${pred < 0 ? `(${neg(pred)})` : pred} = ${neg(res)}. (This difference is called the residual.)`,
      };
    },
  }, 'stats');
})();
