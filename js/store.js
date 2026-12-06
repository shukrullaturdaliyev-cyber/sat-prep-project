/* Persistence (localStorage) + platform logic: test assembly, scoring, statistics, Hard Files catalog. */
(function (global) {
  'use strict';
  const KEY = 'satprep.v1';
  const MAX_ATTEMPTS = 80; // per user; oldest are dropped to stay inside browser storage limits

  const OLD_DEFAULT_PASSWORD = 'admin123';
  // The site owner's admin account. Only a salted hash is kept here, never the password itself.
  const OWNER_ADMIN = { username: 'shukrullo1', salt: '80a50beb0a48b7309b4f7cf1eb2fa9cb', hash: '3b52091d9101255f8ff7153e11e2f5e28c1d1895fcf6f6c0fe2c4e19b844303b' };
  const ADMIN_SESSION = 'satprep.adminSession';
  const USERNAME_RE = /^[a-z0-9._-]{3,20}$/;
  const MIN_PASSWORD = 6;

  // Hashes of the owner's earlier passwords: a browser that saved one of them switches to the current account.
  const RETIRED_OWNER_HASHES = ['56065795ed2bdefb895239445bbcbdeecec75d4eea8e1151e00dad48ed8cfd80', '9aab1ff4cb14001376c5d76e00507a62301c3af509c32e7c37a20d599171eac7'];
  const defaultAdmin = () => ({ ...OWNER_ADMIN, mustChange: false });
  // A student account built into the site, so there is always a ready login in browser-only mode (salted hash only).
  const BUILTIN_STUDENT = { name: 'Student', username: 'student', salt: 'd4a3f7326e87cf387518af0305a0419c', hash: '7c714cf3117281abde8ce5c4cee527eff08b5d2f09d6118231f22c517c973823' };
  function withBuiltInStudent(d) {
    const b = BUILTIN_STUDENT;
    if (!d.users[b.username]) d.users[b.username] = { name: b.name, username: b.username, created: Date.now(), attempts: [], hardFiles: {}, inProgress: null, pass: { salt: b.salt, hash: b.hash }, logins: [] };
    return d;
  }
  function blank() { return withBuiltInStudent({ version: 2, users: {}, current: null, custom: [], admin: defaultAdmin() }); }
  function migrate(src) {
    const d = Object.assign(blank(), src);
    // v1 had a plain-text admin PIN and no student passwords.
    // No admin yet, or still the old admin/admin123 default: use the owner's account.
    // An admin account someone already customised is kept.
    if (!src.admin || !src.admin.hash || (src.admin.username === 'admin' && src.admin.mustChange) || RETIRED_OWNER_HASHES.includes(src.admin.hash)) d.admin = defaultAdmin();
    delete d.adminPin;
    d.version = 2;
    return withBuiltInStudent(d);
  }
  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.users ? migrate(d) : blank(); }
    catch (e) { return blank(); }
  }
  let data = load();
  const pwError = (pw) => (!pw || pw.length < MIN_PASSWORD ? `Password must be at least ${MIN_PASSWORD} characters.` : null);
  const publicUser = (u) => { const { pass, ...rest } = u; return rest; };
  const touchLogin = (u) => { (u.logins = u.logins || []).push(Date.now()); if (u.logins.length > 300) u.logins.splice(0, u.logins.length - 300); };

  // ================= Server mode =================
  // When the site is opened from the C++ server (the server/ folder), accounts and progress are kept in the
  // server's data folder instead of this browser, so every device sees the same students and the server
  // checks every password and admin action. Without the server (index.html opened directly, or a static
  // host) everything works from localStorage exactly as before.
  let server = false, adminSession = false, board = [], fetchedAt = 0;
  const lastSent = { mine: '', custom: '' };
  async function api(method, path, { form, body, query } = {}) {
    const url = query ? `${path}?${new URLSearchParams(query)}` : path;
    const opt = { method, credentials: 'same-origin', headers: {} };
    if (form) opt.body = new URLSearchParams(form);
    else if (body !== undefined) { opt.body = body; opt.headers['Content-Type'] = 'application/json'; }
    const r = await fetch(url, opt);
    let out = {};
    try { out = await r.json(); } catch (e) { /* empty or not JSON */ }
    if (!r.ok) { const err = new Error(out.error || `Server error ${r.status}`); err.status = r.status; throw err; }
    return out;
  }
  // Loads what the server says this browser may see. keepMine keeps the local copy of the signed-in
  // student, which can be newer than the server's while a save is on its way.
  function applyState(st, keepMine) {
    const users = st.users || {};
    for (const [k, u] of Object.entries(users)) { u.username = k; u.attempts = u.attempts || []; u.hardFiles = u.hardFiles || {}; }
    const mine = keepMine && data.current && data.users[data.current];
    if (mine && st.student === data.current) users[data.current] = mine;
    data = { version: 2, users, current: st.student || null, custom: st.custom || [], admin: { username: st.admin || '', mustChange: false } };
    adminSession = !!st.admin; board = st.board || []; fetchedAt = Date.now();
    lastSent.custom = JSON.stringify(data.custom);
    if (data.current && !(mine && st.student === data.current)) lastSent.mine = JSON.stringify(publicUser(data.users[data.current]));
  }
  const reloadState = async (keepMine) => applyState(await api('GET', '/api/state'), keepMine);
  // Leaderboard numbers sent with each save (the server ranks students by them).
  function summaryQuery(u) {
    const s = Store.summarize ? Store.summarize(u) : {}, n = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : d);
    return { bestTotal: n(s.bestTotal, -1), bestRW: n(s.bestRW, -1), bestMath: n(s.bestMath, -1), tests: n(s.tests, 0), answered: n(s.answered, 0),
      accuracy: n(s.accuracy, 0), solved: n(s.solved, 0), streak: n(s.streak, 0), lastActive: n(s.lastActive, 0) };
  }
  // Saving: one request at a time; changes made meanwhile go out in the next one. Unchanged data isn't re-sent.
  let pushing = null, pushAgain = false;
  async function pushOnce() {
    try {
      const u = Store.user();
      if (u) {
        const mine = JSON.stringify(publicUser(u));
        if (mine !== lastSent.mine) { await api('PUT', '/api/me', { body: mine, query: summaryQuery(u) }); lastSent.mine = mine; }
      }
      if (adminSession) {
        const custom = JSON.stringify(data.custom);
        if (custom !== lastSent.custom) { await api('PUT', '/api/custom', { body: custom }); lastSent.custom = custom; }
      }
    } catch (e) { if (Store.onSaveError) Store.onSaveError(e.message); else console.error(e); }
  }
  async function drain() { await null; while (pushAgain) { pushAgain = false; await pushOnce(); } }
  function queuePush() {
    pushAgain = true;
    if (!pushing) pushing = drain().finally(() => { pushing = null; if (pushAgain) queuePush(); });
    return pushing;
  }
  // Admin: add or replace students that already have a password hash (backup restore, sample data).
  async function putUsers(entries) {
    let skipped = 0;
    for (const [k, u] of entries) {
      if (!u.pass || !u.pass.salt || !u.pass.hash) { skipped++; continue; }
      await api('PUT', '/api/admin/student', { query: { u: k, name: u.name || k, salt: u.pass.salt, hash: u.pass.hash, created: Math.round(u.created || Date.now()), ...summaryQuery(u) }, body: JSON.stringify(publicUser(u)) });
    }
    return skipped;
  }

  const Store = {
    get data() { return data; },
    MIN_PASSWORD,
    /** True when the C++ server runs this site (see "Server mode" above). */
    get server() { return server; },
    /** Leaderboard rows from the server, already ranked by best total score. */
    get board() { return board; },
    summarize: null, // set by app.js: (user) => leaderboard numbers
    onSaveError: null, // set by app.js: shows a message when the server refuses a save
    /** Call once before the first render: switches to server mode when the C++ server answers. */
    async init() {
      if (location.protocol === 'file:') return;
      let st;
      try { const r = await fetch('/api/state', { credentials: 'same-origin' }); if (!r.ok) return; st = await r.json(); } catch (e) { return; }
      if (!st || st.server !== true) return; // a static host: stay in browser-only mode
      server = true; applyState(st, false);
    },
    /** Server mode: fetch fresh leaderboard (and, for the admin, every student) if older than maxAgeMs. */
    async refresh(maxAgeMs = 0) {
      if (!server || pushing || Date.now() - fetchedAt < maxAgeMs) return false;
      fetchedAt = Date.now();
      try { await reloadState(true); return true; } catch (e) { return false; }
    },
    /** Resolves when every pending save has reached the server. */
    flush() { return pushing || Promise.resolve(); },
    save() {
      if (server) { queuePush(); return; }
      try { localStorage.setItem(KEY, JSON.stringify(data)); }
      catch (e) { alert('Could not save progress: browser storage is full. Delete old attempts from your profile.'); }
    },
    user() { return data.current ? data.users[data.current] || null : null; },

    // ---------- Student accounts ----------
    // In server mode these return promises; app.js awaits them either way.
    /** Returns { error } or { user }. */
    async signUp({ name, username, password }) {
      const key = (username || '').trim().toLowerCase();
      name = (name || '').trim();
      if (!name) return { error: 'Enter your name.' };
      if (!USERNAME_RE.test(key)) return { error: 'Username must be 3–20 characters: letters, numbers, dot, dash or underscore.' };
      const e = pwError(password); if (e) return { error: e };
      if (server) {
        try { await api('POST', '/api/signup', { form: { name, username: key, password } }); await reloadState(false); } catch (err) { return { error: err.message }; }
        const u = this.user(); touchLogin(u); this.save(); return { user: u };
      }
      if (data.users[key] || key === data.admin.username) return { error: 'That username is already taken. Log in instead, or pick another.' };
      data.users[key] = { name, username: key, created: Date.now(), attempts: [], hardFiles: {}, inProgress: null, pass: U.makePassword(password) };
      data.users[key].logins = [Date.now()];
      data.current = key; this.save();
      return { user: data.users[key] };
    },
    /** Returns { error } or { user } (or { admin: true } in server mode when the admin logged in). */
    async signIn(username, password) {
      const key = (username || '').trim().toLowerCase(), u = data.users[key];
      if (server) {
        let r;
        try { r = await api('POST', '/api/login', { form: { username: key, password } }); await reloadState(false); } catch (err) { return { error: err.message }; }
        if (r.role === 'admin') return { admin: true };
        const me = this.user(); touchLogin(me); this.save(); return { user: me };
      }
      // Profiles from before passwords existed can't be claimed by whoever logs in first: the teacher sets their password.
      if (!u || !u.pass || !U.checkPassword(password, u.pass)) return { error: u && !u.pass ? 'This profile has no password yet. Ask your teacher to set one in the Admin Panel.' : 'Wrong username or password.' };
      u.username = key; data.current = key;
      touchLogin(u);
      this.save();
      return { user: u };
    },
    /** Returns an error message, or null when the password was changed. */
    async changePassword(current, next) {
      const u = this.user(); if (!u) return 'Not signed in.';
      const e = pwError(next); if (e) return e;
      if (server) {
        try { await api('POST', '/api/me/password', { form: { current, next } }); return null; } catch (err) { return err.message; }
      }
      if (!U.checkPassword(current, u.pass)) return 'Your current password is wrong.';
      u.pass = U.makePassword(next); this.save(); return null;
    },
    async logout() {
      if (server) {
        await this.flush();
        try { await api('POST', '/api/logout', { form: { which: 'student' } }); } catch (e) { /* signed out anyway */ }
        if (!adminSession) data.users = {};
        data.current = null; lastSent.mine = ''; return;
      }
      data.current = null; this.save();
    },
    /** The signed-in student deletes their own account. */
    async deleteUser(key) {
      if (server) { await api('DELETE', '/api/me'); lastSent.mine = ''; }
      delete data.users[key]; if (data.current === key) data.current = null;
      if (!server) this.save();
    },

    // ---------- Admin account (kept apart from students; its own session) ----------
    get adminName() { return data.admin.username; },
    get adminMustChange() { return !!data.admin.mustChange; },
    isAdmin() { return server ? adminSession : sessionStorage.getItem(ADMIN_SESSION) === data.admin.hash; },
    /** Browser-only mode: true or false. Server mode: a promise of true, false (wrong details) or an error message. */
    adminSignIn(username, password) {
      if (server) {
        return api('POST', '/api/login', { form: { username, password, role: 'admin' } })
          .then(() => reloadState(true)).then(() => true)
          .catch((err) => (err.status === 401 ? false : err.message));
      }
      const a = data.admin;
      if ((username || '').trim().toLowerCase() !== a.username || !U.checkPassword(password, a)) return false;
      sessionStorage.setItem(ADMIN_SESSION, a.hash); return true;
    },
    async adminSignOut() {
      if (server) {
        try { await api('POST', '/api/logout', { form: { which: 'admin' } }); } catch (e) { /* signed out anyway */ }
        adminSession = false; data.admin.username = '';
        const mine = this.user(); data.users = mine ? { [data.current]: mine } : {};
        return;
      }
      sessionStorage.removeItem(ADMIN_SESSION);
    },
    /** Change admin username and/or password. Returns an error string or null. */
    async adminUpdate({ current, username, password }) {
      if (server) {
        if (password) { const e = pwError(password); if (e) return e; }
        try { const r = await api('POST', '/api/admin/account', { form: { current, username: username || '', password: password || '' } }); data.admin.username = r.admin; return null; } catch (err) { return err.message; }
      }
      const a = data.admin;
      if (!U.checkPassword(current, a)) return 'Your current password is wrong.';
      const name = (username || a.username).trim().toLowerCase();
      if (!USERNAME_RE.test(name)) return 'Username must be 3–20 characters: letters, numbers, dot, dash or underscore.';
      if (name !== a.username && data.users[name]) return 'A student already uses that username.';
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
    async adminResetStudentPassword(key, password) {
      if (!this.isAdmin()) return 'Admin only.';
      const u = data.users[key]; if (!u) return 'No such student.';
      const e = pwError(password); if (e) return e;
      if (server) {
        try { await api('POST', '/api/admin/reset-password', { form: { username: key, password } }); return null; } catch (err) { return err.message; }
      }
      u.pass = U.makePassword(password); this.save(); return null;
    },
    async adminDeleteUser(key) {
      if (!this.isAdmin()) return;
      if (server) await api('DELETE', '/api/admin/student', { query: { u: key } });
      delete data.users[key]; if (data.current === key) data.current = null;
      if (!server) this.save();
    },
    /** Admin, server mode: upload students that already have password hashes. Returns how many were skipped. */
    async adminPutUsers(entries) {
      if (!server || !this.isAdmin()) return 0;
      const skipped = await putUsers(entries);
      await reloadState(true);
      return skipped;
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
    // Full backup (admin only): every account and custom question. The server-mode backup has the same format,
    // without the admin account, so a backup from either mode restores in either mode.
    async exportJson() {
      if (!this.isAdmin()) throw new Error('Admin only.');
      if (server) return JSON.stringify(await api('GET', '/api/admin/backup'), null, 2);
      return JSON.stringify(data, null, 2);
    },
    /** Returns a message for the admin when some accounts could not be restored, otherwise nothing. */
    async importJson(text) {
      if (!this.isAdmin()) throw new Error('Admin only.');
      const d = JSON.parse(text); if (!d || typeof d.users !== 'object') throw new Error('Not a full platform backup file');
      if (server) {
        const skipped = await putUsers(Object.entries(d.users));
        data.custom = Array.isArray(d.custom) ? d.custom : [];
        queuePush(); await this.flush(); await reloadState(true);
        return skipped ? `Backup restored. ${skipped} old account(s) without a password were skipped.` : null;
      }
      const keepAdmin = data.admin;
      data = migrate(d);
      if (!d.admin) data.admin = keepAdmin; // an old v1 backup must not reset the admin password
      data.current = null; this.save();
      return null;
    },
    async resetAll() {
      if (!this.isAdmin()) return;
      if (server) { await api('POST', '/api/admin/erase-all'); data.users = {}; data.current = null; data.custom = []; lastSent.custom = '[]'; lastSent.mine = ''; return; }
      const a = data.admin; data = blank(); data.admin = a; this.save();
    },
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
