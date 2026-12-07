// Real SAT practice tests (fixed modules, not generated) and the LaTeX renderer their Math questions need.
// Data lives in real-tests-data.js as PracticeTests.add(collection, json) calls, one per supplied module.
(function (global) {
  'use strict';
  const esc = (s) => U.escapeHtml(String(s));

  // ---------------- LaTeX -> HTML ----------------
  // Math is left as raw LaTeX inside <span class="tex"> and drawn by KaTeX when it reaches the page,
  // so saved attempts stay small. Tables (tabular) become HTML tables; TikZ figures use the supplied image.
  const TOKEN = /\\\$|\\begin\{center\}([\s\S]*?)\\end\{center\}|\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}|\\begin\{tabular\}\{[^}]*\}([\s\S]*?)\\end\{tabular\}|\\\[([\s\S]*?)\\\]|\$([^$]+)\$|\\\\(?:\[[^\]]*\])?|\{,\}|\n/g;
  function toHtml(src, figs, state = { fig: 0 }) {
    let out = '', last = 0, m;
    TOKEN.lastIndex = 0;
    const re = new RegExp(TOKEN.source, 'g');
    while ((m = re.exec(src))) {
      out += text(src.slice(last, m.index)); last = re.lastIndex;
      const t = m[0];
      if (t === '\\$') out += '$';              // \$ is a dollar sign, not the start of math
      else if (t.startsWith('\\begin{center}')) out += `<div class="tex-center">${toHtml(m[1], figs, state)}</div>`;
      else if (t.startsWith('\\begin{tikzpicture}')) {
        const url = (figs || [])[state.fig++];
        out += url ? `<img class="tex-fig" src="${esc(url)}" alt="Figure for this question">` : '<div class="muted small">[figure]</div>';
      } else if (t.startsWith('\\begin{tabular}')) out += table(m[2], figs, state);
      else if (m[3] !== undefined) out += `<div class="tex" data-d="1">${esc(m[3])}</div>`;
      else if (m[4] !== undefined) out += `<span class="tex">${esc(m[4])}</span>`;
      else if (t === '{,}') out += ',';
      else out += '<br>';
    }
    out += text(src.slice(last));
    // no line breaks right next to block elements
    return out.replace(/(<br>\s*)+(?=<div|<table)/g, '').replace(/(<\/div>|<\/table>)(\s*<br>)+/g, '$1').replace(/^(\s*<br>)+|(<br>\s*)+$/g, '');
  }
  const text = (s) => esc(s.replace(/\\%/g, '%'));
  function table(body, figs, state) {
    const rows = body.replace(/\\hline/g, '').split(/\\\\/).map((r) => r.trim()).filter(Boolean);
    return `<table class="tex-table">${rows.map((r, i) => `<tr>${splitCells(r).map((c) => `<${i ? 'td' : 'th'}>${toHtml(c.trim(), figs, state)}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table>`;
  }
  function splitCells(row) { // split on & that is not inside $...$
    const cells = []; let cur = '', inMath = false;
    for (const ch of row) { if (ch === '$') inMath = !inMath; if (ch === '&' && !inMath) { cells.push(cur); cur = ''; } else cur += ch; }
    cells.push(cur); return cells;
  }

  // ---------------- KaTeX, loaded only when a page has math ----------------
  const KATEX = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
  let katexState = 'none';
  function typeset() {
    const els = document.querySelectorAll('.tex:not([data-done])');
    if (!els.length) return;
    if (!global.katex) { loadKatex(); return; }
    els.forEach((el) => {
      el.setAttribute('data-done', '1');
      try { global.katex.render(el.textContent, el, { displayMode: el.dataset.d === '1', throwOnError: false }); } catch (e) { /* keep the raw LaTeX */ }
    });
  }
  function loadKatex() {
    if (katexState !== 'none') return;
    katexState = 'loading';
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = KATEX + 'katex.min.css'; document.head.appendChild(css);
    const sc = document.createElement('script'); sc.src = KATEX + 'katex.min.js'; sc.async = true;
    sc.onload = () => { katexState = 'ready'; typeset(); };
    sc.onerror = () => { katexState = 'failed'; }; // the raw LaTeX stays readable
    document.head.appendChild(sc);
  }
  let queued = false;
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; typeset(); }); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }

  // ---------------- Test registry ----------------
  const tests = []; // [{ key, collection, name, subject, section, of, modules: { n: {name, min, q} } }]
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function add(collection, j) {
    const key = slug(j.test);
    let t = tests.find((x) => x.key === key);
    if (!t) {
      // exam: id of an Exams catalog entry (AP, CSCA, ...); none for SAT. tex: stems are LaTeX (default for every subject but English).
      t = { key, collection, name: j.test, subject: j.subject, section: j.subject === 'math' ? 'math' : 'rw', exam: j.exam || null, tex: j.tex !== undefined ? !!j.tex : j.subject !== 'english', of: j.of, modules: {} };
      tests.push(t);
    }
    j.modules.forEach((m, i) => { t.modules[j.module + i] = m; });
  }
  const get = (key) => tests.find((t) => t.key === key);
  const moduleNumbers = (t) => Object.keys(t.modules).map(Number).sort((a, b) => a - b);

  // The worked solution for one question, from explanations.js. In a LaTeX set it goes through the
  // same renderer as the stems so `$...$` is typeset; figures are not expected inside a solution.
  const NO_EXPLANATION = 'A worked solution for this question has not been written yet.';
  function explain(t, n, qn, math) {
    const raw = global.Explanations ? global.Explanations.get(t.key, n, qn) : null;
    if (!raw) return NO_EXPLANATION;
    return math ? toHtml(raw, []) : raw;
  }

  // One supplied question -> the runtime question shape the exam runner and results pages use.
  function question(t, n, i) {
    const [type, stem, choices, answer, extra] = t.modules[n].q[i];
    const math = t.tex, figs = Array.isArray(extra) ? extra : [];
    const html = (s) => (math ? toHtml(s, figs) : s);
    const base = { id: `real:${t.key}:${n}:${i + 1}`, source: 'real', section: t.section, domain: '', skill: '', difficulty: '', explanation: explain(t, n, i + 1, math) };
    const stemHtml = math ? toHtml(stem, figs) : `${extra ? `<div class="passage">${extra}</div>` : ''}<p class="prompt">${stem}</p>`;
    if (type === 'mc') {
      const idx = 'ABCD'.indexOf(String(answer).trim().toUpperCase());
      const ch = choices.map(html);
      return { ...base, type: 'mcq', stem: stemHtml, choices: ch, answer: idx, value: null, answerHtml: ch[idx] };
    }
    const accepted = String(answer).split(';').map((s) => s.trim()).filter(Boolean);
    const values = accepted.map(U.parseGrid).filter((v) => !Number.isNaN(v));
    return { ...base, type: 'grid', stem: stemHtml, choices: null, answer: null, value: values[0], values, answerHtml: accepted.map(esc).join(' or ') };
  }
  const questions = (t, n) => t.modules[n].q.map((_, i) => question(t, n, i));

  global.PracticeTests = { add, get, list: () => tests.slice(), moduleNumbers, questions };

  // ---------------- Exams for studying abroad (AP, CSCA, ACT) ----------------
  // Each entry: { id, family, name, summary, format: [], scoring, when?, url }. Practice sets point at it with "exam": id.
  const exams = [], families = [];
  let guide = [];
  global.Exams = {
    add(list) { for (const x of list) { if (exams.some((e) => e.id === x.id)) continue; exams.push(x); if (!families.includes(x.family)) families.push(x.family); } },
    setGuide(countries) { guide = countries; },
    list: () => exams.slice(), families: () => families.slice(), guide: () => guide.slice(),
    get: (id) => exams.find((e) => e.id === id),
    sets: (id) => tests.filter((t) => t.exam === id),
  };
  global.Tex = { toHtml, typeset };
})(typeof window !== 'undefined' ? window : globalThis);
