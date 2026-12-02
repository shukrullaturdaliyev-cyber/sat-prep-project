/* Persistence (localStorage) + platform logic: test assembly, scoring, statistics, Hard Files catalog. */
(function (global) {
  'use strict';
  const KEY = 'satprep.v1';
  const MAX_ATTEMPTS = 80; // per user; oldest are dropped to stay inside browser storage limits

  const OLD_DEFAULT_PASSWORD = 'admin123';
  // The site owner's admin account. Only a salted hash is kept here, never the password itself.
  const OWNER_ADMIN = { username: 'shukrullo', salt: '63bf5638f93915eed128b7ccac899941', hash: '56065795ed2bdefb895239445bbcbdeecec75d4eea8e1151e00dad48ed8cfd80' };
  const ADMIN_SESSION = 'satprep.adminSession';
  const USERNAME_RE = /^[a-z0-9._-]{3,20}$/;
  const MIN_PASSWORD = 6;

  const defaultAdmin = () => ({ ...OWNER_ADMIN, mustChange: false });
  function blank() { return { version: 2, users: {}, current: null, custom: [], admin: defaultAdmin() }; }
  function migrate(src) {
    const d = Object.assign(blank(), src);
    // v1 had a plain-text admin PIN and no student passwords.
    // No admin yet, or still the old admin/admin123 default: use the owner's account.
    // An admin account someone already customised is kept.
    if (!src.admin || !src.admin.hash || (src.admin.username === 'admin' && src.admin.mustChange)) d.admin = defaultAdmin();
    delete d.adminPin;
    d.version = 2;
    return d;
  }
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.users ? migrate(d) : blank(); }
    catch (e) { return blank(); }
  }
  let data = load();
  const pwError = (pw) => (!pw || pw.length < MIN_PASSWORD ? `Password must be at least ${MIN_PASSWORD} characters.` : null);
  const publicUser = (u) => { const { pass, ...rest } = u; return rest; };

  const Store = {
    get data() { return data; },
    MIN_PASSWORD,
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(data)); }
      catch (e) { alert('Could not save progress: browser storage is full. Delete old attempts from your profile.'); }
    },
    user() { return data.current ? data.users[data.current] || null : null; },

    // ---------- Student accounts ----------
    /** Returns { error } or { user }. */
    signUp({ name, username, password }) {
      const key = (username || '').trim().toLowerCase();
      name = (name || '').trim();
      if (!name) return { error: 'Enter your name.' };
      if (!USERNAME_RE.test(key)) return { error: 'Username must be 3–20 characters: letters, numbers, dot, dash or underscore.' };
      if (data.users[key] || key === data.admin.username) return { error: 'That username is already taken. Log in instead, or pick another.' };
      const e = pwError(password); if (e) return { error: e };
      data.users[key] = { name, username: key, created: Date.now(), attempts: [], hardFiles: {}, inProgress: null, pass: U.makePassword(password) };
      data.users[key].logins = [Date.now()];
      data.current = key; this.save();
      return { user: data.users[key] };
    },
    /** Returns { error } or { user, claimed } (claimed = an old password-less profile got its first password). */
    signIn(username, password) {
      const key = (username || '').trim().toLowerCase(), u = data.users[key];
      if (!u) return { error: 'Wrong username or password.' };
      let claimed = false;
      if (!u.pass) { // profile created before accounts existed: the first sign-in sets its password
        const e = pwError(password); if (e) return { error: `This profile was created before passwords. Choose a password to protect it. ${e}` };
        u.pass = U.makePassword(password); claimed = true;
      } else if (!U.checkPassword(password, u.pass)) return { error: 'Wrong username or password.' };
      u.username = key; data.current = key;
      (u.logins = u.logins || []).push(Date.now()); if (u.logins.length > 300) u.logins.splice(0, u.logins.length - 300);
      this.save();
      return { user: u, claimed };
    },
    changePassword(current, next) {
      const u = this.user(); if (!u) return 'Not signed in.';
      if (!U.checkPassword(current, u.pass)) return 'Your current password is wrong.';
      const e = pwError(next); if (e) return e;
      u.pass = U.makePassword(next); this.save(); return null;
    },
    logout() { data.current = null; this.save(); },
    deleteUser(key) { delete data.users[key]; if (data.current === key) data.current = null; this.save(); },

    // ---------- Admin account (kept apart from students; its own session) ----------
    get adminName() { return data.admin.username; },
    get adminMustChange() { return !!data.admin.mustChange; },
    isAdmin() { return sessionStorage.getItem(ADMIN_SESSION) === data.admin.hash; },
    adminSignIn(username, password) {
      const a = data.admin;
      if ((username || '').trim().toLowerCase() !== a.username || !U.checkPassword(password, a)) return false;
      sessionStorage.setItem(ADMIN_SESSION, a.hash); return true;
    },
    adminSignOut() { sessionStorage.removeItem(ADMIN_SESSION); },
    /** Change admin username and/or password. Returns an error string or null. */
    adminUpdate({ current, username, password }) {
      const a = data.admin;
      if (!U.checkPassword(current, a)) return 'Your current password is wrong.';
      const name = (username || a.username).trim().toLowerCase();
      if (!USERNAME_RE.test(name)) return 'Username must be 3–20 characters: letters, numbers, dot, dash or underscore.';
      let next = a;
      if (password) {
        const e = pwError(password); if (e) return e;
        if (password === OLD_DEFAULT_PASSWORD) return 'Choose a password other than the default.';
        next = { ...U.makePassword(password), mustChange: false };
      } else if (a.mustChange) return 'Set a new password to replace the default one.';
      data.admin = { username: name, salt: next.salt, hash: next.hash, mustChange: !!next.mustChange };
      sessionStorage.setItem(ADMIN_SESSION, data.admin.hash);
      this.save(); return null;
    },
    adminResetStudentPassword(key, password) {
      const u = data.users[key]; if (!u) return 'No such student.';
      const e = pwError(password); if (e) return e;
      u.pass = U.makePassword(password); this.save(); return null;
    },

    addAttempt(att) {
      const u = this.user(); u.attempts.unshift(att);
      if (u.attempts.length > MAX_ATTEMPTS) u.attempts.length = MAX_ATTEMPTS;
      this.save();
    },
    attempt(id) { const u = this.user(); return u && u.attempts.find((a) => a.id === id); },
    deleteAttempt(id) { const u = this.user(); u.attempts = u.attempts.filter((a) => a.id !== id); this.save(); },

    // ---------- Backups ----------
    // Students back up only their own progress; restoring never touches passwords, other students or admin data.
    exportMine() { const u = this.user(); return JSON.stringify({ kind: 'satprep-student', version: 2, user: publicUser(u) }, null, 2); },
    importMine(text) {
      const d = JSON.parse(text), src = d && d.kind === 'satprep-student' ? d.user : null;
      if (!src || !Array.isArray(src.attempts)) throw new Error('Not a student backup file');
      const u = this.user();
      u.attempts = src.attempts.slice(0, MAX_ATTEMPTS); u.hardFiles = src.hardFiles || {};
      if (src.dailyGoal) u.dailyGoal = src.dailyGoal;
      this.save();
    },
    // Full backup (admin only): every account and custom question.
    exportJson() { return JSON.stringify(data, null, 2); },
    importJson(text) {
      const d = JSON.parse(text); if (!d.users) throw new Error('Not a full platform backup file');
      const keepAdmin = data.admin;
      data = migrate(d);
      if (!d.admin) data.admin = keepAdmin; // an old v1 backup must not reset the admin password
      data.current = null; this.save();
    },
    resetAll() { const a = data.admin; data = blank(); data.admin = a; this.save(); },
  };

  // ================= Custom (admin) questions =================
  const customRuntime = () => data.custom.map(QB.fromCustom);

  // ================= Practice test assembly =================
  // Real Digital SAT layout: R&W 2 × 27 questions in 32 min; Math 2 × 22 questions in 35 min.
  const SECTION_TEST = {
    rw: { perModule: 27, minutes: 32, threshold: 0.6, grid: 0, domains: { cs: 8, ii: 7, sec: 7, eoi: 5 }, mix: { m1: [9, 9, 9], m2hard: [4, 9, 14], m2easy: [12, 11, 4] } },
    math: { perModule: 22, minutes: 35, threshold: 0.6, grid: 6, domains: { alg: 8, adv: 8, psda: 3, geo: 3 }, mix: { m1: [7, 8, 7], m2hard: [3, 8, 11], m2easy: [10, 9, 3] } },
  };
  const TEST = SECTION_TEST.math; // kept for older code paths
  const MIX = SECTION_TEST.math.mix;
  const ORDER = { easy: 0, medium: 1, hard: 2 };

  function buildModule(section, mixKey, avoidIds = new Set()) {
    const cfg = SECTION_TEST[section] || SECTION_TEST.math;
    const slots = [];
    for (const [dom, n] of Object.entries(cfg.domains)) for (let i = 0; i < n; i++) slots.push(dom);
    const [e, m, h] = cfg.mix[mixKey];
    const diffs = U.shuffle([...Array(e).fill('easy'), ...Array(m).fill('medium'), ...Array(h).fill('hard')]);
    const gridIdx = new Set(U.shuffle([...Array(slots.length).keys()]).slice(0, cfg.grid));
    const used = {}, stems = new Set();
    const custom = customRuntime().filter((q) => !avoidIds.has(q.id));
    const qs = slots.map((dom, i) => {
      const diff = diffs[i];
      const pool = custom.filter((q) => q.domain === dom && q.difficulty === diff && !avoidIds.has(q.id));
      if (pool.length && U.rand() < 0.3) { const q = U.pick(pool); avoidIds.add(q.id); return q; }
      const skills = QB.SKILLS.filter((s) => s.domain === dom);
      let q;
      for (let tries = 0; tries < 12; tries++) { // avoid repeating a skill too often or the same question twice
        let sk, t = 0;
        do { sk = U.pick(skills); t++; } while ((used[sk.id] || 0) >= Math.ceil(cfg.domains[dom] / skills.length) + 1 && t < 20);
        q = QB.generate(sk.id, diff, { type: gridIdx.has(i) ? 'grid' : 'mcq', avoid: avoidIds });
        if (!avoidIds.has(q.id) && !stems.has(q.stem)) { used[sk.id] = (used[sk.id] || 0) + 1; break; }
      }
      avoidIds.add(q.id); stems.add(q.stem);
      return q;
    });
    // Math gets harder as the module goes on. R&W is grouped by domain in test order, easier first within each.
    const domOrder = Object.keys(cfg.domains);
    return qs.map((q, i) => ({ q, r: U.rand(), i }))
      .sort((a, b) => (section === 'rw' ? domOrder.indexOf(a.q.domain) - domOrder.indexOf(b.q.domain) : 0) || ORDER[a.q.difficulty] - ORDER[b.q.difficulty] || a.r - b.r)
      .map((x) => x.q);
  }

  // Estimated section score (200–800). The hard route can reach 800; the easier route is capped lower, as on the real SAT.
  function estimateScore(m1Correct, m2Correct, route, section = 'math') {
    const total = (SECTION_TEST[section] || TEST).perModule * 2, raw = m1Correct + m2Correct;
    const s = route === 'hard' ? 400 + (raw / total) * 400 : 200 + (raw / total) * 440;
    return Math.max(200, Math.min(800, Math.round(s / 10) * 10));
  }

  // ================= Statistics =================
  function allAnswered(u) {
    const out = [];
    for (const a of u.attempts) for (const it of a.items || []) if (it.q) out.push({ q: it.q, correct: it.correct, answered: it.response !== null && it.response !== '' });
    for (const [fid, f] of Object.entries(u.hardFiles || {})) {
      for (const it of Object.values(f.answers || {})) out.push({ q: it.q, correct: it.correct, answered: true });
    }
    return out;
  }
  function skillStats(u) {
    const st = Object.fromEntries(QB.SKILLS.map((s) => [s.id, { correct: 0, total: 0 }]));
    for (const x of allAnswered(u)) { if (!x.q || !st[x.q.skill]) continue; st[x.q.skill].total++; if (x.correct) st[x.q.skill].correct++; }
    return st;
  }
  function domainStats(items) {
    const st = Object.fromEntries(QB.DOMAINS.map((d) => [d.id, { correct: 0, total: 0 }]));
    for (const it of items) { const d = st[it.q.domain]; if (!d) continue; d.total++; if (it.correct) d.correct++; }
    return st;
  }
  function weakSkills(u, minTotal = 2) {
    const st = skillStats(u);
    return Object.entries(st).filter(([, v]) => v.total >= minTotal)
      .map(([id, v]) => ({ id, acc: v.correct / v.total, ...v })).sort((a, b) => a.acc - b.acc || b.total - a.total);
  }

  // ================= Hard Files catalog =================
  const PER_FILE = 5;
  function hardFiles() {
    const files = [];
    for (const d of QB.DOMAINS) {
      const hp = QB.HANDPICKED.filter((q) => q.domain === d.id);
      const customHard = customRuntime().filter((q) => q.domain === d.id && q.difficulty === 'hard');
      if (hp.length) files.push({ id: `hp-${d.id}`, domain: d.id, title: `${d.name}: Hand-picked`, subtitle: 'Curated toughest questions', kind: 'handpicked', count: hp.length });
      if (customHard.length) files.push({ id: `custom-${d.id}`, domain: d.id, title: `${d.name}: From your teacher`, subtitle: 'Added in the Admin Panel', kind: 'custom', count: customHard.length });
      for (const s of QB.SKILLS.filter((x) => x.domain === d.id)) {
        const bank = QB.bankItems(s.id);
        if (bank.length) {
          const hard = bank.filter((x) => x.difficulty === 'hard'), set = hard.length >= 2 ? hard : bank.filter((x) => x.difficulty !== 'easy');
          files.push({ id: `hf-${s.id}`, domain: d.id, skill: s.id, title: s.name, subtitle: 'Hard level', kind: 'bank', count: set.length, ids: set.map((x) => x.id) });
          continue;
        }
        for (let n = 1; n <= 2; n++) files.push({ id: `hf-${s.id}-${n}`, domain: d.id, skill: s.id, title: `${s.name} #${n}`, subtitle: 'Hard level', kind: 'generated', count: PER_FILE, seed: U.hashString(`${s.id}#${n}`) });
      }
    }
    return files;
  }
  function hardFileQuestions(file) {
    if (file.kind === 'handpicked') return QB.HANDPICKED.filter((q) => q.domain === file.domain);
    if (file.kind === 'custom') return customRuntime().filter((q) => q.domain === file.domain && q.difficulty === 'hard');
    if (file.kind === 'bank') return U.withSeed(U.hashString(file.id), () => file.ids.map((id) => QB.generate(file.skill, 'hard', { avoid: new Set(file.ids.filter((x) => x !== id)) })));
    return U.withSeed(file.seed, () => {
      const out = [], stems = new Set();
      for (let i = 0, tries = 0; out.length < PER_FILE && tries < 60; tries++) {
        const q = QB.generate(file.skill, 'hard', { gridRate: 0.35 });
        if (stems.has(q.stem) && tries < 50) continue;
        stems.add(q.stem); q.id = `${file.id}-q${out.length}`; out.push(q);
      }
      return out;
    });
  }
  function fileProgress(u, file) {
    const f = (u.hardFiles || {})[file.id];
    const answered = f ? Object.keys(f.answers).length : 0;
    const correct = f ? Object.values(f.answers).filter((a) => a.correct).length : 0;
    return { answered, correct, total: file.count, solved: answered >= file.count && file.count > 0 };
  }
  function suggestFile(u, skillId) {
    const files = hardFiles().filter((f) => f.skill === skillId);
    return files.find((f) => !fileProgress(u, f).solved) || files[0];
  }

  global.Store = Store;
  global.Engine = { SECTION_TEST, TEST, MIX, buildModule, estimateScore, skillStats, domainStats, weakSkills, hardFiles, hardFileQuestions, fileProgress, suggestFile, customRuntime };
})(window);
