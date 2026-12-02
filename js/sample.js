/* Sample data: realistic students with weeks of tests, drills, Hard Files and logins, so every page and chart has something to show.
   Sample students are marked `sample: true` and can be removed in one click (Admin → Account & data).
   It loads by itself only on a local preview (file:// or localhost) with no students yet; a live site never fills itself.
   With the C++ server it is loaded only from Admin → Account & data, and goes to the server's data folder. */
(function () {
  'use strict';
  const DAY = 864e5;
  const NAMES = ['Aziza Karimova', 'Jasur Toshmatov', 'Madina Yusupova', 'Bekzod Rahimov', 'Dilnoza Ergasheva', 'Sardor Aliyev', 'Nilufar Saidova', 'Otabek Nazarov',
    'Kamola Abdullayeva', 'Javohir Qodirov', 'Malika Hasanova', 'Shahzod Umarov', 'Zarina Ismoilova', 'Bobur Mirzayev', 'Sevara Tursunova', 'Doniyor Xolmatov',
    'Laylo Sobirova', 'Akmal Jurayev', 'Feruza Murodova', 'Ulugbek Sharipov', 'Rustam Holiqov', 'Gulnoza Azimova', 'Temur Raximov', 'Mohinur Qosimova'];
  const DEMO = { username: 'demo', password: 'demo1234', name: 'Demo Student' };
  const SAMPLE_PASSWORD = 'sample123';

  // Hour-of-day weights: quiet at night, a small morning bump, busiest after school (17:00–22:00).
  const HOURS = [1, .5, .3, .2, .2, .4, 1.2, 2.4, 1.6, 1.2, 1.3, 1.4, 1.8, 2, 2.3, 2.8, 3.6, 5, 6.2, 7, 7.4, 6.4, 4.4, 2.4];
  const pickW = (w) => { let r = U.rand() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; } return w.length - 1; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const pDiff = { easy: 0.17, medium: 0, hard: -0.2 };

  // Compact question record for sample students (keeps browser storage small); the demo account keeps full questions so its reviews open.
  const slim = (q) => ({ skill: q.skill, domain: q.domain, difficulty: q.difficulty });
  function answer(q, p, full) {
    const r = U.rand();
    if (r < 0.02) return { response: null, correct: false };
    const ok = r < 0.02 + p * 0.98;
    if (!full) return { response: ok ? 'c' : 'x', correct: ok };
    if (q.type === 'mcq') return { response: ok ? q.answer : (q.answer + 1 + U.int(0, 2)) % 4, correct: ok };
    return { response: ok ? String(q.ans || q.value) : '0', correct: ok && QB.isCorrect(q, String(q.ans || q.value)) };
  }
  const spentFor = (sec, diff) => Math.round((sec === 'rw' ? 62 : 82) * ({ easy: .75, medium: 1, hard: 1.35 }[diff]) * (0.6 + U.rand() * 0.8));

  function sectionResult(sec, skill, full) {
    const cfg = Engine.SECTION_TEST[sec], items = [];
    const run = (qs, k) => qs.reduce((c, q, i) => {
      const a = answer(q, clamp(skill(sec, q.skill) + pDiff[q.difficulty], 0.05, 0.98), full);
      items.push({ q: full ? q : slim(q), response: a.response, correct: a.correct, module: k, section: sec, qn: i + 1, marked: U.rand() < 0.06, spent: spentFor(sec, q.difficulty) });
      return c + (a.correct ? 1 : 0);
    }, 0);
    const m1 = Engine.buildModule(sec, 'm1'), c1 = run(m1, 1);
    const route = c1 / m1.length >= cfg.threshold ? 'hard' : 'easy';
    const m2 = Engine.buildModule(sec, route === 'hard' ? 'm2hard' : 'm2easy', new Set(m1.map((q) => q.id))), c2 = run(m2, 2);
    return { section: sec, route, m1Correct: c1, m2Correct: c2, correct: c1 + c2, total: items.length, score: Engine.estimateScore(c1, c2, route, sec), items };
  }
  function testAttempt(kind, at, skill, full) {
    const parts = (kind === 'full' ? ['rw', 'math'] : [kind]).map((s) => sectionResult(s, skill, full));
    const items = parts.flatMap((r) => r.items);
    const base = { id: U.uid(), type: 'test', date: at, timed: U.rand() < 0.85, correct: parts.reduce((a, r) => a + r.correct, 0), total: items.length, duration: items.reduce((a, it) => a + it.spent, 0), items };
    return parts.length > 1
      ? { ...base, section: 'full', title: 'Full SAT practice test', score: parts.reduce((a, r) => a + r.score, 0), parts: parts.map(({ items: _, ...r }) => r) }
      : { ...base, section: kind, title: `${kind === 'rw' ? 'Reading & Writing' : 'Math'} practice test`, route: parts[0].route, m1Correct: parts[0].m1Correct, m2Correct: parts[0].m2Correct, score: parts[0].score };
  }
  function drillAttempt(at, skill, skillId, full) {
    const sec = QB.sectionOf(QB.skillById[skillId].domain), items = [];
    for (let i = 0; i < 10; i++) {
      const q = QB.generate(skillId, U.pick(['easy', 'medium', 'medium', 'hard']));
      const a = answer(q, clamp(skill(sec, skillId) + pDiff[q.difficulty], 0.05, 0.98), full);
      items.push({ q: full ? q : slim(q), response: a.response, correct: a.correct });
    }
    const c = items.filter((x) => x.correct).length;
    return { id: U.uid(), type: 'drill', title: `${QB.skillById[skillId].name} · Mixed`, date: at, correct: c, total: 10, duration: items.length * spentFor(sec, 'medium'), items };
  }

  function makeStudent(name, username, i, now, full) {
    const level = full ? 1 : [0.3, 0.5, 0.75, 1, 1.25][i % 5] * (0.8 + U.rand() * 0.4); // how much they study
    const joined = now - (full ? 44 : U.int(3, 75)) * DAY - U.int(0, 20) * 36e5;
    const base = { rw: 0.4 + U.rand() * 0.42, math: 0.38 + U.rand() * 0.46 };
    const growth = 0.04 + U.rand() * 0.12;
    const skillOff = Object.fromEntries(QB.SKILLS.map((s) => [s.id, (U.rand() - 0.5) * 0.3]));
    const lastActiveDaysAgo = full ? 0 : i % 7 === 6 ? U.int(9, 25) : i % 4 === 3 ? U.int(2, 6) : U.int(0, 1);
    const end = now - lastActiveDaysAgo * DAY - (full ? 2 : U.int(1, 14)) * 36e5 - U.int(0, 59) * 60e3;
    const morning = U.rand() < 0.25;
    const u = { name, username, created: joined, attempts: [], hardFiles: {}, inProgress: null, logins: [], sample: true,
      targetScore: U.pick([1200, 1300, 1350, 1400, 1450, 1500, 1550]), dailyGoal: U.pick([5, 10, 10, 15, 20]) };
    if (U.rand() < 0.7) { const d = new Date(now + U.int(12, 120) * DAY); u.testDate = d.toISOString().slice(0, 10); }
    let t = joined; let sessions = 0;
    while (t < end) {
      // Next study day: more frequent for keen students; weekends a little busier.
      t += Math.max(0.6, (1.6 / level) * (0.4 + U.rand() * 1.4)) * DAY;
      if (t > end) t = end;
      const d = new Date(t), wd = d.getDay();
      if ((wd === 0 || wd === 6) && U.rand() < 0.15) continue;
      const hour = morning && U.rand() < 0.4 ? U.int(6, 8) : pickW(HOURS);
      d.setHours(hour, U.int(0, 59), U.int(0, 59), 0);
      let at = d.getTime();
      if (at > end) at = end - U.int(5, 90) * 60e3;
      if (at < joined) continue;
      const prog = (at - joined) / Math.max(DAY, now - joined);
      const skill = (sec, sk) => base[sec] + growth * prog + (skillOff[sk] || 0);
      u.logins.push(at);
      const kinds = U.rand() < 0.5 ? 1 : 2;
      for (let k = 0; k < kinds; k++) {
        const r = U.rand();
        let att = null;
        if (r < 0.45) {
          const weak = QB.SKILLS.slice().sort((a, b) => skillOff[a.id] - skillOff[b.id]).slice(0, 8);
          att = drillAttempt(at, skill, U.rand() < 0.6 ? U.pick(weak).id : U.pick(QB.SKILLS).id, full);
        } else if (r < 0.62) {
          const files = Engine.hardFiles().filter((f) => f.skill);
          const f = U.pick(files.slice(0, files.length));
          const qs = full ? Engine.hardFileQuestions(f) : Array.from({ length: f.count }, () => ({ skill: f.skill, domain: f.domain, difficulty: 'hard' }));
          const rec = u.hardFiles[f.id] || { answers: {} };
          const n = U.rand() < 0.55 ? f.count : U.int(1, f.count);
          const sec = QB.sectionOf(f.domain);
          for (let j = 0; j < n; j++) { const a = answer(qs[j], clamp(skill(sec, f.skill) - 0.18, 0.05, 0.95), full); rec.answers[j] = { response: a.response, correct: a.correct, q: full ? qs[j] : qs[j], at: at + j * 95e3 }; }
          if (Object.keys(rec.answers).length >= f.count && !rec.solvedAt) rec.solvedAt = at + n * 95e3;
          u.hardFiles[f.id] = rec;
          at += n * 95e3;
        } else {
          const kind = r < 0.73 ? 'math' : r < 0.86 ? 'rw' : 'full';
          att = testAttempt(kind, at, skill, full);
        }
        if (att) { att.date = at + (att.duration || 600) * 1000; at = att.date + 5 * 60e3; if (att.date < now) u.attempts.push(att); }
      }
      sessions++;
      if (sessions > 45) break;
    }
    u.attempts.sort((a, b) => b.date - a.date);
    if (u.attempts.length > 80) u.attempts.length = 80;
    // Keep full questions only for the demo account's 6 most recent tests (and its drills), so storage stays small.
    let keep = 0;
    u.attempts.forEach((a) => {
      const fullKeep = full && (a.type !== 'test' || keep++ < 6);
      (a.items || []).forEach((it) => { if (!fullKeep) { it.q = slim(it.q); if (it.response !== null) it.response = it.correct ? 'c' : 'x'; delete it.qn; delete it.marked; } });
    });
    return u;
  }

  const Sample = {
    DEMO,
    has() { return Object.values(Store.data.users).some((u) => u.sample); },
    load() {
      const now = Date.now(), d = Store.data, before = new Set(Object.keys(d.users));
      U.withSeed(20261203, () => {
        NAMES.forEach((name, i) => {
          const base = name.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '');
          let key = base; for (let n = 2; d.users[key]; n++) key = base + n;
          const u = makeStudent(name, key, i, now, false);
          d.users[key] = u;
        });
        if (!d.users[DEMO.username]) {
          const u = makeStudent(DEMO.name, DEMO.username, 3, now, true);
          // A few mistakes already fixed, a goal and a date, so Home looks lived-in.
          u.targetScore = 1450; u.dailyGoal = 10; u.testDate = new Date(now + 38 * DAY).toISOString().slice(0, 10);
          // Most old mistakes already reworked; about a dozen left in the Mistakes log.
          u.fixed = {}; let left = 12;
          u.attempts.forEach((at) => (at.items || []).forEach((it, i) => { if (it.q.stem && !it.correct && it.response !== null) { if (left > 0) left--; else u.fixed[`${at.id}:${i}`] = at.date + DAY; } }));
          d.users[DEMO.username] = u;
        }
      });
      // Passwords hashed outside the seeded block (salts must stay random).
      const pw = U.makePassword(SAMPLE_PASSWORD);
      for (const u of Object.values(d.users)) if (u.sample && !u.pass) u.pass = u.username === DEMO.username ? U.makePassword(DEMO.password) : pw;
      // With the C++ server, upload the new sample students to it (the admin is signed in).
      if (Store.server) return Store.adminPutUsers(Object.entries(d.users).filter(([k, u]) => u.sample && !before.has(k)));
      localStorage.removeItem('satprep.sampleRemoved');
      Store.save();
      return Promise.resolve(0);
    },
    async remove() {
      const d = Store.data;
      for (const [k, u] of Object.entries(d.users)) {
        if (!u.sample) continue;
        if (Store.server) await Store.adminDeleteUser(k); else delete d.users[k];
      }
      if (Store.server) return;
      if (d.current && !d.users[d.current]) d.current = null;
      localStorage.setItem('satprep.sampleRemoved', '1');
      Store.save();
    },
    // Called by app.js at start-up, only in browser-only mode: a local preview with no students fills itself.
    autoLoad() {
      const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
      if (local && !Object.keys(Store.data.users).length && !localStorage.getItem('satprep.sampleRemoved')) Sample.load();
    },
  };
  window.Sample = Sample;
})();
