/* Question bank: SAT Math domains/skills, parameterised generators and hand-written hard questions.
   Every generator returns { stem, ans, val, dis, exp, mcqOnly? }:
     ans  – correct answer as display HTML
     val  – numeric value of the answer (null if not a number, e.g. an expression) → enables grid-in
     dis  – candidate wrong answers (HTML); at least 3 distinct ones are needed
     exp  – worked solution (HTML) */
(function (global) {
  'use strict';
  const { int, nz, pick, gcd, MINUS, X, Y, X2, num, neg, fr, frHtml, poly, signed, pt, fx, sys } = U;

  const SECTIONS = [
    { id: 'rw', name: 'Reading & Writing', short: 'R&W', perModule: 27, minutes: 32 },
    { id: 'math', name: 'Math', short: 'Math', perModule: 22, minutes: 35 },
  ];
  const DOMAINS = [
    { id: 'alg', section: 'math', name: 'Algebra', short: 'Algebra' },
    { id: 'adv', section: 'math', name: 'Advanced Math', short: 'Adv. Math' },
    { id: 'psda', section: 'math', name: 'Problem Solving & Data', short: 'PS & Data' },
    { id: 'geo', section: 'math', name: 'Geometry & Trig', short: 'Geo & Trig' },
  ];
  const SKILLS = [
    { id: 'lin1', domain: 'alg', name: 'Linear equations in one variable' },
    { id: 'linf', domain: 'alg', name: 'Linear functions' },
    { id: 'lin2', domain: 'alg', name: 'Linear equations in two variables' },
    { id: 'sys', domain: 'alg', name: 'Systems of linear equations' },
    { id: 'ineq', domain: 'alg', name: 'Linear inequalities' },
    { id: 'equiv', domain: 'adv', name: 'Equivalent expressions' },
    { id: 'nleq', domain: 'adv', name: 'Nonlinear equations' },
    { id: 'nlf', domain: 'adv', name: 'Nonlinear functions' },
    { id: 'ratio', domain: 'psda', name: 'Ratios, rates & units' },
    { id: 'pct', domain: 'psda', name: 'Percentages' },
    { id: 'stats', domain: 'psda', name: 'One-variable data' },
    { id: 'prob', domain: 'psda', name: 'Probability & two-way tables' },
    { id: 'area', domain: 'geo', name: 'Area & volume' },
    { id: 'angles', domain: 'geo', name: 'Lines, angles & triangles' },
    { id: 'trig', domain: 'geo', name: 'Right triangles & trigonometry' },
    { id: 'circ', domain: 'geo', name: 'Circles' },
  ];
  const DIFFS = ['easy', 'medium', 'hard'];
  const skillById = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
  const domainById = Object.fromEntries(DOMAINS.map((d) => [d.id, d]));
  const abs = Math.abs;
  const binom = (a, v = X) => `(${poly([[1, v], [a, '']])})`;

  // ============================ GENERATORS ============================
  const G = {};

  // ---------- Algebra ----------
  G.lin1 = {
    easy() {
      const x = int(-9, 9), a = int(2, 9), b = nz(-15, 15), c = a * x + b;
      return {
        stem: `If ${poly([[a, X], [b, '']])} = ${neg(c)}, what is the value of ${X}?`,
        ans: neg(x), val: x,
        dis: [neg(-x), fr(c + b, a), neg(c - b), neg(x + 1)],
        exp: `Move the constant: ${a}${X} = ${neg(c)} ${b < 0 ? '+' : MINUS} ${abs(b)} = ${neg(c - b)}. Divide by ${a}: ${X} = ${neg(x)}.`,
      };
    },
    medium() {
      const x = int(-8, 12), a = int(2, 7); let c; do { c = int(1, 9); } while (c === a);
      const b = nz(-9, 9), d = a * (x + b) - c * x;
      return {
        stem: `${a}${binom(b)} = ${poly([[c, X], [d, '']])}<br>What value of ${X} is the solution to the equation above?`,
        ans: neg(x), val: x,
        dis: [neg(-x), fr(d - b, a - c), neg(x + 2), fr(d + a * b, a - c)],
        exp: `Distribute: ${poly([[a, X], [a * b, '']])} = ${poly([[c, X], [d, '']])}. Collect terms: ${poly([[a - c, X]])} = ${neg(d - a * b)}, so ${X} = ${neg(x)}.`,
      };
    },
    hard() {
      const a = int(2, 6), p = int(2, 5), q = nz(-7, 7);
      if (U.rand() < 0.5) {
        const r = a * q + nz(-5, 5);
        return {
          stem: `${a}(${poly([[p, X], [q, '']])}) = <i>k</i>${X}${signed(r)}<br>In the equation above, <i>k</i> is a constant. If the equation has no solution, what is the value of <i>k</i>?`,
          ans: neg(a * p), val: a * p,
          dis: [neg(p), neg(a + p), neg(a * q), neg(-a * p)],
          exp: `The left side is ${poly([[a * p, X], [a * q, '']])}. A linear equation has no solution when the ${X}-coefficients are equal but the constants differ. Since ${neg(a * q)} ≠ ${neg(r)}, we need <i>k</i> = ${a * p}.`,
        };
      }
      return {
        stem: `${a}(${poly([[p, X], [q, '']])}) = ${a * p}${X} + <i>c</i><br>In the equation above, <i>c</i> is a constant. If the equation has infinitely many solutions, what is the value of <i>c</i>?`,
        ans: neg(a * q), val: a * q,
        dis: [neg(q), neg(a + q), neg(-a * q), neg(a * p)],
        exp: `Distribute: ${poly([[a * p, X], [a * q, '']])}. For infinitely many solutions both sides must be identical, so <i>c</i> = ${neg(a * q)}.`,
      };
    },
  };

  G.linf = {
    easy() {
      const m = nz(-6, 6), b = int(-10, 10), k = nz(-5, 6), ans = m * k + b;
      return {
        stem: `The function <i>f</i> is defined by ${fx()} = ${poly([[m, X], [b, '']])}. What is the value of ${fx('f', neg(k))}?`,
        ans: neg(ans), val: ans,
        dis: [neg(m * k - b), neg(m + k + b), neg(-m * k + b), neg(m * k)],
        exp: `Substitute ${X} = ${neg(k)}: ${neg(m)}(${neg(k)})${signed(b)} = ${neg(m * k)}${signed(b)} = ${neg(ans)}.`,
      };
    },
    medium() {
      const m = nz(-5, 5), b = int(-12, 12), x1 = int(-4, 2), x2 = x1 + int(1, 4), x3 = x2 + int(2, 6);
      const y1 = m * x1 + b, y2 = m * x2 + b, ans = m * x3 + b;
      return {
        stem: `For the linear function <i>f</i>, ${fx('f', neg(x1))} = ${neg(y1)} and ${fx('f', neg(x2))} = ${neg(y2)}. What is the value of ${fx('f', neg(x3))}?`,
        ans: neg(ans), val: ans,
        dis: [neg(m * x3), neg(m * x3 - b), neg((m + 1) * x3 + b), neg(y2 + m)],
        exp: `Slope = (${neg(y2)} ${MINUS} ${y1 < 0 ? `(${neg(y1)})` : neg(y1)}) / (${neg(x2)} ${MINUS} ${x1 < 0 ? `(${neg(x1)})` : neg(x1)}) = ${neg(m)}. Then <i>b</i> = ${neg(y1)} ${MINUS} (${neg(m)})(${neg(x1)}) = ${neg(b)}, so ${fx()} = ${poly([[m, X], [b, '']])} and ${fx('f', neg(x3))} = ${neg(ans)}.`,
      };
    },
    hard() {
      if (U.rand() < 0.5) {
        const fee = int(3, 12) * 5, rate = int(4, 15) * 5, h1 = int(2, 4), h2 = h1 + int(1, 4);
        const C1 = fee + rate * h1, C2 = fee + rate * h2;
        return {
          stem: `A technician charges a fixed fee plus an hourly rate. A ${h1}-hour job costs $${C1}, and a ${h2}-hour job costs $${C2}. What is the fixed fee, in dollars?`,
          ans: num(fee), val: fee,
          dis: [num(rate), num(Math.round((C1 / h1) * 100) / 100), num(C2 - C1), num(fee + rate)],
          exp: `The extra ${h2 - h1} hour(s) cost $${C2 - C1}, so the rate is $${rate}/hour. Fixed fee = ${C1} ${MINUS} ${h1}(${rate}) = $${fee}.`,
        };
      }
      const m = nz(-5, 5), h = nz(-4, 4), c = int(-10, 10), k = int(-5, 6), ans = m * (k - h) + c;
      return {
        stem: `For the linear function <i>f</i>, ${fx('f', poly([[1, X], [h, '']]))} = ${poly([[m, X], [c, '']])} for all values of ${X}. What is the value of ${fx('f', neg(k))}?`,
        ans: neg(ans), val: ans,
        dis: [neg(m * k + c), neg(m * (k + h) + c), neg(m * k - h + c), neg(ans + m)],
        exp: `Set ${poly([[1, X], [h, '']])} = ${neg(k)}, so ${X} = ${neg(k - h)}. Then ${fx('f', neg(k))} = ${neg(m)}(${neg(k - h)})${signed(c)} = ${neg(ans)}.`,
      };
    },
  };

  G.lin2 = {
    easy() {
      const x1 = int(-6, 6), y1 = int(-8, 8); let x2; do { x2 = int(-6, 8); } while (x2 === x1);
      const y2 = int(-8, 10), dy = y2 - y1, dx = x2 - x1;
      return {
        stem: `A line in the ${X}${Y}-plane passes through the points ${pt(x1, y1)} and ${pt(x2, y2)}. What is the slope of the line?`,
        ans: fr(dy, dx), val: dy / dx,
        dis: [fr(dx, dy), fr(-dy, dx), fr(y2 + y1, x2 + x1), fr(dy + 1, dx)],
        exp: `Slope = (${Y}<sub>2</sub> ${MINUS} ${Y}<sub>1</sub>) / (${X}<sub>2</sub> ${MINUS} ${X}<sub>1</sub>) = ${neg(dy)} / ${neg(dx)} = ${fr(dy, dx)}.`,
      };
    },
    medium() {
      const a = nz(-9, 9), b = nz(-9, 9), c = nz(-30, 30);
      const eq = `${poly([[a, X], [b, Y]])} = ${neg(c)}`;
      if (U.rand() < 0.5) {
        return {
          stem: `What is the slope of the graph of ${eq} in the ${X}${Y}-plane?`,
          ans: fr(-a, b), val: -a / b,
          dis: [fr(a, b), fr(-b, a), fr(c, b), fr(b, a)],
          exp: `Solve for ${Y}: ${Y} = ${fr(-a, b)}${X} + ${fr(c, b)}. The slope is the coefficient of ${X}: ${fr(-a, b)}.`,
        };
      }
      return {
        stem: `The graph of ${eq} in the ${X}${Y}-plane has a ${Y}-intercept at (0, <i>k</i>). What is the value of <i>k</i>?`,
        ans: fr(c, b), val: c / b,
        dis: [fr(-c, b), fr(c, a), fr(-a, b), fr(b, c)],
        exp: `At the ${Y}-intercept, ${X} = 0, so ${neg(b)}${Y} = ${neg(c)} and ${Y} = ${fr(c, b)}.`,
      };
    },
    hard() {
      const a = nz(-6, 6), b = nz(-6, 6), c = nz(-20, 20), p = nz(-5, 5), q = int(-6, 6);
      return {
        stem: `Line ℓ is defined by ${poly([[a, X], [b, Y]])} = ${neg(c)}. Line <i>k</i> is perpendicular to line ℓ and passes through the point ${pt(p, q)}. What is the ${Y}-coordinate of the ${Y}-intercept of line <i>k</i>?`,
        ans: fr(q * a - b * p, a), val: (q * a - b * p) / a,
        dis: [fr(q * b + a * p, b), fr(q * a + b * p, a), fr(q * b - a * p, b), fr(c, b)],
        exp: `Line ℓ has slope ${fr(-a, b)}, so line <i>k</i> has slope ${fr(b, a)} (negative reciprocal). Using ${pt(p, q)}: <i>b</i> = ${neg(q)} ${MINUS} (${fr(b, a)})(${neg(p)}) = ${fr(q * a - b * p, a)}.`,
      };
    },
  };

  G.sys = {
    easy() {
      const x = int(-5, 12), y = int(-5, 12), s = x + y, d = x - y;
      const askX = U.rand() < 0.5, ans = askX ? x : y;
      return {
        stem: `${sys(`${X} + ${Y} = ${neg(s)}`, `${X} ${MINUS} ${Y} = ${neg(d)}`)}If (${X}, ${Y}) is the solution to the system of equations above, what is the value of ${askX ? X : Y}?`,
        ans: neg(ans), val: ans,
        dis: [neg(askX ? y : x), neg(s), neg(d), neg(ans + 1)],
        exp: `Add the equations: 2${X} = ${neg(s + d)}, so ${X} = ${neg(x)}. Then ${Y} = ${neg(s)} ${MINUS} ${x < 0 ? `(${neg(x)})` : neg(x)} = ${neg(y)}.`,
      };
    },
    medium() {
      let a1, b1, a2, b2;
      do { a1 = nz(-5, 5); b1 = nz(-5, 5); a2 = nz(-5, 5); b2 = nz(-5, 5); } while (a1 * b2 - a2 * b1 === 0);
      const x = int(-6, 8), y = int(-6, 8), c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      const ask = pick(['x', 'y', 'x+y']);
      const ans = ask === 'x' ? x : ask === 'y' ? y : x + y;
      const label = ask === 'x' ? X : ask === 'y' ? Y : `${X} + ${Y}`;
      return {
        stem: `${sys(`${poly([[a1, X], [b1, Y]])} = ${neg(c1)}`, `${poly([[a2, X], [b2, Y]])} = ${neg(c2)}`)}The solution to the system of equations above is (${X}, ${Y}). What is the value of ${label}?`,
        ans: neg(ans), val: ans,
        dis: [neg(ask === 'x' ? y : x), neg(x - y), neg(-ans), neg(ans + 2), neg(x * y)],
        exp: `Solve by elimination or substitution: ${X} = ${neg(x)} and ${Y} = ${neg(y)}. Check: ${neg(a1)}(${neg(x)}) + ${neg(b1)}(${neg(y)}) = ${neg(c1)} ✓. So ${label} = ${neg(ans)}.`,
      };
    },
    hard() {
      const a = int(2, 6), b = int(2, 6), m = int(2, 4), c = nz(-12, 12);
      if (U.rand() < 0.5) {
        const e = c * m + nz(-6, 6);
        return {
          stem: `${sys(`${poly([[a, X], [b, Y]])} = ${neg(c)}`, `<i>k</i>${X} + ${b * m}${Y} = ${neg(e)}`)}In the system of equations above, <i>k</i> is a constant. For what value of <i>k</i> does the system have no solution?`,
          ans: neg(a * m), val: a * m,
          dis: [neg(a), neg(b * m), neg(-a * m), neg(a * m + b)],
          exp: `No solution means parallel lines: the second equation's ${X}- and ${Y}-coefficients must be the same multiple of the first's. ${b * m} = ${m} · ${b}, so <i>k</i> = ${m} · ${a} = ${a * m} (and ${neg(e)} ≠ ${m} · ${neg(c)}, so the lines are distinct).`,
        };
      }
      return {
        stem: `${sys(`${poly([[a, X], [b, Y]])} = ${neg(c)}`, `${poly([[a * m, X], [b * m, Y]])} = <i>n</i>`)}In the system of equations above, <i>n</i> is a constant. If the system has infinitely many solutions, what is the value of <i>n</i>?`,
        ans: neg(c * m), val: c * m,
        dis: [neg(c), neg(c + m), neg(-c * m), neg(c * m * m)],
        exp: `The second equation's coefficients are ${m} times the first's. For infinitely many solutions the equations must be identical, so <i>n</i> = ${m} · ${neg(c)} = ${neg(c * m)}.`,
      };
    },
  };

  G.ineq = {
    easy() {
      const a = int(2, 8), x0 = int(-6, 10), b = nz(-12, 12), c = a * x0 + b, less = U.rand() < 0.5;
      const ans = less ? x0 - int(1, 4) : x0 + int(1, 4);
      const dis = less ? [x0, x0 + 1, x0 + 5] : [x0, x0 - 1, x0 - 5];
      return {
        stem: `Which of the following values of ${X} satisfies the inequality ${poly([[a, X], [b, '']])} ${less ? '&lt;' : '&gt;'} ${neg(c)}?`,
        ans: neg(ans), val: null, mcqOnly: true, dis: dis.map(neg),
        exp: `Solve: ${a}${X} ${less ? '&lt;' : '&gt;'} ${neg(c - b)}, so ${X} ${less ? '&lt;' : '&gt;'} ${neg(x0)}. Only ${neg(ans)} satisfies this (${neg(x0)} itself does not, because the inequality is strict).`,
      };
    },
    medium() {
      const W = int(8, 20) * 100, d = int(60, 95), w = int(15, 45), n = Math.floor((W - d) / w);
      return {
        stem: `A delivery van can carry a maximum load of ${num(W)} kilograms. The driver weighs ${d} kilograms, and each box weighs ${w} kilograms. What is the maximum number of boxes the van can carry on a trip with the driver?`,
        ans: num(n), val: n,
        dis: [num(n + 1), num(Math.floor(W / w)), num(n - 1), num(Math.ceil(W / w))],
        exp: `${d} + ${w}<i>b</i> ≤ ${num(W)} → <i>b</i> ≤ ${num(W - d)}/${w} ≈ ${num(Math.round(((W - d) / w) * 100) / 100)}. The number of boxes must be a whole number, so the maximum is ${n}.`,
      };
    },
    hard() {
      let m1, m2;
      do { m1 = nz(-3, 3); m2 = nz(-3, 3); } while (m1 === m2);
      const b1 = int(-4, 4), b2 = int(-2, 8);
      const ok1 = (x, y) => y > m1 * x + b1, ok2 = (x, y) => y < m2 * x + b2;
      let good = null; const bad = []; const seen = new Set();
      for (let t = 0; t < 4000 && (!good || bad.length < 3); t++) {
        const x = int(-6, 6), y = int(-15, 15), key = x + ',' + y;
        if (seen.has(key)) continue; seen.add(key);
        const s1 = ok1(x, y), s2 = ok2(x, y);
        if (s1 && s2 && !good) good = [x, y];
        else if (!(s1 && s2) && (s1 || s2) && bad.length < 3) bad.push([x, y]);
      }
      if (!good || bad.length < 3) throw new Error('retry');
      const [gx, gy] = good;
      return {
        stem: `${sys(`${Y} &gt; ${poly([[m1, X], [b1, '']])}`, `${Y} &lt; ${poly([[m2, X], [b2, '']])}`)}Which point (${X}, ${Y}) is a solution to the system of inequalities above?`,
        ans: pt(gx, gy), val: null, mcqOnly: true, dis: bad.map(([x, y]) => pt(x, y)),
        exp: `Test each point in both inequalities. For ${pt(gx, gy)}: ${neg(gy)} &gt; ${neg(m1 * gx + b1)} ✓ and ${neg(gy)} &lt; ${neg(m2 * gx + b2)} ✓. Each other choice fails at least one inequality.`,
      };
    },
  };

  // ---------- Advanced Math ----------
  G.equiv = {
    easy() {
      const a = nz(-9, 9), b = nz(-9, 9);
      return {
        stem: `Which expression is equivalent to ${binom(a)}${binom(b)}?`,
        ans: poly([[1, X2], [a + b, X], [a * b, '']]), val: null, mcqOnly: true,
        dis: [poly([[1, X2], [a * b, X], [a + b, '']]), poly([[1, X2], [a * b, '']]), poly([[1, X2], [-(a + b), X], [a * b, '']]), poly([[1, X2], [a + b, X], [-a * b, '']])],
        exp: `FOIL: ${X2} + ${neg(b)}${X} + ${neg(a)}${X} + (${neg(a)})(${neg(b)}) = ${poly([[1, X2], [a + b, X], [a * b, '']])}.`,
      };
    },
    medium() {
      if (U.rand() < 0.5) {
        const p = int(2, 5), q = int(1, 9);
        const px = poly([[p, X]]);
        return {
          stem: `Which expression is equivalent to ${poly([[p * p, X2], [-q * q, '']])}?`,
          ans: `(${px} ${MINUS} ${q})(${px} + ${q})`, val: null, mcqOnly: true,
          dis: [`(${px} ${MINUS} ${q})<sup>2</sup>`, `(${px} + ${q})<sup>2</sup>`, `(${poly([[p * p, X]])} ${MINUS} ${q})(${X} + ${q})`],
          exp: `This is a difference of squares: (${px})<sup>2</sup> ${MINUS} ${q}<sup>2</sup> = (${px} ${MINUS} ${q})(${px} + ${q}).`,
        };
      }
      const p = int(2, 6), q = nz(-7, 7), r = int(1, 5), s = nz(-7, 7), B = p * s + q * r;
      return {
        stem: `The expression (${poly([[p, X], [q, '']])})(${poly([[r, X], [s, '']])}) is equivalent to <i>a</i>${X2} + <i>b</i>${X} + <i>c</i>, where <i>a</i>, <i>b</i>, and <i>c</i> are constants. What is the value of <i>b</i>?`,
        ans: neg(B), val: B,
        dis: [neg(p * r), neg(q * s), neg(p * s - q * r), neg(p * s)],
        exp: `The ${X}-terms come from the outer and inner products: ${neg(p)}·${neg(s)} + ${neg(q)}·${neg(r)} = ${neg(p * s)} + ${q * r < 0 ? `(${neg(q * r)})` : neg(q * r)} = ${neg(B)}.`,
      };
    },
    hard() {
      let a, b;
      do { a = nz(-8, 8); b = nz(-8, 8); } while (a === b || a + b === 0);
      const den = `${binom(a)}${binom(b)}`;
      return {
        stem: `Which of the following is equivalent to ${frHtml(1, poly([[1, X], [a, '']]))} + ${frHtml(1, poly([[1, X], [b, '']]))}, for ${X} &gt; ${neg(Math.max(-a, -b))}?`,
        ans: frHtml(poly([[2, X], [a + b, '']]), den), val: null, mcqOnly: true,
        dis: [frHtml(2, poly([[2, X], [a + b, '']])), frHtml(2, den), frHtml(neg(a + b), den), frHtml(poly([[2, X], [a * b, '']]), den)],
        exp: `Use the common denominator ${den}: ${frHtml(binom(b) + ' + ' + binom(a), den)} = ${frHtml(poly([[2, X], [a + b, '']]), den)}.`,
      };
    },
  };

  G.nleq = {
    easy() {
      const n = int(2, 12), c = nz(-20, 20);
      return {
        stem: `What is the positive solution to the equation ${X2}${signed(c)} = ${neg(n * n + c)}?`,
        ans: num(n), val: n,
        dis: [num(n * n), num(Math.round(((n * n) / 2) * 100) / 100), num(n + abs(c)), num(2 * n)],
        exp: `${X2} = ${neg(n * n + c)} ${c < 0 ? '+' : MINUS} ${abs(c)} = ${n * n}, so ${X} = ±${n}. The positive solution is ${n}.`,
      };
    },
    medium() {
      const r1 = -int(1, 9), r2 = int(1, 9), b = -(r1 + r2), c = r1 * r2;
      const eq = `${poly([[1, X2], [b, X], [c, '']])} = 0`;
      if (U.rand() < 0.5) {
        return {
          stem: `What is the positive solution to the equation ${eq}?`,
          ans: num(r2), val: r2,
          dis: [num(-r1), num(abs(c)), num(abs(b) + 1), num(r2 + 1)],
          exp: `Factor: ${binom(-r1)}${binom(-r2)} = 0, so ${X} = ${neg(r1)} or ${X} = ${r2}. The positive solution is ${r2}.`,
        };
      }
      return {
        stem: `What is the sum of the solutions to the equation ${eq}?`,
        ans: neg(r1 + r2), val: r1 + r2,
        dis: [neg(b), neg(c), neg(-c), neg(r2 - r1)],
        exp: `Factor: ${binom(-r1)}${binom(-r2)} = 0, so the solutions are ${neg(r1)} and ${r2}. Their sum is ${neg(r1 + r2)} (equivalently, ${MINUS}<i>b</i>/<i>a</i>).`,
      };
    },
    hard() {
      if (U.rand() < 0.5) {
        const t = int(2, 9), b = 2 * t;
        return {
          stem: `In the equation ${X2} ${MINUS} ${b}${X} + <i>k</i> = 0, <i>k</i> is a constant. If the equation has exactly one real solution, what is the value of <i>k</i>?`,
          ans: num(t * t), val: t * t,
          dis: [num(b * b), num(b), num(-t * t), num(t)],
          exp: `Exactly one real solution means the discriminant is zero: (${MINUS}${b})<sup>2</sup> ${MINUS} 4(1)(<i>k</i>) = 0 → ${b * b} = 4<i>k</i> → <i>k</i> = ${t * t}.`,
        };
      }
      let r1, r2; do { r1 = nz(-7, 7); r2 = nz(-7, 7); } while (r1 === r2);
      const s = r1 + r2, p = r1 * r2;
      return {
        stem: `If <i>a</i> and <i>b</i> are the two solutions to ${poly([[1, X2], [-s, X], [p, '']])} = 0, what is the value of <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup>?`,
        ans: num(r1 * r1 + r2 * r2), val: r1 * r1 + r2 * r2,
        dis: [num(s * s), num(s * s + 2 * p), num(p * p), num(s * s + p)],
        exp: `<i>a</i> + <i>b</i> = ${neg(s)} and <i>ab</i> = ${neg(p)}. So <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup> = (<i>a</i> + <i>b</i>)<sup>2</sup> ${MINUS} 2<i>ab</i> = ${s * s} ${MINUS} ${p < 0 ? `(${neg(2 * p)})` : 2 * p} = ${r1 * r1 + r2 * r2}. (The solutions are ${neg(r1)} and ${neg(r2)}.)`,
      };
    },
  };

  G.nlf = {
    easy() {
      const a = nz(-4, 5), c = int(-10, 10), k = nz(-4, 4), ans = a * k * k + c;
      return {
        stem: `The function <i>g</i> is defined by ${fx('g')} = ${poly([[a, X2], [c, '']])}. What is the value of ${fx('g', neg(k))}?`,
        ans: neg(ans), val: ans,
        dis: [neg(2 * a * k + c), neg(a * a * k * k + c), neg(a * k * k - c), neg(-a * k * k + c)],
        exp: `${fx('g', neg(k))} = ${neg(a)}(${neg(k)})<sup>2</sup>${signed(c)} = ${neg(a)}(${k * k})${signed(c)} = ${neg(ans)}.`,
      };
    },
    medium() {
      if (U.rand() < 0.5) {
        const V0 = int(2, 40) * 1000, p = pick([5, 8, 10, 12, 15, 20, 25]);
        const keep = num((100 - p) / 100), grow = num((100 + p) / 100), pd = num(p / 100);
        return {
          stem: `The value of a machine is $${num(V0)} when it is purchased, and the value decreases by ${p}% each year. Which function gives the value <i>V</i>, in dollars, of the machine <i>t</i> years after purchase?`,
          ans: `<i>V</i>(<i>t</i>) = ${num(V0)}(${keep})<sup><i>t</i></sup>`, val: null, mcqOnly: true,
          dis: [`<i>V</i>(<i>t</i>) = ${num(V0)}(${pd})<sup><i>t</i></sup>`, `<i>V</i>(<i>t</i>) = ${num(V0)}(${grow})<sup><i>t</i></sup>`, `<i>V</i>(<i>t</i>) = ${num(V0)} ${MINUS} ${pd}<i>t</i>`],
          exp: `A decrease of ${p}% each year means ${100 - p}% of the value remains, so the value is multiplied by ${keep} every year: <i>V</i>(<i>t</i>) = ${num(V0)}(${keep})<sup><i>t</i></sup>.`,
        };
      }
      const a = int(2, 6), b = int(2, 3), k = int(2, 4), ans = a * b ** k;
      return {
        stem: `The function <i>h</i> is defined by ${fx('h')} = ${a}(${b})<sup>${X}</sup>. What is the value of ${fx('h', k)}?`,
        ans: num(ans), val: ans,
        dis: [num(a * b * k), num((a * b) ** k), num(a * b ** (k - 1)), num(a + b ** k)],
        exp: `${fx('h', k)} = ${a}(${b})<sup>${k}</sup> = ${a} · ${b ** k} = ${ans}.`,
      };
    },
    hard() {
      if (U.rand() < 0.5) {
        const t = nz(-6, 6), m = int(-10, 10), c = m + t * t;
        return {
          stem: `The function <i>g</i> is defined by ${fx('g')} = ${poly([[1, X2], [2 * t, X]])} + <i>c</i>, where <i>c</i> is a constant. If the minimum value of <i>g</i> is ${neg(m)}, what is the value of <i>c</i>?`,
          ans: neg(c), val: c,
          dis: [neg(m - t * t), neg(m), neg(t * t), neg(m + 4 * t * t)],
          exp: `Complete the square: ${fx('g')} = ${binom(t)}<sup>2</sup> + (<i>c</i> ${MINUS} ${t * t}). The minimum is <i>c</i> ${MINUS} ${t * t} = ${neg(m)}, so <i>c</i> = ${neg(c)}.`,
        };
      }
      let h, k; do { h = int(-8, 8); k = int(-8, 8); } while (h === k);
      const a = nz(-3, 3);
      return {
        stem: `The function <i>f</i> is defined by ${fx()} = ${a === 1 ? '' : a === -1 ? MINUS : neg(a)}${binom(-h)}${binom(-k)}. For what value of ${X} does <i>f</i> reach its ${a > 0 ? 'minimum' : 'maximum'} value?`,
        ans: fr(h + k, 2), val: (h + k) / 2,
        dis: [fr(h - k, 2), fr(-(h + k), 2), neg(h + k), neg(a * h * k)],
        exp: `The zeros are ${X} = ${neg(h)} and ${X} = ${neg(k)}. A parabola's vertex lies halfway between its zeros: (${neg(h)} + ${k < 0 ? `(${neg(k)})` : neg(k)}) / 2 = ${fr(h + k, 2)}.`,
      };
    },
  };

  // ---------- Problem Solving & Data Analysis ----------
  G.ratio = {
    easy() {
      const items = pick([['notebooks', 'notebook'], ['pens', 'pen'], ['tickets', 'ticket'], ['bottles of water', 'bottle']]);
      const u = int(2, 15), n = int(2, 8); let m; do { m = int(3, 15); } while (m === n);
      const C = u * n;
      return {
        stem: `If ${n} ${items[0]} cost $${C}, how many dollars do ${m} ${items[0]} cost at the same price per ${items[1]}?`,
        ans: num(u * m), val: u * m,
        dis: [num(C + m), num(u * (m + n)), num(u * m + u), num(m * n)],
        exp: `Price per ${items[1]} = ${C} ÷ ${n} = $${u}. So ${m} cost ${m} × ${u} = $${u * m}.`,
      };
    },
    medium() {
      const k = int(1, 6), v = 15 * k, fps = 22 * k;
      return {
        stem: `A cyclist rides at a constant speed of ${v} miles per hour. What is this speed in feet per second? (1 mile = 5,280 feet)`,
        ans: num(fps), val: fps,
        dis: [num(v * 88), num(Math.round(((v * 3600) / 5280) * 100) / 100), num(v * 5280), num(fps * 2)],
        exp: `${v} mi/h × 5,280 ft/mi ÷ 3,600 s/h = ${num(v * 5280)} ÷ 3,600 = ${fps} ft/s.`,
      };
    },
    hard() {
      let a, b; do { a = int(2, 7); b = int(2, 7); } while (a === b || gcd(a, b) !== 1);
      const n = int(3, 12), k = int(2, 20), red = a * n, blue = b * n, g = gcd(red, blue + k);
      const p = red / g, q = (blue + k) / g;
      return {
        stem: `In a box of marbles, the ratio of red marbles to blue marbles is ${a} to ${b}. After ${k} more blue marbles are added, the ratio of red marbles to blue marbles becomes ${p} to ${q}. How many red marbles are in the box?`,
        ans: num(red), val: red,
        dis: [num(blue), num(red + k), num(n), num(blue + k)],
        exp: `Let red = ${a}<i>n</i> and blue = ${b}<i>n</i>. Then ${a}<i>n</i> / (${b}<i>n</i> + ${k}) = ${p}/${q} → ${a * q}<i>n</i> = ${p * b}<i>n</i> + ${p * k} → <i>n</i> = ${n}. Red marbles = ${a}(${n}) = ${red}.`,
      };
    },
  };

  G.pct = {
    easy() {
      const p = pick([10, 15, 20, 25, 30, 40, 60, 75, 120, 150]), N = int(2, 30) * 20, ans = (p * N) / 100;
      return {
        stem: `What is ${p}% of ${num(N)}?`,
        ans: num(ans), val: ans,
        dis: [num(N / p), num(ans * 10), num(N - ans), num(ans + p)],
        exp: `${p}% of ${num(N)} = ${num(p / 100)} × ${num(N)} = ${num(ans)}.`,
      };
    },
    medium() {
      const a = pick([10, 20, 25, 50]), b = pick([10, 20, 25, 40]), P = int(2, 20) * 40;
      const ans = Math.round(P * (1 + a / 100) * (1 - b / 100) * 100) / 100;
      return {
        stem: `The price of a jacket was $${num(P)}. The price was increased by ${a}%, and then the new price was decreased by ${b}%. What is the final price, in dollars?`,
        ans: num(ans), val: ans,
        dis: [num(Math.round(P * (1 + (a - b) / 100) * 100) / 100), num(P * (1 + a / 100)), num(P * (1 - b / 100)), num(ans + 10)],
        exp: `Percent changes multiply: ${num(P)} × ${num(1 + a / 100)} × ${num(1 - b / 100)} = ${num(ans)}. (Simply adding the percents gives the wrong answer.)`,
      };
    },
    hard() {
      if (U.rand() < 0.5) {
        const O = int(1, 9) * 100, d = pick([15, 20, 25, 30, 40]), F = Math.round(O * (1 - d / 100) * 0.9 * 100) / 100;
        return {
          stem: `A store reduces the price of a bicycle by ${d}%. A customer then uses a coupon for an additional 10% off the reduced price and pays $${num(F)}, before tax. What was the original price of the bicycle, in dollars?`,
          ans: num(O), val: O,
          dis: [num(Math.round(F * (1 + (d + 10) / 100) * 100) / 100), num(Math.round((F / (1 - (d + 10) / 100)) * 100) / 100), num(Math.round((F / (1 - d / 100)) * 100) / 100)],
          exp: `Final = original × ${num(1 - d / 100)} × 0.9 = original × ${num((1 - d / 100) * 0.9)}. Original = ${num(F)} ÷ ${num((1 - d / 100) * 0.9)} = $${num(O)}.`,
        };
      }
      const p = pick([10, 20, 25, 40, 50]), q = pick([10, 20, 25, 40, 50]);
      const ans = Math.round(((100 + p) * (100 - q)) / 100 * 100) / 100;
      return {
        stem: `The number <i>a</i> is ${p}% greater than the number <i>b</i>, and <i>b</i> is ${q}% less than the positive number <i>c</i>. The number <i>a</i> is what percent of <i>c</i>?`,
        ans: num(ans), val: ans,
        dis: [num(100 + p - q), num(100 + p + q), num(Math.round(((100 - p) * (100 + q)) / 100 * 100) / 100)],
        exp: `<i>b</i> = ${num(1 - q / 100)}<i>c</i> and <i>a</i> = ${num(1 + p / 100)}<i>b</i> = ${num(1 + p / 100)} × ${num(1 - q / 100)}<i>c</i> = ${num(ans / 100)}<i>c</i>, which is ${num(ans)}% of <i>c</i>.`,
      };
    },
  };

  const listStr = (arr) => arr.map(num).join(', ');
  const median = (arr) => { const s = arr.slice().sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

  G.stats = {
    easy() {
      const v = Array.from({ length: 5 }, () => int(2, 30)), sum = v.reduce((a, b) => a + b, 0);
      v[4] += (5 - (sum % 5)) % 5;
      const mean = v.reduce((a, b) => a + b, 0) / 5;
      return {
        stem: `What is the mean of the data set ${listStr(v)}?`,
        ans: num(mean), val: mean,
        dis: [num(median(v)), num(Math.max(...v) - Math.min(...v)), num(mean + 1), num(mean - 2)],
        exp: `Sum = ${v.reduce((a, b) => a + b, 0)}. Mean = ${v.reduce((a, b) => a + b, 0)} ÷ 5 = ${num(mean)}.`,
      };
    },
    medium() {
      const v = Array.from({ length: 5 }, () => int(10, 60)), s0 = v.reduce((a, b) => a + b, 0);
      v[4] += (5 - (s0 % 5)) % 5;
      const total = v.reduce((a, b) => a + b, 0), mean = total / 5, known = v.slice(0, 4), sum4 = total - v[4];
      return {
        stem: `The mean of five numbers is ${mean}. Four of the numbers are ${listStr(known)}. What is the fifth number?`,
        ans: num(v[4]), val: v[4],
        dis: [num(mean), num(Math.round(sum4 / 4)), num(v[4] + 5), num(total)],
        exp: `The five numbers sum to 5 × ${mean} = ${total}. The four known numbers sum to ${sum4}, so the fifth is ${total} ${MINUS} ${sum4} = ${v[4]}.`,
      };
    },
    hard() {
      if (U.rand() < 0.5) {
        const n = int(6, 12), m2 = int(10, 40), m = m2 + nz(-3, 4), v = n * m - (n - 1) * m2;
        if (v <= 0) throw new Error('retry');
        return {
          stem: `The mean of a list of ${n} numbers is ${m}. When one number is removed from the list, the mean of the remaining numbers is ${m2}. What number was removed?`,
          ans: num(v), val: v,
          dis: [num(n * (m - m2)), num(m + m2), num(abs(m - m2)), num(v + m2)],
          exp: `Original total = ${n} × ${m} = ${n * m}. New total = ${n - 1} × ${m2} = ${(n - 1) * m2}. Removed number = ${n * m} ${MINUS} ${(n - 1) * m2} = ${v}.`,
        };
      }
      const vals = [1, 2, 3, 4, 5], f = vals.map(() => int(1, 8)), N = f.reduce((a, b) => a + b, 0);
      const data = []; vals.forEach((x, i) => { for (let j = 0; j < f[i]; j++) data.push(x); });
      const med = median(data), mean = data.reduce((a, b) => a + b, 0) / N;
      const mode = vals[f.indexOf(Math.max(...f))];
      const table = `<table class="qtable"><tr><th>Value</th>${vals.map((x) => `<td>${x}</td>`).join('')}</tr><tr><th>Frequency</th>${f.map((x) => `<td>${x}</td>`).join('')}</tr></table>`;
      return {
        stem: U.rand() < 0.5 ? `${table}The frequency table above summarizes a data set of ${N} values. What is the median of the data set?` : `${FIG.dotplot({ values: vals, freq: f, label: 'Value' })}The dot plot above shows a data set of ${N} values. What is the median of the data set?`,
        ans: num(med), val: med,
        dis: [num(Math.round(mean * 100) / 100), num(mode), num(3), num(med + 0.5), num(N / 2)],
        exp: `There are ${N} values, so the median is ${N % 2 ? `the ${(N + 1) / 2}th value` : `the average of the ${N / 2}th and ${N / 2 + 1}th values`} in order. Counting through the cumulative frequencies (${f.map((_, i) => f.slice(0, i + 1).reduce((a, b) => a + b, 0)).join(', ')}) gives a median of ${num(med)}.`,
      };
    },
  };

  G.prob = {
    _table() {
      const ctx = pick([
        { rows: ['Juniors', 'Seniors'], cols: ['Online', 'In person'], who: 'student', q: 'prefers studying' },
        { rows: ['Group A', 'Group B'], cols: ['Improved', 'Did not improve'], who: 'participant', q: 'result' },
        { rows: ['Morning', 'Evening'], cols: ['Passed', 'Did not pass'], who: 'test taker', q: 'class time' },
      ]);
      const c = [[int(5, 40), int(5, 40)], [int(5, 40), int(5, 40)]];
      const rt = [c[0][0] + c[0][1], c[1][0] + c[1][1]], ct = [c[0][0] + c[1][0], c[0][1] + c[1][1]], T = rt[0] + rt[1];
      const html = `<table class="qtable"><tr><th></th><th>${ctx.cols[0]}</th><th>${ctx.cols[1]}</th><th>Total</th></tr>
        <tr><th>${ctx.rows[0]}</th><td>${c[0][0]}</td><td>${c[0][1]}</td><td>${rt[0]}</td></tr>
        <tr><th>${ctx.rows[1]}</th><td>${c[1][0]}</td><td>${c[1][1]}</td><td>${rt[1]}</td></tr>
        <tr><th>Total</th><td>${ct[0]}</td><td>${ct[1]}</td><td>${T}</td></tr></table>`;
      return { ctx, c, rt, ct, T, html };
    },
    easy() {
      const t = G.prob._table(), i = int(0, 1), j = int(0, 1), cell = t.c[i][j];
      return {
        stem: `${t.html}The table above summarizes ${t.T} people. If one person is selected at random, what is the probability that the person is in the “${t.ctx.rows[i]}” row and the “${t.ctx.cols[j]}” column?`,
        ans: fr(cell, t.T), val: cell / t.T,
        dis: [fr(cell, t.rt[i]), fr(cell, t.ct[j]), fr(t.rt[i], t.T), fr(t.ct[j], t.T)],
        exp: `There are ${cell} people in that cell out of ${t.T} total, so the probability is ${fr(cell, t.T)}.`,
      };
    },
    medium() {
      const t = G.prob._table(), i = int(0, 1), j = int(0, 1), cell = t.c[i][j];
      return {
        stem: `${t.html}Based on the table above, if a person in the “${t.ctx.cols[j]}” column is selected at random, what is the probability that the person is in the “${t.ctx.rows[i]}” row?`,
        ans: fr(cell, t.ct[j]), val: cell / t.ct[j],
        dis: [fr(cell, t.rt[i]), fr(cell, t.T), fr(t.c[1 - i][j], t.ct[j]), fr(t.ct[j], t.T)],
        exp: `Only the ${t.ct[j]} people in the “${t.ctx.cols[j]}” column are considered. Of these, ${cell} are in the “${t.ctx.rows[i]}” row: ${fr(cell, t.ct[j])}.`,
      };
    },
    hard() {
      const r = int(3, 9), b = int(3, 9), n = r + b;
      if (U.rand() < 0.5) {
        return {
          stem: `A bag contains ${r} red marbles and ${b} blue marbles. Two marbles are drawn at random, one after the other, without replacement. What is the probability that both marbles are red?`,
          ans: fr(r * (r - 1), n * (n - 1)), val: (r * (r - 1)) / (n * (n - 1)),
          dis: [fr(r * r, n * n), fr(r, n), fr(r * (r - 1), n * n), fr(r - 1, n - 1)],
          exp: `P(first red) = ${r}/${n}. After removing a red marble, P(second red) = ${r - 1}/${n - 1}. Multiply: ${fr(r * (r - 1), n * (n - 1))}.`,
        };
      }
      return {
        stem: `A bag contains ${r} red marbles and ${b} blue marbles. Two marbles are drawn at random without replacement. What is the probability that one marble is red and the other is blue?`,
        ans: fr(2 * r * b, n * (n - 1)), val: (2 * r * b) / (n * (n - 1)),
        dis: [fr(r * b, n * (n - 1)), fr(2 * r * b, n * n), fr(r * b, n * n), fr(1, 2)],
        exp: `Red then blue: (${r}/${n})(${b}/${n - 1}). Blue then red: (${b}/${n})(${r}/${n - 1}). Total = 2 · ${r * b}/${n * (n - 1)} = ${fr(2 * r * b, n * (n - 1))}.`,
      };
    },
  };

  // ---------- Geometry & Trigonometry ----------
  G.area = {
    easy() {
      const l = int(4, 20), w = int(2, l - 1), P = 2 * (l + w);
      return {
        stem: `A rectangle has a perimeter of ${P} centimeters and a length of ${l} centimeters. What is the area of the rectangle, in square centimeters?`,
        ans: num(l * w), val: l * w,
        dis: [num(l * (P - l)), num((l * w) / 2), num(P * l), num(l * (w + 1))],
        exp: `2(${l} + <i>w</i>) = ${P} → <i>w</i> = ${w}. Area = ${l} × ${w} = ${l * w}.`,
      };
    },
    medium() {
      if (U.rand() < 0.5) {
        const r = int(2, 6), h = int(2, 10);
        return {
          stem: `A right circular cylinder has a radius of ${r} inches and a height of ${h} inches. What is the volume of the cylinder, in cubic inches?`,
          ans: `${r * r * h}π`, val: null, mcqOnly: true,
          dis: [`${2 * r * h}π`, `${r * h}π`, `${2 * r * r * h}π`, `${r * r + h}π`],
          exp: `<i>V</i> = π<i>r</i><sup>2</sup><i>h</i> = π(${r})<sup>2</sup>(${h}) = ${r * r * h}π.`,
        };
      }
      const a = int(2, 9), b = int(2, 9), h = int(2, 12), V = a * b * h;
      return {
        stem: `A right rectangular prism has a volume of ${V} cubic meters. Its length is ${a} meters and its width is ${b} meters. What is its height, in meters?`,
        ans: num(h), val: h,
        dis: [num(V - a - b), num(V / a), num(h + 2), num(a * b)],
        exp: `<i>V</i> = <i>lwh</i> → ${V} = ${a}(${b})<i>h</i> → <i>h</i> = ${V} ÷ ${a * b} = ${h}.`,
      };
    },
    hard() {
      const v = int(0, 2);
      if (v === 0) {
        const s = int(2, 9), S = 6 * s * s;
        return {
          stem: `The surface area of a cube is ${S} square units. What is the volume of the cube, in cubic units?`,
          ans: num(s ** 3), val: s ** 3,
          dis: [num(s * s), num(S / 6 * s * 6), num(S * s), num(s ** 3 / 6)],
          exp: `6<i>s</i><sup>2</sup> = ${S} → <i>s</i><sup>2</sup> = ${s * s} → <i>s</i> = ${s}. Volume = ${s}<sup>3</sup> = ${s ** 3}.`,
        };
      }
      if (v === 1) {
        const r = pick([3, 6]), V = (4 * r ** 3) / 3;
        return {
          stem: `A sphere has a volume of ${V}π cubic centimeters. What is the radius of the sphere, in centimeters?`,
          ans: num(r), val: r,
          dis: [num(r * 2), num(Math.round(Math.cbrt(V) * 100) / 100), num(r * r), num(r + 3)],
          exp: `(4/3)π<i>r</i><sup>3</sup> = ${V}π → <i>r</i><sup>3</sup> = ${V} × 3/4 = ${r ** 3} → <i>r</i> = ${r}.`,
        };
      }
      const V = int(2, 15) * 10, k = int(2, 4);
      return {
        stem: `A right rectangular prism has a volume of ${V} cubic feet. A second prism is made by multiplying the length, the width, and the height of the first prism by ${k}. What is the volume of the second prism, in cubic feet?`,
        ans: num(V * k ** 3), val: V * k ** 3,
        dis: [num(V * k), num(V * k * k), num(3 * V * k), num(V + k ** 3)],
        exp: `Scaling every dimension by ${k} scales the volume by ${k}<sup>3</sup> = ${k ** 3}. New volume = ${V} × ${k ** 3} = ${V * k ** 3}.`,
      };
    },
  };

  G.angles = {
    easy() {
      const a = int(20, 160);
      return {
        stem: `Two lines intersect at a point. One of the angles formed measures ${a}°. What is the measure, in degrees, of an angle adjacent to it?`,
        ans: num(180 - a), val: 180 - a,
        dis: [num(a), num(360 - a), num(abs(90 - a)), num(180 + a)],
        exp: `Adjacent angles formed by two intersecting lines are supplementary: 180 ${MINUS} ${a} = ${180 - a}.`,
      };
    },
    medium() {
      let x, p, q;
      do { p = int(-20, 30); q = int(-20, 30); x = (180 - p + q) / 6; } while (!Number.isInteger(x) || x <= 0 || 2 * x + p <= 0 || 3 * x - q <= 0);
      return {
        stem: `The measures of the three angles of a triangle are ${X}°, (${poly([[2, X], [p, '']])})°, and (${poly([[3, X], [-q, '']])})°. What is the value of ${X}?`,
        ans: num(x), val: x,
        dis: [num(30), num(2 * x + p), num(3 * x - q), num(x + 5)],
        exp: `The angles sum to 180: ${X} + ${poly([[2, X], [p, '']])} + ${poly([[3, X], [-q, '']])} = 180 → ${poly([[6, X], [p - q, '']])} = 180 → ${X} = ${x}.`,
      };
    },
    hard() {
      const p = int(2, 8), q = int(2, 10), t = int(1, 4), r = p * t, BC = t * (p + q);
      return {
        stem: `${FIG.parallelTriangle({ AD: p, DB: q, DE: r })}In triangle <i>ABC</i> above, point <i>D</i> lies on side <i>AB</i> and point <i>E</i> lies on side <i>AC</i>, with segment <i>DE</i> parallel to segment <i>BC</i>. If <i>AD</i> = ${p}, <i>DB</i> = ${q}, and <i>DE</i> = ${r}, what is the length of <i>BC</i>?`,
        ans: num(BC), val: BC,
        dis: [fr(r * q, p), num(r + q), fr(r * (p + q), q), num(BC + p)],
        exp: `Because <i>DE</i> ∥ <i>BC</i>, triangles <i>ADE</i> and <i>ABC</i> are similar. <i>AB</i> = ${p + q}, so <i>BC</i>/<i>DE</i> = ${p + q}/${p} → <i>BC</i> = ${r} × ${p + q}/${p} = ${BC}.`,
      };
    },
  };

  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  G.trig = {
    easy() {
      const [a0, b0, c0] = pick(TRIPLES), k = a0 > 10 ? 1 : int(1, 3), a = a0 * k, b = b0 * k, c = c0 * k;
      if (U.rand() < 0.5) {
        return {
          stem: `A right triangle has legs of length ${a} and ${b}. What is the length of the hypotenuse?`,
          ans: num(c), val: c,
          dis: [num(a + b), num(c + 1), num(Math.round(Math.sqrt(b * b - a * a) * 100) / 100), num((a + b) / 2)],
          exp: `<i>c</i><sup>2</sup> = ${a}<sup>2</sup> + ${b}<sup>2</sup> = ${a * a + b * b}, so <i>c</i> = ${c}.`,
        };
      }
      return {
        stem: `A right triangle has a hypotenuse of length ${c} and one leg of length ${a}. What is the length of the other leg?`,
        ans: num(b), val: b,
        dis: [num(c - a), num(c + a), num(b + 1), num(Math.round(Math.sqrt(c * c + a * a) * 100) / 100)],
        exp: `${a}<sup>2</sup> + <i>b</i><sup>2</sup> = ${c}<sup>2</sup> → <i>b</i><sup>2</sup> = ${c * c - a * a} → <i>b</i> = ${b}.`,
      };
    },
    medium() {
      const [o, a, h] = pick(TRIPLES), fn = pick(['sin', 'cos', 'tan']);
      const vals = { sin: [o, h], cos: [a, h], tan: [o, a] }, [n, d] = vals[fn];
      return {
        stem: `${FIG.rightTriangle({ opp: o, adj: a, labels: { opp: o, adj: a, hyp: h } })}In right triangle <i>ABC</i> shown, angle <i>C</i> is a right angle, <i>BC</i> = ${o}, <i>AC</i> = ${a}, and <i>AB</i> = ${h}. What is the value of ${fn}(<i>A</i>)?`,
        ans: fr(n, d), val: n / d,
        dis: ['sin', 'cos', 'tan'].filter((g) => g !== fn).map((g) => fr(vals[g][0], vals[g][1])).concat([fr(d, n), fr(a, o)]),
        exp: `Relative to angle <i>A</i>: opposite = <i>BC</i> = ${o}, adjacent = <i>AC</i> = ${a}, hypotenuse = <i>AB</i> = ${h}. So ${fn}(<i>A</i>) = ${fr(n, d)}.`,
      };
    },
    hard() {
      const v = int(0, 2);
      if (v === 0) {
        const [o, a, h] = pick(TRIPLES);
        return {
          stem: `In right triangle <i>ABC</i>, angle <i>C</i> is a right angle and cos(<i>A</i>) = ${fr(a, h)}. What is the value of tan(<i>B</i>)?`,
          ans: fr(a, o), val: a / o,
          dis: [fr(o, a), fr(o, h), fr(a, h), fr(h, o)],
          exp: `Let <i>AC</i> = ${a} and <i>AB</i> = ${h}, so <i>BC</i> = √(${h * h} ${MINUS} ${a * a}) = ${o}. For angle <i>B</i>, opposite = <i>AC</i> = ${a} and adjacent = <i>BC</i> = ${o}: tan(<i>B</i>) = ${fr(a, o)}.`,
        };
      }
      if (v === 1) {
        let p, q, x;
        do { p = int(2, 4); q = int(2, 5); x = int(5, 20); } while (p * x + q * x >= 90 || (90 - p * x - q * x) <= 0);
        const c1 = int(1, 15), c2 = 90 - p * x - q * x - c1;
        return {
          stem: `In a right triangle, the two acute angles measure (${poly([[p, X], [c1, '']])})° and (${poly([[q, X], [c2, '']])})°. Equivalently, sin(${poly([[p, X], [c1, '']])})° = cos(${poly([[q, X], [c2, '']])})°. What is the value of ${X}?`,
          ans: num(x), val: x,
          dis: [num(x + 5), num(Math.round(((90 - c1 - c2) / p) * 100) / 100), num(90 - x), num(2 * x)],
          exp: `sin(θ) = cos(90° ${MINUS} θ), so the two angles are complementary: ${poly([[p + q, X], [c1 + c2, '']])} = 90 → ${X} = ${x}.`,
        };
      }
      const s = int(2, 9);
      return {
        stem: `In a 30°-60°-90° triangle, the hypotenuse has length ${2 * s}. What is the length of the longer leg?`,
        ans: `${s}√3`, val: null, mcqOnly: true,
        dis: [`${s}`, `${s}√2`, `${2 * s}√3`, `${s * 3}`],
        exp: `The sides are in the ratio 1 : √3 : 2. With hypotenuse ${2 * s}, the short leg is ${s} and the long leg is ${s}√3.`,
      };
    },
  };

  G.circ = {
    easy() {
      const r = int(2, 12), area = U.rand() < 0.5;
      return {
        stem: `A circle has a radius of ${r} units. What is the ${area ? 'area' : 'circumference'} of the circle?`,
        ans: `${area ? r * r : 2 * r}π`, val: null, mcqOnly: true,
        dis: area ? [`${2 * r}π`, `${r}π`, `${4 * r * r}π`] : [`${r * r}π`, `${r}π`, `${4 * r}π`],
        exp: area ? `<i>A</i> = π<i>r</i><sup>2</sup> = ${r * r}π.` : `<i>C</i> = 2π<i>r</i> = ${2 * r}π.`,
      };
    },
    medium() {
      if (U.rand() < 0.5) {
        const th = pick([30, 45, 60, 72, 90, 120, 135, 150, 240]), r = int(2, 12);
        const coef = fr(th * r, 180);
        return {
          stem: `${FIG.circleAngle({ theta: th, r })}In the circle above with center <i>O</i> and radius ${r}, the central angle measures ${th}°. What is the length of the arc intercepted by this angle?`,
          ans: `${coef}π`, val: null, mcqOnly: true,
          dis: [`${fr(th * r * r, 360)}π`, `${fr(th * r, 360)}π`, `${fr(th, 180)}π`, `${fr(2 * th * r, 180)}π`],
          exp: `Arc length = (${th}/360) × 2π(${r}) = ${coef}π.`,
        };
      }
      const h = int(-8, 8), k = int(-8, 8), r = int(2, 10);
      return {
        stem: `The equation of a circle in the ${X}${Y}-plane is ${binom(-h)}<sup>2</sup> + ${binom(-k, Y)}<sup>2</sup> = ${r * r}. What is the radius of the circle?`,
        ans: num(r), val: r,
        dis: [num(r * r), num(abs(h) + abs(k) || r + 2), num(r * 2), num(Math.round((r * r) / 2 * 100) / 100)],
        exp: `The standard form is (${X} ${MINUS} <i>h</i>)<sup>2</sup> + (${Y} ${MINUS} <i>k</i>)<sup>2</sup> = <i>r</i><sup>2</sup>. Here <i>r</i><sup>2</sup> = ${r * r}, so <i>r</i> = ${r}.`,
      };
    },
    hard() {
      const h = nz(-7, 7), k = nz(-7, 7), r = int(2, 10), D = -2 * h, E = -2 * k, F = h * h + k * k - r * r;
      return {
        stem: `The equation ${poly([[1, X2], [1, `${Y}<sup>2</sup>`], [D, X], [E, Y], [F, '']])} = 0 defines a circle in the ${X}${Y}-plane. What is the radius of the circle?`,
        ans: num(r), val: r,
        dis: [num(r * r), num(Math.round(Math.sqrt(abs(F)) * 100) / 100), num(abs(h) + abs(k)), num(r + 1)],
        exp: `Complete the square: ${binom(-h)}<sup>2</sup> + ${binom(-k, Y)}<sup>2</sup> = ${neg(-F)} + ${h * h} + ${k * k} = ${r * r}. So the radius is √${r * r} = ${r}.`,
      };
    },
  };

  // ============================ HAND-PICKED HARD QUESTIONS ============================
  const HANDPICKED = [
    { id: 'hp-alg-1', skill: 'lin1', type: 'grid', value: 7, ans: '7',
      stem: `2(3${X} ${MINUS} <i>k</i>) + 4${X} = 10${X} ${MINUS} 14<br>In the equation above, <i>k</i> is a constant. If the equation has infinitely many solutions, what is the value of <i>k</i>?`,
      exp: `The left side simplifies to 10${X} ${MINUS} 2<i>k</i>. For infinitely many solutions, ${MINUS}2<i>k</i> = ${MINUS}14, so <i>k</i> = 7.` },
    { id: 'hp-alg-2', skill: 'lin2', type: 'grid', value: -1, ans: `${MINUS}1`,
      stem: `In the ${X}${Y}-plane, line ℓ has equation 3${X} ${MINUS} 6${Y} = 12. Line <i>m</i> is perpendicular to line ℓ and passes through the ${Y}-intercept of line ℓ. What is the ${X}-coordinate of the ${X}-intercept of line <i>m</i>?`,
      exp: `ℓ: ${Y} = ½${X} ${MINUS} 2, so its slope is ½ and its ${Y}-intercept is (0, ${MINUS}2). Line <i>m</i> has slope ${MINUS}2: ${Y} = ${MINUS}2${X} ${MINUS} 2. Setting ${Y} = 0 gives ${X} = ${MINUS}1.` },
    { id: 'hp-alg-3', skill: 'sys', type: 'mcq', choices: [`${MINUS}5`, '5', `${MINUS}10`, '10'], answer: 0,
      stem: `${sys(`${Y} = 2${X} + <i>b</i>`, `4${X} ${MINUS} 2${Y} = 10`)}In the system above, <i>b</i> is a constant. For which value of <i>b</i> does the system have infinitely many solutions?`,
      exp: `Rewrite the second equation: ${MINUS}2${Y} = ${MINUS}4${X} + 10 → ${Y} = 2${X} ${MINUS} 5. The equations are identical when <i>b</i> = ${MINUS}5.` },
    { id: 'hp-adv-1', skill: 'nleq', type: 'grid', value: -32, ans: `${MINUS}32`,
      stem: `In the equation ${X2} + <i>b</i>${X} + 21 = 0, <i>b</i> is a negative constant. If the equation has two integer solutions, what is the sum of all possible values of <i>b</i>?`,
      exp: `The solutions multiply to 21 and add to ${MINUS}<i>b</i> &gt; 0, so both are positive: {1, 21} or {3, 7}. Then <i>b</i> = ${MINUS}22 or <i>b</i> = ${MINUS}10, and the sum is ${MINUS}32.` },
    { id: 'hp-adv-2', skill: 'nlf', type: 'grid', value: 3, ans: '3',
      stem: `The function <i>g</i> is defined by ${fx('g')} = ${frHtml(1, 9)}(3)<sup>2${X}</sup>. If ${fx('g', '<i>k</i>')} = 81, what is the value of <i>k</i>?`,
      exp: `${frHtml(1, 9)} · 3<sup>2<i>k</i></sup> = 81 → 3<sup>2<i>k</i></sup> = 729 = 3<sup>6</sup> → 2<i>k</i> = 6 → <i>k</i> = 3.` },
    { id: 'hp-adv-3', skill: 'nlf', type: 'grid', value: 3, ans: '3',
      stem: `${sys(`${Y} = ${X2} ${MINUS} 4${X} + 7`, `${Y} = <i>k</i>`)}In the system of equations above, <i>k</i> is a constant. For what value of <i>k</i> does the system have exactly one real solution?`,
      exp: `The horizontal line ${Y} = <i>k</i> touches the parabola once only at its vertex. The vertex is at ${X} = 2, where ${Y} = 4 ${MINUS} 8 + 7 = 3. So <i>k</i> = 3.` },
    { id: 'hp-adv-4', skill: 'equiv', type: 'grid', value: 4, ans: '4',
      stem: `<i>p</i>(${X}) = 2${X}<sup>3</sup> + <i>k</i>${X2} ${MINUS} 3${X} + 9<br>In the polynomial above, <i>k</i> is a constant. If ${X} + 3 is a factor of <i>p</i>(${X}), what is the value of <i>k</i>?`,
      exp: `By the factor theorem, <i>p</i>(${MINUS}3) = 0: 2(${MINUS}27) + 9<i>k</i> + 9 + 9 = 9<i>k</i> ${MINUS} 36 = 0, so <i>k</i> = 4.` },
    { id: 'hp-psda-1', skill: 'pct', type: 'grid', value: 20, ans: '20',
      stem: `The price of an item is increased by 25%. The new price is then decreased by <i>p</i>%, and the final price equals the original price. What is the value of <i>p</i>?`,
      exp: `1.25(1 ${MINUS} <i>p</i>/100) = 1 → 1 ${MINUS} <i>p</i>/100 = 0.8 → <i>p</i> = 20.` },
    { id: 'hp-psda-2', skill: 'stats', type: 'grid', value: 31, ans: '31',
      stem: `The mean of a data set of 8 numbers is 15. When the numbers 9 and <i>k</i> are added to the data set, the mean of the 10 numbers is 16. What is the value of <i>k</i>?`,
      exp: `Original sum = 8 × 15 = 120. New sum = 10 × 16 = 160. So 120 + 9 + <i>k</i> = 160 and <i>k</i> = 31.` },
    { id: 'hp-psda-3', skill: 'ratio', type: 'grid', value: 6, ans: '6',
      stem: `A 12-liter solution is 30% salt by volume. How many liters of pure water must be added so that the resulting solution is 20% salt?`,
      exp: `Salt = 0.3 × 12 = 3.6 liters, and it doesn't change. 3.6 / (12 + <i>w</i>) = 0.2 → 12 + <i>w</i> = 18 → <i>w</i> = 6.` },
    { id: 'hp-geo-1', skill: 'circ', type: 'mcq', choices: ['6π', '3π', '12π', '27π'], answer: 0,
      stem: `Points <i>A</i> and <i>B</i> lie on a circle with center <i>O</i> and radius 9. The measure of angle <i>AOB</i> is ${frHtml('2π', 3)} radians. What is the length of minor arc <i>AB</i>?`,
      exp: `Arc length = <i>r</i>θ = 9 · ${frHtml('2π', 3)} = 6π.` },
    { id: 'hp-geo-2', skill: 'trig', type: 'grid', value: 60, ans: '60',
      stem: `In right triangle <i>ABC</i>, angle <i>C</i> is a right angle, sin(<i>A</i>) = 0.6, and <i>AB</i> = 25. What is the perimeter of triangle <i>ABC</i>?`,
      exp: `<i>BC</i> = 0.6 × 25 = 15. Then <i>AC</i> = √(625 ${MINUS} 225) = 20. Perimeter = 15 + 20 + 25 = 60.` },
    { id: 'hp-geo-3', skill: 'angles', type: 'grid', value: 13, ans: '13',
      stem: `Two sides of a triangle have lengths 7 and 10. How many different integer lengths are possible for the third side?`,
      exp: `By the triangle inequality, 10 ${MINUS} 7 &lt; <i>s</i> &lt; 10 + 7, so 3 &lt; <i>s</i> &lt; 17. The integers 4 through 16 work: 13 values.` },
    { id: 'hp-geo-4', skill: 'trig', type: 'grid', value: 17, ans: '17',
      stem: `sin(2${X} + 10)° = cos(3${X} ${MINUS} 5)°<br>In the equation above, both angle measures are between 0° and 90°. What is the value of ${X}?`,
      exp: `sin θ = cos φ when θ + φ = 90°. So (2${X} + 10) + (3${X} ${MINUS} 5) = 90 → 5${X} = 85 → ${X} = 17.` },
  ].map((q) => {
    const sk = skillById[q.skill];
    return {
      id: q.id, source: 'handpicked', domain: sk.domain, skill: q.skill, difficulty: 'hard', type: q.type,
      stem: q.stem, choices: q.choices || null, answer: q.type === 'mcq' ? q.answer : null,
      value: q.type === 'grid' ? q.value : null, answerHtml: q.type === 'mcq' ? q.choices[q.answer] : q.ans, explanation: q.exp,
    };
  });

  // ============================ BUILDING QUESTIONS ============================
  let counter = 0;
  // Extra question variants registered by other files (see questions-extra.js).
  const EXTRA = {};
  function addVariant(skillId, difficulty, fn) {
    ((EXTRA[skillId] = EXTRA[skillId] || {})[difficulty] = EXTRA[skillId][difficulty] || []).push(fn);
  }
  /** Register a domain (e.g. a Reading & Writing domain). first = put it before the existing ones. */
  function addDomain(domain, first) { first ? DOMAINS.unshift(domain) : DOMAINS.push(domain); domainById[domain.id] = domain; }
  // Hand-written questions (Reading & Writing passages) live in a bank per skill instead of a generator.
  const BANK = {};
  function addBank(skillId, items) { (BANK[skillId] = BANK[skillId] || []).push(...items); }
  const bankItems = (skillId) => BANK[skillId] || [];
  function fromBank(skillId, difficulty, avoid) {
    const all = bankItems(skillId), fresh = all.filter((x) => !avoid || !avoid.has(x.id));
    const pool = fresh.filter((x) => x.difficulty === difficulty);
    const it = U.pick(pool.length ? pool : fresh.length ? fresh : all);
    const choices = U.shuffle([it.ans, ...it.dis]);
    return { id: it.id, source: 'bank', domain: skillById[skillId].domain, skill: skillId, difficulty: it.difficulty, type: 'mcq', stem: it.stem, explanation: it.exp, answerHtml: it.ans, choices, answer: choices.indexOf(it.ans), value: null };
  }
  function addSkill(skill, gens, afterId) {
    const i = SKILLS.findIndex((x) => x.id === afterId);
    SKILLS.splice(i < 0 ? SKILLS.length : i + 1, 0, skill);
    skillById[skill.id] = skill; G[skill.id] = gens;
  }
  /** Build one question. opts.type: 'auto' | 'mcq' | 'grid'. Grid is only used when the answer is numeric. */
  function generate(skillId, difficulty, opts = {}) {
    if (!G[skillId] && BANK[skillId]) return fromBank(skillId, difficulty, opts.avoid);
    const base = G[skillId] && G[skillId][difficulty];
    if (!base) throw new Error(`No generator for ${skillId}/${difficulty}`);
    const variants = [base, ...((EXTRA[skillId] || {})[difficulty] || [])];
    for (let attempt = 0; attempt < 60; attempt++) {
      let r;
      try { r = U.pick(variants)(); } catch (e) { continue; }
      // "1π" → "π" (coefficients of exactly 1 are never written)
      const fixPi = (h) => (typeof h === 'string' ? h.replace(/(^|[^\d.,>])1π/g, '$1π') : h);
      r.ans = fixPi(r.ans); r.stem = fixPi(r.stem); r.exp = fixPi(r.exp); r.dis = r.dis.map(fixPi);
      const seen = new Set([r.ans]);
      const dis = [];
      for (const d of r.dis) { if (d && !seen.has(d)) { seen.add(d); dis.push(d); } }
      if (dis.length < 3) continue;
      const canGrid = r.val !== null && r.val !== undefined && !r.mcqOnly && Number.isFinite(r.val);
      let type = opts.type || 'auto';
      if (type === 'auto') type = canGrid && U.rand() < (opts.gridRate ?? 0.25) ? 'grid' : 'mcq';
      if (type === 'grid' && !canGrid) type = 'mcq';
      const sk = skillById[skillId];
      const q = { id: `g${Date.now().toString(36)}${(counter++).toString(36)}`, source: 'generated', domain: sk.domain, skill: skillId, difficulty, type, stem: r.stem, explanation: r.exp, answerHtml: r.ans };
      if (type === 'mcq') {
        const choices = U.shuffle([r.ans, ...dis.slice(0, 3)]);
        q.choices = choices; q.answer = choices.indexOf(r.ans); q.value = null;
      } else {
        q.choices = null; q.answer = null; q.value = r.val;
      }
      return q;
    }
    throw new Error(`Could not generate ${skillId}/${difficulty}`);
  }

  // Custom (admin) questions are stored in plain text; convert to the runtime shape.
  function fromCustom(c) {
    const sk = skillById[c.skill] || SKILLS[0];
    const isMcq = c.type === 'mcq';
    const choices = isMcq ? c.choices.map(U.richText) : null;
    return {
      id: c.id, source: 'custom', domain: sk.domain, skill: sk.id, difficulty: c.difficulty, type: c.type,
      stem: U.richText(c.stem), choices, answer: isMcq ? c.answer : null,
      value: isMcq ? null : U.parseGrid(c.gridAnswer), answerHtml: isMcq ? choices[c.answer] : U.escapeHtml(c.gridAnswer),
      explanation: c.explanation ? U.richText(c.explanation) : 'No explanation provided.',
    };
  }

  function isCorrect(q, response) {
    if (response === null || response === undefined || response === '') return false;
    if (q.type === 'mcq') return response === q.answer;
    if (Array.isArray(q.values) && q.values.length) return q.values.some((v) => U.gridCorrect(response, v));
    return U.gridCorrect(response, q.value);
  }

  const sectionOf = (domainId) => (domainById[domainId] || {}).section || 'math';
  const sectionById = Object.fromEntries(SECTIONS.map((x) => [x.id, x]));
  global.QB = { SECTIONS, sectionById, sectionOf, DOMAINS, SKILLS, DIFFS, skillById, domainById, HANDPICKED, generators: G, generate, fromCustom, isCorrect, addVariant, addSkill, addDomain, addBank, bankItems };
})(typeof window !== 'undefined' ? window : globalThis);
