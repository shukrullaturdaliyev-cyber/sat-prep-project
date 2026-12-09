/* SAT Prep Test Platform: UI, router and runners. Vanilla JS, no build step. */
(function () {
  'use strict';
  const $app = document.getElementById('app');
  const $modal = document.getElementById('modal-root');
  const esc = U.escapeHtml;
  const LETTERS = ['A', 'B', 'C', 'D'];
  const DESMOS_URL = 'https://www.desmos.com/api/v1.9/calculator.js?apiKey=dcb31709b452b1cf9dc26972add0fda6'; // Desmos public demo key; get your own key for production

  // ======================= Icons & logo =======================
  const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const ICON = {
    test: I('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 13l2 2 4-4"/>'),
    globe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9s1.3-6.5 3.8-9z"/>'),
    fire: I('<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 3-5 5-5 8 0 4 3 7 7 7z"/>'),
    book: I('<path d="M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1z"/><path d="M12 6v14"/>'),
    chart: I('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-6"/>'),
    cap: I('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'),
    gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    timer: I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>'),
    calc: I('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h.01M12 18h.01M16 18h.01"/>'),
    ref: I('<path d="M4 4h16v16H4z"/><path d="M8 8l8 8M16 8l-8 8" opacity=".0"/><path d="M8 9h3M9.5 7.5v3M13 9h3M8 15l3-3M8 12l3 3M13 14h3M13 16h3"/>'),
    exit: I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>'),
    flag: I('<path d="M5 21V4h11l-2 4 2 4H5"/>'),
    funnel: I('<path d="M3 4h18l-7 8v6l-4 2v-8z"/>'),
    bulb: I('<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>'),
    check: I('<path d="M5 12l5 5 9-10"/>'),
    arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    home: I('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    trophy: I('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
    target: I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'),
    bolt: I('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
    alert: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>'),
    clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),
    users: I('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    list: I('<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>'),
    eye: I('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    calendar: I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    menu: I('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    chevL: I('<path d="M15 6l-6 6 6 6"/>'),
    chevR: I('<path d="M9 6l6 6-6 6"/>'),
    chevD: I('<path d="M6 9l6 6 6-6"/>'),
    trend: I('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
    x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    monitor: I('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    dots: I('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'),
  };
  const LOGO = `<svg viewBox="0 0 200 200" role="img" aria-label="SAT Prep logo">
    <circle cx="100" cy="100" r="94" fill="#fff" stroke="#e0623a" stroke-width="8"/>
    <circle cx="100" cy="100" r="76" fill="none" stroke="#1f2272" stroke-width="3"/>
    <circle cx="10" cy="108" r="7" fill="#1f2272"/><circle cx="190" cy="108" r="7" fill="#1f2272"/>
    <text x="100" y="50" font-size="15" fill="#1f2272" text-anchor="middle" font-family="Arial">★ ★ <tspan font-size="21">★</tspan> ★ ★</text>
    <path d="M60 58 H140 V110 C140 136 121 152 100 162 C79 152 60 136 60 110 Z" fill="#1f2272" stroke="#e0623a" stroke-width="5"/>
    <path d="M100 62 V118 M63 118 H137" stroke="#fff" stroke-width="2.5"/>
    <text x="81" y="107" font-size="38" fill="#fff" text-anchor="middle" font-family="Arial">S</text>
    <text x="119" y="107" font-size="38" fill="#fff" text-anchor="middle" font-family="Arial">A</text>
    <path d="M84 128 c6-3 12-3 16 1 c4-4 10-4 16-1 v12 c-6-3-12-3-16 1 c-4-4-10-4-16-1z" fill="#fff"/>
    <text x="100" y="153" font-size="10" fill="#fff" text-anchor="middle" font-family="Arial">SAT</text>
  </svg>`;

  // ======================= Theme: light / dark / system =======================
  const THEMES = [['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'System', 'monitor']];
  const themePref = () => localStorage.getItem('satprep.theme') || 'system';
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const p = themePref(), t = p === 'system' ? (sysDark.matches ? 'dark' : 'light') : p;
    document.documentElement.dataset.theme = t;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0b0b0d' : '#f5f5f7';
  }
  sysDark.addEventListener('change', () => { if (themePref() === 'system') applyTheme(); });
  applyTheme();
  const themeSwitch = () => `<div class="theme-sw" role="radiogroup" aria-label="Theme">${THEMES.map(([k, l, ic]) => `<button role="radio" aria-checked="${themePref() === k}" class="${themePref() === k ? 'on' : ''}" data-act="theme" data-t="${k}" title="${l}">${ICON[ic]}<span>${l}</span></button>`).join('')}</div>`;

  // ======================= Small helpers =======================
  const pct = (c, t) => (t ? Math.round((100 * c) / t) : 0);
  const domainName = (id) => (QB.domainById[id] || {}).name || id;
  const skillName = (id) => (QB.skillById[id] || {}).name || id;
  const secName = (id) => (QB.sectionById[id] || {}).name || 'Math';
  const secOfSkill = (id) => QB.sectionOf((QB.skillById[id] || {}).domain);
  const TEST_KINDS = {
    full: { title: 'Full SAT', meta: '98 questions · 2 h 14 min · 400–1600' },
    rw: { title: 'Reading & Writing', meta: '54 questions · 64 min · 200–800' },
    math: { title: 'Math', meta: '44 questions · 70 min · 200–800' },
  };
  const diffBadge = (d) => !d ? '' : `<span class="heat ${d}" title="Difficulty"><i><span></span></i>${d[0].toUpperCase() + d.slice(1)}</span>`;
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }
  function modal(html) {
    $modal.innerHTML = `<div class="modal-back" data-act="close-modal-back"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    const f = $modal.querySelector('button, input'); if (f) f.focus();
  }
  const closeModal = () => { $modal.innerHTML = ''; };
  function route() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(qs || '') };
  }
  const go = (h) => { if (location.hash === h) render(); else location.hash = h; };

  // ======================= Shell: sidebar + top bar =======================
  const SIDE = [
    ['Overview', [['', 'Home', 'home'], ['results', 'Performance', 'chart'], ['leaderboard', 'Leaderboard', 'trophy']]],
    ['Exams', [['#/tests', 'SAT', 'test'], ['#/exams?f=AP', 'AP', 'book'], ['#/exams?f=CSCA', 'CSCA', 'globe'], ['#/exams?f=ACT', 'ACT', 'calc']]],
    ['Practice', [['tests', 'Practice test', 'test'], ['drills', 'Topic drills', 'target'], ['hard', 'Hard Files', 'fire'], ['mistakes', 'Mistakes log', 'alert']]],
    ['Study abroad', [['universities', 'Universities', 'cap'], ['countries', 'Exams by country', 'flag']]],
    ['Account', [['profile', 'Profile', 'user']]],
  ];
  const PAGE_TITLE = { '': 'Home', learn: 'Practice', tests: 'Practice test', test: 'Practice test', drills: 'Topic drills', practice: 'Practice', hard: 'Hard Files', mistakes: 'Mistakes log', results: 'Performance', leaderboard: 'Leaderboard', profile: 'Profile', exams: 'Exams abroad', '#/exams?f=AP': 'AP exams', '#/exams?f=CSCA': 'CSCA exams', '#/exams?f=ACT': 'ACT', countries: 'Exams by country', universities: 'Universities' };
  const NAV_GROUP = { learn: 'tests', practice: 'drills' };
  const BRAND = `SAT <b>Prep</b>`;
  const sideState = () => { try { return JSON.parse(localStorage.getItem('satprep.side') || '{}'); } catch (e) { return {}; } };
  const saveSide = (v) => localStorage.setItem('satprep.side', JSON.stringify(v));
  function sidebar(active, groups, home, badge) {
    const st = sideState();
    return `<aside class="side" id="side">
      <div class="side-head"><a class="brand" href="${home}">${LOGO}<span>${BRAND}${badge ? `<small>${badge}</small>` : ''}</span></a>
        <button class="side-min" data-act="side-min" title="Collapse menu" aria-label="Collapse menu">${ICON.chevL}</button></div>
      <nav class="side-nav" aria-label="Main">${groups.map(([g, items]) => `<div class="side-group ${st['g:' + g] ? 'closed' : ''}">
        <button class="side-label" data-act="side-group" data-g="${g}">${g}${ICON.chevD}</button>
        <div class="side-items">${items.map(([k, l, ic, cnt]) => `<a href="${k.startsWith('#') ? k : '#/' + k}" class="${active === k ? 'active' : ''}" title="${l}">${ICON[ic]}<span>${l}</span>${cnt ? `<em>${cnt}</em>` : ''}</a>`).join('')}</div></div>`).join('')}</nav>
      <div class="side-foot"><div class="cap">Theme</div>${themeSwitch()}</div>
    </aside><div class="side-back" data-act="side-close"></div>`;
  }
  function frame(side, title, right, body, foot) {
    const min = sideState().min ? 'min' : '';
    return `<div class="app ${min}">${side}<div class="app-main">
      <header class="appbar"><button class="iconbtn menu-btn" data-act="side-open" aria-label="Open menu">${ICON.menu}</button><h1 class="appbar-title">${title}</h1><span class="spacer"></span>${right}</header>
      <main>${body}</main><div class="footer">${foot}</div></div></div>`;
  }
  function shell(active, body) {
    const u = Store.user(), miss = mistakes(u).length;
    const key = NAV_GROUP[active] ?? active;
    const groups = SIDE.map(([g, items]) => [g, items.map((it) => (it[0] === 'mistakes' && miss ? [...it, miss] : it))]);
    return frame(sidebar(key, groups, '#/'), PAGE_TITLE[active] ?? 'SAT Prep',
      `<a class="userchip" href="#/profile" title="Your profile"><span class="avatar">${esc(u.name[0].toUpperCase())}</span><span>${esc(u.name.split(' ')[0])}</span></a>
       <button class="iconbtn" data-act="logout" title="Sign out" aria-label="Sign out">${ICON.exit}</button>`,
      body, 'SAT Prep · Not affiliated with the College Board.');
  }

  const ADMIN_NAV = [['overview', 'Overview', 'home'], ['students', 'Students', 'users'], ['activity', 'Activity', 'clock'], ['content', 'Tests & content', 'chart'],
    ['questions', 'Questions', 'list'], ['add', 'Add question', 'plus'], ['preview', 'Generator preview', 'eye'], ['settings', 'Account & data', 'gear']];
  function adminShell(active, body) {
    const nav = ADMIN_NAV.map(([k, l, ic]) => [`#/admin?tab=${k}`, l, ic]);
    const groups = [['Analytics', nav.slice(0, 4)], ['Content', nav.slice(4, 7)], ['Settings', [nav[7], ['#/', 'Student site', 'home']]]];
    return frame(sidebar(`#/admin?tab=${active === 'student' ? 'students' : active}`, groups, '#/admin', 'Admin'), active === 'student' ? 'Student' : (ADMIN_NAV.find((x) => x[0] === active) || [, 'Admin'])[1],
      `<span class="userchip"><span class="avatar">${ICON.gear}</span><span>${esc(Store.adminName)}</span></span>
       <button class="iconbtn" data-act="admin-logout" title="Sign out of admin" aria-label="Sign out of admin">${ICON.exit}</button>`,
      body, 'Admin Panel · students never see this area.');
  }

  // ======================= Router =======================
  let ticker = null;
  function render() {
    try { renderPage(); } catch (err) {
      console.error(err);
      $app.innerHTML = `<div class="auth"><div class="auth-card"><div class="card auth-box stack"><h2 style="margin:0">Something went wrong</h2>
        <p class="muted" style="margin:0">This page could not be shown (${esc(err.message)}).</p><a class="btn btn-accent" href="#/">Go to Home</a></div></div></div>`;
    }
  }
  function renderPage() {
    clearInterval(ticker); ticker = null;
    closeModal();
    const { parts, params } = route();
    const page = parts[0] || '';
    window.scrollTo(0, 0);
    // The admin area has its own account and session, separate from students.
    if (page === 'admin') return Store.isAdmin() ? renderAdmin(params.get('tab') || 'overview', params.get('edit'), params) : renderAdminLogin();
    const u = Store.user();
    if (!u) return page === '' ? renderLanding() : renderLogin(page === 'signup' ? 'signup' : 'signin');
    if (page === 'signup' || page === 'signin') return go('#/');
    switch (page) {
      case '': return renderDashboard();
      case 'learn': return renderLearn();
      case 'mistakes': return renderMistakes();
      case 'tests': return renderTests();
      case 'test': return u.inProgress ? renderExam(true) : go('#/tests');
      case 'hard': return parts[1] ? openHardFile(parts[1]) : renderHardFiles(params.get('d') || 'alg');
      case 'drills': return renderDrills(params.get('d') || 'alg');
      case 'practice': return practice ? renderPractice() : go('#/drills');
      case 'results': return parts[1] ? renderResult(parts[1]) : renderResults(params.get('f') || 'all');
      case 'profile': return renderProfile();
      case 'exams': return renderExams(params.get('f') || 'all');
      case 'countries': return renderCountries();
      case 'universities': return renderUniversities(params.get('in') || 'abroad', params.get('edit') === '1');
      case 'leaderboard': return renderLeaderboard(params.get('by') || 'score');
      default: return go('#/');
    }
  }

  // ======================= Landing, sign in / sign up =======================
  // One sample question for signed-out visitors: answer it, then see the explanation.
  const DEMO = {
    skill: 'Words in Context', difficulty: 'medium', answer: 1,
    stem: '<div class="passage">The engineer’s field notes were remarkably <span class="blank">______</span>: every measurement was recorded to the tenth of a millimeter, and every change to the design was dated and explained.</div><p class="prompt">Which choice completes the text with the most logical and precise word or phrase?</p>',
    choices: ['casual', 'meticulous', 'brief', 'optimistic'],
    recipe: 'The colon promises an example of the missing word: measurements to a tenth of a millimeter, every change dated and explained. That is extreme care, so <b>meticulous</b> fits. “Brief” is the trap: the notes are precise, not short.',
  };
  let demoPick = null, demoStart = Date.now();
  // Campus photos for the landing page: local copies (img/landing/) of Wikimedia Commons files, credited in the footer.
  const LAND_PHOTOS = {
    usa: ['MIT, Killian Court', 'MIT_Killian_Court.jpg', 'Madcoverboy, CC BY-SA 3.0'],
    uk: ['Oxford, Radcliffe Camera', 'Radcliffe_Camera_Oxford_2018_02.jpg', 'Julian Herzog, CC BY 4.0'],
    canada: ['University of Toronto', 'Toronto_University_College_1.jpg', 'GoginkLobabi, CC BY-SA 4.0'],
    china: ['Tsinghua University', 'Tsinghua_University_-_snowy_path_to_white_gate.JPG', 'pfctdayelise, CC BY-SA 2.5'],
    korea: ['Seoul National University', 'SeoulNatlUnivMainGateAtNight.jpg', 'Deuterium 001, CC BY 3.0'],
    japan: ['University of Tokyo, Yasuda Auditorium', 'Yasuda_Auditorium_-_Tokyo_University_2.jpg', 'Kakidai, CC BY-SA 4.0'],
    turkey: ['Boğaziçi University', 'Wisteria_south_campus_Bogazici_University_2022.jpg', 'Furkan Akkurt, CC BY-SA 4.0'],
    italy: ['Politecnico di Milano', 'PoliMi_main_building.jpg', 'Pasafr, CC BY-SA 4.0'],
    malaysia: ['Universiti Malaya', 'Universiti_Malaya_KL_gate.jpg', '*angys*, CC BY-SA 4.0'],
  };
  // [university id, landing photo key]: abroad ones reuse the country photos above; Uzbek ones have img/landing/<id>.jpg.
  const LAND_UNIS = [['mit', 'usa'], ['oxford', 'uk'], ['utokyo', 'japan'], ['bogazici', 'turkey'], ['nuuz', 'nuuz'], ['ttpu', 'ttpu']];
  const LAND_COUNTRY = { USA: 'usa', UK: 'uk', Canada: 'canada', China: 'china', 'South Korea': 'korea', Japan: 'japan', Turkey: 'turkey', Italy: 'italy', Malaysia: 'malaysia' };
  const landImg = (key, alt, cls = '') => `<img class="${cls}" src="img/landing/${key}.jpg" alt="${esc(alt)}" loading="lazy" onerror="this.style.visibility='hidden'">`;

  // Real photos for the four "road" steps (img/landing/road-N.jpg), from Wikimedia Commons.
  const LAND_ROAD = [
    ['Students studying', 'Sias_Library_-_Students_Studying_2017.jpg', 'Gary Todd, CC0'],
    ['Students in a library', 'Students_and_Readers_in_the_Library_2.jpg', 'Bjeweld, CC0'],
    ['Study hall', 'DTU_exam_building_101_photo_1.jpg', 'Nillerdk, CC BY-SA 3.0'],
    ['Graduation caps', 'Graduation-cap-g6c3c0e4d0_1920.jpg', 'McElspeth, CC0'],
  ];
  // The hero's moving picture: the crest at the centre of the logo's orange and navy rings, with the exams in orbit.
  function orbitSvg() {
    const ORB = 'M10 300 a290 92 0 1 0 580 0 a290 92 0 1 0 -580 0';
    const chip = (label, begin) => `<g class="orb-chip"><rect x="-32" y="-15" width="64" height="30" rx="15" fill="#0d0f2b" stroke="#f4885f" stroke-opacity=".7"/>
      <text y="5" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Plus Jakarta Sans, Arial">${label}</text>
      <animateMotion dur="28s" begin="${begin}s" repeatCount="indefinite" path="${ORB}"/></g>`;
    const crest = LOGO.replace('<svg ', '<svg x="250" y="250" width="100" height="100" ');
    return `<svg viewBox="-30 -30 660 660">
      <defs>
        <radialGradient id="orbCore"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#ffd9c9"/><stop offset=".45" stop-color="#e0623a" stop-opacity=".55"/><stop offset="1" stop-color="#e0623a" stop-opacity="0"/></radialGradient>
        <linearGradient id="orbSwirl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb08f"/><stop offset=".55" stop-color="#e0623a"/><stop offset="1" stop-color="#e0623a" stop-opacity="0"/></linearGradient>
        <linearGradient id="orbNavy" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f95ff"/><stop offset="1" stop-color="#3a3fb8" stop-opacity="0"/></linearGradient>
        <filter id="orbGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <circle cx="300" cy="300" r="285" fill="none" stroke="#f6a582" stroke-width="2.5" opacity=".75" filter="url(#orbGlow)"/>
      <g class="orb-spin slow"><circle cx="300" cy="300" r="255" fill="none" stroke="#7d83f0" stroke-width="2" stroke-dasharray="3 12" stroke-linecap="round" opacity=".55"/></g>
      <g class="orb-spin"><circle cx="300" cy="300" r="210" fill="none" stroke="url(#orbSwirl)" stroke-width="20" stroke-linecap="round" stroke-dasharray="900 420" filter="url(#orbGlow)"/></g>
      <g class="orb-spin rev"><circle cx="300" cy="300" r="170" fill="none" stroke="url(#orbNavy)" stroke-width="8" stroke-linecap="round" stroke-dasharray="560 510" filter="url(#orbGlow)"/></g>
      <circle cx="300" cy="300" r="130" fill="none" stroke="#f4885f" stroke-width="1.5" opacity=".45"/>
      <circle class="orb-pulse" cx="300" cy="300" r="120" fill="url(#orbCore)"/>
      ${crest}
      <g transform="rotate(-14 300 300)">
        <path d="${ORB}" fill="none" stroke="#fff" stroke-width="3" opacity=".9" filter="url(#orbGlow)"/>
        <g class="orb-chip"><path d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5 Z" fill="#fff" filter="url(#orbGlow)"/><animateMotion dur="14s" repeatCount="indefinite" path="${ORB}"/></g>
        ${chip('SAT', 0)}${chip('AP', -7)}${chip('CSCA', -14)}${chip('ACT', -21)}
      </g>
    </svg>`;
  }
  // Twinkling, slowly drifting stars behind the hero. Stops by itself when the landing page is left.
  function startStars() {
    const c = document.getElementById('landStars');
    if (!c) return;
    const ctx = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) document.querySelector('.land-orbit svg')?.pauseAnimations();
    let w = 0, h = 0, stars = [];
    const size = () => {
      const r = c.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round((w * h) / 4200) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.3 + 0.3, a: Math.random() * 6.3, s: 0.4 + Math.random() * 1.6, v: 0.03 + Math.random() * 0.1, warm: Math.random() < 0.14 }));
      if (still) draw(0);
    };
    const draw = (t) => {
      if (!c.isConnected) return;
      ctx.clearRect(0, 0, w, h);
      for (const st of stars) {
        ctx.globalAlpha = still ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(st.a + (t / 1000) * st.s));
        ctx.fillStyle = st.warm ? '#f6a582' : '#ffffff';
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.283); ctx.fill();
        if (!still) { st.y -= st.v; if (st.y < -2) { st.y = h + 2; st.x = Math.random() * w; } }
      }
      if (!still) requestAnimationFrame(draw);
    };
    if (window.__landStarsResize) window.removeEventListener('resize', window.__landStarsResize);
    window.__landStarsResize = size; window.addEventListener('resize', size);
    size(); if (!still) requestAnimationFrame(draw);
  }
  // The 1600 built out of particles, in the band above the exams section.
  // js/particles.js explains the technique and refuses to run when WebGL, instancing
  // or motion is not available, in which case the plain number stays on screen.
  function startDust() {
    if (window.__landDust) { window.__landDust.destroy(); window.__landDust = null; }
    const c = document.getElementById('landDust');
    if (!c || !window.Particles) return;
    const stage = c.closest('.ld-stage');
    const live = (on) => stage && stage.classList.toggle('ld-live', on);
    window.__landDust = Particles.mount(c, {
      text: '1600',
      font: '400 230px "Instrument Serif", "Iowan Old Style", Georgia, serif',
      sourceWidth: 620, sourceHeight: 255,
      size: 0.6, push: 45,
      // The same gradient and glow as the planet in the hero: white core, warm rim.
      palette: ['#ffffff', '#f6a582', '#e0623a'], glow: true, gain: 0.72, rampScale: 1.45,
      onReady: () => live(true),
      onFail: () => live(false),
    });
  }
  function renderLanding() {
    const done = demoPick !== null, ok = demoPick === DEMO.answer;
    if (!done && !ticker) { demoStart = Date.now(); ticker = setInterval(() => { const el = document.getElementById('demoClock'); if (!el) return clearInterval(ticker); el.textContent = U.fmtTime((Date.now() - demoStart) / 1000); }, 1000); }
    const bar = (l, v) => `<div class="pv-bar"><div><span>${l}</span><span class="tnum">${v}%</span></div><i><b style="width:${v}%"></b></i></div>`;

    // Everything below is counted from the loaded data, so the page stays true when content is added.
    const exams = Exams.list(), sets = PracticeTests.list(), abroad = sets.filter((t) => t.exam);
    const qCount = (list) => list.reduce((n, t) => n + Object.values(t.modules).reduce((k, m) => k + m.q.length, 0), 0);
    const byFamily = (f) => exams.filter((e) => e.family === f);
    const famQs = (f) => qCount(abroad.filter((t) => (Exams.get(t.exam) || {}).family === f));
    const satReal = sets.filter((t) => !t.exam);
    const short = (e) => e.name.replace(/^AP |^CSCA /, '').replace(': Algebra-Based', '').replace('Professional ', '');
    const guide = Exams.guide(), unis = Unis.list();
    const sample = { sat: 1480, ap5: 3, ap4: 1, national: 160 };

    const families = [
      { k: 'usa', tag: 'Digital SAT', title: 'Adaptive SAT, scored 400–1600', text: 'Full tests with two adaptive modules per section, a timer and Desmos, plus drills for every skill.',
        chips: ['Reading & Writing', 'Math', `${satReal.length} real exam${satReal.length === 1 ? '' : 's'}`, 'Hard Files'], n: null, cta: 'Start the SAT' },
      { k: 'uk', tag: 'AP', title: `${byFamily('AP').length} AP subjects`, text: 'Exam-style multiple choice for the subjects students take for credit and stronger applications abroad.',
        chips: byFamily('AP').map(short), n: famQs('AP') },
      { k: 'china', tag: 'CSCA', title: 'China’s test for international students', text: 'Practice for the CSCA that Chinese universities and CSC scholarships ask for.',
        chips: byFamily('CSCA').map(short), n: famQs('CSCA') },
      { k: 'canada', tag: 'ACT', title: 'The other US admission test', text: 'Many universities accept the ACT in place of the SAT. Practise its English section, timed and scored instantly.',
        chips: ['English section', 'Scored 1–36', 'Accepted instead of the SAT'], n: famQs('ACT') },
    ];
    const uniTiles = LAND_UNIS.map(([id, img]) => [Unis.get(id), img]).filter(([u]) => u).map(([u, img]) => {
      const m = Unis.match(u, sample), r = m.reasons.find((x) => x.ok === true) || m.reasons.find((x) => x.ok === false), why = r ? (r.ok ? '✓ ' : '• ') + r.text : '';
      return `<div class="lu-card">${landImg(img, u.name + ' campus')}
        <div class="lu-info"><span class="fit ${m.fit}">${Unis.LABEL[m.fit]}</span><b>${esc(u.short || u.name)}</b><span>${esc(u.city)} · ${esc(u.type)}</span>
        ${why ? `<small>${esc(why.split(':')[0])}</small>` : ''}</div></div>`;
    }).join('');
    const countryTiles = guide.filter((c) => LAND_COUNTRY[c.country]).map((c) => {
      const key = LAND_COUNTRY[c.country], tests = (c.exams || []).slice(0, 2).map((x) => x.split(' (')[0]);
      return `<a class="lc-card" href="#/signup">${landImg(key, LAND_PHOTOS[key][0])}
        <div class="lc-info"><span class="lc-flag">${c.flag || ''}</span><b>${esc(c.country)}</b>
        <ul>${tests.map((t) => `<li title="${esc(t)}">${esc(t)}</li>`).join('')}</ul><small>${esc(LAND_PHOTOS[key][0])}</small></div></a>`;
    }).join('');
    const credits = [
      ...Object.entries(LAND_PHOTOS).map(([, [what, file, by]]) => `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}" target="_blank" rel="noopener">${esc(what)}</a> (${esc(by)})`),
      ...LAND_ROAD.map(([what, file, by]) => `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}" target="_blank" rel="noopener">${esc(what)}</a> (${esc(by)})`),
      ...LAND_UNIS.filter(([id, img]) => id === img).map(([id]) => Unis.get(id)).filter((u) => u && u.imagePage).map((u) => `<a href="${esc(u.imagePage)}" target="_blank" rel="noopener">${esc(u.short || u.name)}</a> (${esc(u.imageCredit || '')})`),
    ];
    const stat = (n, l) => `<div><b class="tnum">${n}</b><span>${l}</span></div>`;

    const road = [
      ['Step 1', 'Find your level', 'Take a full adaptive SAT or one section. You get a 400–1600 score and your weakest skills right away.'],
      ['Step 2', 'Fix weak skills', 'Topic drills and Hard Files go after the skills that cost you points, with an explanation for every answer.'],
      ['Step 3', 'Learn from every mistake', 'Your mistakes log brings wrong answers back until you get them right, and your study plan counts down to test day.'],
      ['Step 4', 'Choose your universities', `Add your SAT, ACT, AP or national test score and see which of ${unis.length} universities are likely, target or reach.`],
    ];
    const why = [
      ['Every test in one place', 'SAT, AP, CSCA and ACT practice with real timing and instant scores.'],
      ['Scores that turn into a plan', 'Each result shows what to study next and which universities it opens.'],
      ['Uzbekistan and abroad', `Uzbek universities and the national test (BMBA) next to the exam rules of ${guide.length} countries.`],
      ['Free to start', 'Create an account and start a full practice test in under a minute.'],
    ];

    $app.innerHTML = `<div class="land">
      <header class="land-top"><a class="brand" href="#/">${LOGO}<span>${BRAND}</span></a>
        <nav class="land-nav"><button data-act="land-go" data-to="l-road">How it works</button><button data-act="land-go" data-to="l-exams">Exams</button><button data-act="land-go" data-to="l-try">Try a question</button><button data-act="land-go" data-to="l-unis">Universities</button><button data-act="land-go" data-to="l-countries">Countries</button></nav>
        <span class="spacer"></span>
        <a class="land-login" href="#/signin">Log in</a><a class="land-start" href="#/signup">Start free</a></header>

      <div class="land-space">
        <canvas class="land-stars" id="landStars" aria-hidden="true"></canvas>
        <section class="land-hero">
          <div class="land-copy">
            <button class="land-new" data-act="land-go" data-to="l-unis"><span>New</span>University matches from your scores</button>
            <h1>Every test between you and <em>your university.</em></h1>
            <p class="lead">Digital SAT practice, plus the AP, CSCA and ACT, and a university matcher that shows where your scores can take you.</p>
            <div class="land-ctas"><a class="land-start lg" href="#/signup">Start free ${ICON.arrow}</a>
              <button class="land-ghost lg" data-act="land-go" data-to="l-try">Try a question first</button></div>
            <p class="land-note">Free to start. Scores, mistakes and universities saved in one place.</p>
          </div>
          <div class="land-orbit" aria-hidden="true">${orbitSvg()}</div>
        </section>

        <section class="land-stats">
          ${stat(exams.length + 1, 'exams covered')}${stat(qCount(sets), 'questions in practice sets')}${stat(sets.length, 'fixed practice sets')}${stat(guide.length, 'countries in the guide')}${stat(unis.length, 'universities matched')}
        </section>

        <section class="land-road" id="l-road">
          <h2>Your road to a university offer.</h2>
          <div class="lr-grid">${road.map(([step, title, text], i) => `<article class="lr-card">
            <div class="lr-photo">${landImg('road-' + (i + 1), title)}</div>
            <div class="lr-body"><span class="lr-step">${step}</span><h3>${title}</h3><p>${text}</p></div></article>`).join('')}</div>
          <div class="lr-why"><div class="lr-why-head">Why students use it</div>
            <ul>${why.map(([t, d]) => `<li>${ICON.check}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ul></div>
        </section>
      </div>

      <section class="land-dust" id="l-dust">
        <div class="ld-inner">
          <div class="ld-copy">
            <div class="land-eyebrow">The number you are working towards</div>
            <h2>A perfect Digital SAT is 1600.</h2>
            <p>Every practice test here is marked the way the real one is, out of 1600, with the Reading and Writing and Math sections scored separately. You always know the gap you still have to close.</p>
            <a class="land-start" href="#/signup">Start free ${ICON.arrow}</a>
          </div>
          <div class="ld-stage">
            <canvas class="ld-canvas" id="landDust" aria-hidden="true"></canvas>
            <div class="ld-plain" aria-hidden="true">1600</div>
            <p class="ld-hint">Move your cursor across the number.</p>
          </div>
        </div>
      </section>

      <section class="land-sec" id="l-exams">
        <div class="land-head"><div class="land-eyebrow">One place for every test</div><h2>From the SAT to the tests universities abroad ask for</h2>
          <p>Pick the exam, practise under real timing, and see your score and weak topics right after.</p></div>
        <div class="lf-grid">${families.map((f) => `<article class="lf-card">
          <div class="lf-photo">${landImg(f.k, LAND_PHOTOS[f.k][0])}<span class="lf-tag">${f.tag}</span></div>
          <div class="lf-body"><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p>
            <div class="lf-chips">${f.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
            <div class="lf-foot">${f.n != null ? `<span class="muted small">${f.n} practice questions</span>` : '<span class="muted small">Unlimited practice</span>'}<a href="#/signup">${f.cta || 'Practise'} ${ICON.arrow}</a></div></div>
        </article>`).join('')}</div>
      </section>

      <section class="land-sec land-try" id="l-try">
        <div class="land-try-copy"><div class="land-eyebrow">Try it now</div><h2>Answer a real-style question</h2>
          <p>Every question has a timer, and every answer comes with an explanation of the trap. After a full test you get a score report and the topics to work on next.</p>
          <div class="pv-card">
            <div class="cap">Score report</div>
            <div class="pv-total tnum">1480</div>
            <div class="pv-split"><div><span>Reading &amp; Writing</span><b class="tnum">730</b></div><div><span>Math</span><b class="tnum">750</b></div></div>
            <div class="cap" style="margin-top:22px">Focus next</div>
            ${bar('Transitions', 68)}${bar('Nonlinear functions', 74)}${bar('Inferences', 81)}
          </div>
        </div>
        <div class="demo">
          <div class="demo-head"><span>${ICON.clock}<span id="demoClock" class="tnum">${U.fmtTime(0)}</span></span><span>${DEMO.skill}</span></div>
          <div class="demo-body">
            <div class="stem">${DEMO.stem}</div>
            <div class="choices">${DEMO.choices.map((c, i) => {
              const cls = ['choice'];
              if (done && i === DEMO.answer) cls.push('correct');
              if (done && i === demoPick && !ok) cls.push('wrong');
              return `<div class="choice-row"><button class="${cls.join(' ')}" data-act="demo-choose" data-i="${i}" ${done ? 'disabled' : ''}><span class="letter">${done && i === DEMO.answer ? '✓' : LETTERS[i]}</span><span class="content">${c}</span></button></div>`;
            }).join('')}</div>
            ${done ? `<div class="feedback ${ok ? 'ok' : 'no'}"><h4>${ok ? 'Correct' : 'Not quite: the answer is B'}</h4>
              <div class="exp">${DEMO.recipe}</div>
              <div style="margin-top:14px"><a class="btn btn-accent btn-sm" href="#/signup">Get more like this ${ICON.arrow}</a></div></div>` : ''}
          </div>
        </div>
      </section>

      <section class="land-sec" id="l-unis">
        <div class="land-head"><div class="land-eyebrow">Universities</div><h2>Enter your scores, see where you fit</h2>
          <p>Add your SAT, ACT, AP or national test result and every university is sorted into likely, target and reach, with the reason for each.</p></div>
        <div class="lu-wrap">
          <div class="lu-profile">
            <div class="cap">Example scores</div>
            <div class="lu-scores"><div><span>SAT</span><b class="tnum">${sample.sat}</b></div><div><span>AP exams at 4–5</span><b class="tnum">${sample.ap5 + sample.ap4}</b></div><div><span>National test</span><b class="tnum">${sample.national}</b></div></div>
            <ul class="lu-how"><li>${ICON.check}SAT/ACT ranges and minimums, and AP rules</li><li>${ICON.check}Uzbek rules: the SAT route and the national test (BMBA)</li><li>${ICON.check}Very selective schools stay a reach for everyone</li></ul>
            <a class="btn btn-accent" href="#/signup">Check my universities ${ICON.arrow}</a>
          </div>
          <div class="lu-grid">${uniTiles}</div>
        </div>
      </section>

      <section class="land-sec" id="l-countries">
        <div class="land-head"><div class="land-eyebrow">Exams by country</div><h2>Know what each country asks for</h2>
          <p>Where you want to study decides which tests you need. The guide lists them for ${guide.length} countries, with the official sources.</p></div>
        <div class="lc-grid">${countryTiles}</div>
      </section>

      <section class="land-sec land-journey">
        <div class="lj-step"><span class="lj-num">1</span><b>SAT Prep</b><small>Where it started: the adaptive Digital SAT</small></div>
        <span class="lj-arrow">${ICON.arrow}</span>
        <div class="lj-step on"><span class="lj-num">2</span><b>Test Prep</b><small>Now: AP, CSCA and ACT</small></div>
        <span class="lj-arrow">${ICON.arrow}</span>
        <div class="lj-step next"><span class="lj-num">3</span><b>College Prep</b><small>Next: applications, essays and scholarships</small></div>
      </section>

      <section class="land-cta">
        ${landImg('turkey', LAND_PHOTOS.turkey[0], 'land-cta-bg')}
        <div class="land-cta-in"><h2>Your university starts with one practice test</h2><p>Free to start. Your scores, mistakes and university list are saved in one place.</p>
          <a class="btn btn-accent btn-lg" href="#/signup">Create a free account ${ICON.arrow}</a></div>
      </section>

      <footer class="land-foot"><div>SAT Prep · Not affiliated with the College Board, ACT or the CSCA.</div>
        <details><summary>Photo credits</summary><p>Photos from Wikimedia Commons: ${credits.join(' · ')}.</p></details></footer>
    </div>`;
    startStars();
    startDust();
  }
  function authCard(inner) {
    $app.innerHTML = `<div class="auth"><div class="auth-top">${themeSwitch()}</div><div class="auth-card">
      <a class="brand" href="#/">${LOGO}<span>${BRAND}</span></a>
      <div class="card auth-box stack">${inner}</div>
      <a class="auth-back" href="#/">← Back</a>
    </div></div>`;
  }
  const formError = (id, msg) => { const el = document.getElementById(id); el.textContent = msg || ''; el.hidden = !msg; };
  function renderLogin(mode) {
    const up = mode === 'signup';
    authCard(`<div class="tabs auth-tabs" role="tablist"><a class="tab ${up ? '' : 'active'}" role="tab" aria-selected="${!up}" href="#/signin">Log in</a><a class="tab ${up ? 'active' : ''}" role="tab" aria-selected="${up}" href="#/signup">Sign up</a></div>
      <form class="stack" id="authForm" novalidate>
        ${up ? `<div class="field"><label for="fullname">Name</label><input class="input" id="fullname" maxlength="40" autocomplete="name" required></div>` : ''}
        <div class="field"><label for="uname">Username</label><input class="input" id="uname" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
        <div class="field"><label for="pw">Password</label><input class="input" id="pw" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" ${up ? `placeholder="At least ${Store.MIN_PASSWORD} characters"` : ''} required></div>
        ${up ? `<div class="field"><label for="pw2">Repeat password</label><input class="input" id="pw2" type="password" autocomplete="new-password" required></div>` : ''}
        <div class="form-error" id="authErr" role="alert" hidden></div>
        <button class="btn btn-accent" type="submit">${up ? 'Create account' : 'Log in'}</button>
        ${up ? '' : `<p class="small muted" style="margin:0;text-align:center">Forgot your password? Ask your teacher to reset it.</p>`}
      </form>`);
    document.getElementById(up ? 'fullname' : 'uname').focus();
    const form = document.getElementById('authForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = (id) => document.getElementById(id).value;
      // Teachers use the same form. (With the C++ server, the server checks the admin account itself.)
      if (!up && !Store.server && Store.adminSignIn(val('uname'), val('pw')) === true) return go('#/admin');
      if (up && val('pw') !== val('pw2')) return formError('authErr', 'The two passwords don’t match.');
      const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
      const r = up ? await Store.signUp({ name: val('fullname'), username: val('uname'), password: val('pw') }) : await Store.signIn(val('uname'), val('pw'));
      btn.disabled = false;
      if (r.error) return formError('authErr', r.error);
      go(r.admin ? '#/admin' : '#/');
    });
  }
  function renderAdminLogin() {
    authCard(`<h2 style="margin:0">Admin log in</h2>
      <form class="stack" id="adminForm" novalidate>
        <div class="field"><label for="aname">Username</label><input class="input" id="aname" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
        <div class="field"><label for="apw">Password</label><input class="input" id="apw" type="password" autocomplete="current-password" required></div>
        <div class="form-error" id="adminErr" role="alert" hidden></div>
        <button class="btn btn-primary" type="submit">Log in</button>
      </form>`);
    document.getElementById('aname').focus();
    document.getElementById('adminForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = await Store.adminSignIn(document.getElementById('aname').value, document.getElementById('apw').value);
      if (ok !== true) return formError('adminErr', typeof ok === 'string' ? ok : 'Wrong admin username or password.');
      render();
    });
  }

  // ======================= Activity, streaks & daily goal =======================
  const dayKey = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function activityByDay(u) {
    const days = new Map();
    const bump = (ts, n) => { if (n) days.set(dayKey(ts), (days.get(dayKey(ts)) || 0) + n); };
    for (const a of u.attempts) bump(a.date, (a.items || []).filter((it) => it.response !== null && it.response !== '').length);
    for (const f of Object.values(u.hardFiles || {})) for (const ans of Object.values(f.answers || {})) if (ans.at) bump(ans.at, 1);
    return days;
  }
  function streakInfo(u) {
    const days = activityByDay(u), d = new Date();
    const today = days.get(dayKey(d)) || 0;
    if (!today) d.setDate(d.getDate() - 1); // a streak stays alive until the end of today
    let streak = 0;
    while (days.has(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
    const week = [];
    for (let i = 6; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); week.push({ label: x.toLocaleDateString('en-US', { weekday: 'narrow' }), n: days.get(dayKey(x)) || 0, today: i === 0 }); }
    return { streak, today, goal: u.dailyGoal || 10, week };
  }
  // ======================= Leaderboard =======================
  function renderLeaderboard(by) {
    const me = Store.data.current;
    const rows = Store.server ? boardRows() : Object.entries(Store.data.users).map(([k, x]) => { const s = userSummary(x); return { k, name: x.name, ...s, nTests: s.tests.length, streak: streakInfo(x).streak }; });
    if (Store.server) Store.refresh(15000).then((fresh) => { if (fresh && route().parts[0] === 'leaderboard') render(); });
    const sorters = {
      score: (a, b) => (b.bestTotal ?? -1) - (a.bestTotal ?? -1) || ((b.bestRW ?? 0) + (b.bestMath ?? 0)) - ((a.bestRW ?? 0) + (a.bestMath ?? 0)) || b.accuracy - a.accuracy,
      questions: (a, b) => b.answered - a.answered,
      streak: (a, b) => b.streak - a.streak || b.answered - a.answered,
      files: (a, b) => b.solved - a.solved || b.answered - a.answered,
    };
    rows.sort(sorters[by] || sorters.score);
    const medal = (i) => ['🥇', '🥈', '🥉'][i] || `<span class="tnum">${i + 1}</span>`;
    $app.innerHTML = shell('leaderboard', `
      <div class="page-head"><div><h1>Results</h1></div></div>
      ${resultsTabs('leaderboard')}
      <div class="tabs">${[['score', 'Best total'], ['questions', 'Questions answered'], ['streak', 'Streak'], ['files', 'Hard Files solved']].map(([k, l]) => `<a class="tab ${by === k ? 'active' : ''}" style="text-decoration:none" href="#/leaderboard?by=${k}">${l}</a>`).join('')}</div>
      <div class="card"><table class="table"><thead><tr><th style="width:56px">Rank</th><th>Student</th><th class="num">Total</th><th class="num">R&amp;W</th><th class="num">Math</th><th class="num">Tests</th><th class="num">Questions</th><th class="num">Accuracy</th><th class="num">Hard Files</th><th class="num">Streak</th></tr></thead><tbody>
        ${rows.map((r, i) => `<tr ${r.k === me ? 'class="me"' : ''}><td style="font-size:1.2rem">${medal(i)}</td><td><b>${esc(r.name)}</b>${r.k === me ? ' <span class="badge">You</span>' : ''}</td>
          <td class="num"><b>${r.bestTotal ?? '—'}</b></td><td class="num">${r.bestRW ?? '—'}</td><td class="num">${r.bestMath ?? '—'}</td><td class="num">${r.nTests}</td><td class="num">${r.answered}</td><td class="num">${r.answered ? r.accuracy + '%' : '—'}</td><td class="num">${r.solved}</td><td class="num">${r.streak ? r.streak + ' 🔥' : '0'}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="small muted" style="margin-top:12px">${Store.server ? 'Every student on this site.' : 'Students on this device.'}</p>`);
  }

  // Server mode: other students' numbers come from the server (ranked there); your own row is worked out live.
  function boardRows() {
    const me = Store.data.current, yesterday = dayStart(Date.now()) - DAY, num = (v) => (v < 0 ? null : v);
    const rows = Store.board.filter((b) => b.username !== me).map((b) => ({
      k: b.username, name: b.name, bestTotal: num(b.bestTotal), bestRW: num(b.bestRW), bestMath: num(b.bestMath), nTests: b.tests,
      answered: b.answered, accuracy: b.accuracy, solved: b.solved,
      streak: b.lastActive >= yesterday ? b.streak : 0, // a streak ends once a whole day is missed
    }));
    const u = Store.user();
    if (u) { const s = userSummary(u); rows.push({ k: me, name: u.name, ...s, nTests: s.tests.length, streak: streakInfo(u).streak }); }
    return rows;
  }

  // ======================= Dashboard =======================
  // Section scores from single-section tests and from the parts of full SAT tests (old tests count as Math).
  function sectionScores(u, sec) {
    const out = [];
    for (const t of u.attempts) {
      if (t.type !== 'test') continue;
      if (t.section === 'full') (t.parts || []).forEach((p) => { if (p.section === sec) out.push({ score: p.score, date: t.date, id: t.id }); });
      else if ((t.section || 'math') === sec) out.push({ score: t.score, date: t.date, id: t.id });
    }
    return out; // newest first
  }
  function userSummary(u) {
    const tests = u.attempts.filter((a) => a.type === 'test');
    const rw = sectionScores(u, 'rw'), math = sectionScores(u, 'math');
    const maxOf = (xs) => (xs.length ? Math.max(...xs.map((x) => x.score)) : null);
    const bestRW = maxOf(rw), bestMath = maxOf(math);
    const fullBest = maxOf(tests.filter((t) => t.section === 'full'));
    const combined = bestRW !== null && bestMath !== null ? bestRW + bestMath : null;
    const bestTotal = fullBest !== null || combined !== null ? Math.max(fullBest ?? 0, combined ?? 0) : null;
    const st = Engine.skillStats(u);
    const totals = Object.values(st).reduce((a, s) => ({ c: a.c + s.correct, t: a.t + s.total }), { c: 0, t: 0 });
    const files = Engine.hardFiles();
    const solved = files.filter((f) => Engine.fileProgress(u, f).solved).length;
    return {
      tests, rw, math, bestRW, bestMath, bestTotal, latest: tests[0] ? tests[0].score : null, best: bestTotal ?? bestMath ?? bestRW,
      answered: totals.t, accuracy: pct(totals.c, totals.t), solved, filesTotal: files.length,
      lastActive: Math.max(u.created || 0, ...(u.logins || []), ...u.attempts.map((a) => a.date || 0), ...Object.values(u.hardFiles || {}).flatMap((f) => Object.values(f.answers || {}).map((x) => x.at || 0))),
    };
  }
  // Wrong answers from tests, drills and Hard Files that haven't been redone correctly yet.
  function mistakes(u) {
    const fixed = u.fixed || {}, out = [];
    for (const a of u.attempts) (a.items || []).forEach((it, i) => {
      const key = `${a.id}:${i}`;
      if (it.q && it.q.stem && !it.correct && it.response !== null && it.response !== '' && !fixed[key]) out.push({ key, q: it.q });
    });
    for (const [fid, f] of Object.entries(u.hardFiles || {})) for (const [i, it] of Object.entries(f.answers || {})) {
      const key = `hf:${fid}:${i}`;
      if (it.q && it.q.stem && !it.correct && it.response !== null && it.response !== '' && !fixed[key]) out.push({ key, q: it.q });
    }
    return out;
  }
  function weakestSkill(u) { return Engine.weakSkills(u).find((w) => w.acc < 0.85) || null; }
  const daysUntil = (iso) => { if (!iso) return null; const t = new Date(iso + 'T00:00:00'), n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((t - n) / 864e5); };
  const sumTime = (u) => u.attempts.reduce((a, t) => a + (t.duration || 0), 0);
  const fmtStudied = (sec) => { const m = Math.round(sec / 60); return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`; };
  function renderDashboard() {
    const u = Store.user(), s = userSummary(u), st = streakInfo(u), weak = weakestSkill(u), miss = mistakes(u), stats = Engine.skillStats(u);
    const hasTest = s.tests.length > 0, days = daysUntil(u.testDate), easy = !!u.easyMode;
    const goal = u.targetScore || null, daily = u.dailyGoal || 10;
    const weekN = st.week.reduce((a, w) => a + w.n, 0), weekDays = st.week.filter((w) => w.n >= daily).length;
    const lab = (t, extra = '') => `<div class="lab"><h2>${t}</h2>${extra}</div>`;
    const start = [
      ['#/tests', 'test', 'Practice test', 'Full SAT or one section, timed'],
      ['#/drills', 'target', 'Topic drills', 'Drill skills by topic'],
      ['#/hard', 'fire', 'Hard Files', 'The hardest questions by skill'],
      ['#/mistakes', 'alert', 'Mistakes log', miss.length ? `${miss.length} to rework` : 'Rework what you got wrong'],
    ];
    const famSets = (f) => Exams.list().filter((e) => e.family === f).reduce((n, e) => n + Exams.sets(e.id).length, 0);
    const famN = (f) => Exams.list().filter((e) => e.family === f).length;
    const examTiles = [
      ['#/tests', 'SAT', 'Digital SAT', `Full adaptive tests · ${PracticeTests.list().filter((t) => !t.exam).length} real exams`],
      ['#/exams?f=AP', 'AP', 'AP', `${famN('AP')} subjects · ${famSets('AP')} sample exams`],
      ['#/exams?f=CSCA', 'CSCA', 'CSCA', `${famN('CSCA')} subjects · ${famSets('CSCA')} sample exams`],
      ['#/exams?f=ACT', 'ACT', 'ACT', `English, Math, Reading, Science · ${famSets('ACT')} samples`],
    ];
    const statCard = (ic, v, unit, l, sub, fill) => `<div class="stat-card"><span class="ic">${ICON[ic]}</span><div class="v tnum">${v}<small>${unit}</small></div><div class="l">${l}</div>${sub ? `<div class="s">${sub}</div>` : ''}${fill !== undefined ? `<div class="meter"><span style="width:${fill}%"></span></div>` : ''}</div>`;
    const secBar = (sec, cls) => { const b = sec === 'rw' ? s.bestRW : s.bestMath; return `<div class="sec-row"><div class="row" style="justify-content:space-between"><span class="row" style="gap:8px">${ICON[sec === 'rw' ? 'book' : 'calc']}${secName(sec)}</span><span class="tnum"><b>${b ?? '—'}</b><small>/800</small></span></div><div class="meter ${cls}"><span style="width:${b ? pct(b - 200, 600) : 0}%"></span></div></div>`; };
    const domCard = (sec) => {
      const doms = QB.DOMAINS.filter((d) => d.section === sec);
      return `<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h3 style="margin:0">${secName(sec)}</h3><a class="small" href="#/drills?d=${doms[0].id}">Drills ${ICON.chevR}</a></div>
        <div class="dom-list">${doms.map((d) => {
          const t = QB.SKILLS.filter((k) => k.domain === d.id).reduce((a, k) => ({ c: a.c + stats[k.id].correct, n: a.n + stats[k.id].total }), { c: 0, n: 0 });
          return `<a class="dom" href="#/drills?d=${d.id}"><span>${d.name}</span><span class="meter ${sec === 'rw' ? 'alt' : ''}"><span style="width:${pct(t.c, t.n)}%"></span></span><span class="tnum small ${t.n ? '' : 'muted'}">${t.n ? pct(t.c, t.n) + '%' : '—'}</span></a>`;
        }).join('')}</div></div>`;
    };
    const nextUp = u.inProgress ? { t: 'Finish your practice test', m: `${secName(secOf(u.inProgress))} · timer paused`, h: '#/test', b: 'Resume' }
      : !hasTest ? { t: 'Take your first practice test', m: 'Full SAT or one section · finds your level', h: '#/tests', b: 'Start' }
      : weak ? { t: `Drill: ${skillName(weak.id)}`, m: `Your weakest skill · ${pct(weak.correct, weak.total)}%`, act: `data-act="drill-weak" data-s="${weak.id}"`, b: 'Start' }
      : { t: 'Full SAT practice test', m: TEST_KINDS.full.meta, h: '#/tests', b: 'Start' };
    $app.innerHTML = shell('', `
      <div class="hello"><div><p>Hello, ${esc(u.name.split(' ')[0])}!</p><h1>What would you like to learn today?</h1></div>
        <div class="row"><label class="toggle"><span>Easy mode</span><input type="checkbox" id="easyChk" ${easy ? 'checked' : ''}><i></i></label></div></div>
      ${lab('Your exams')}
      <div class="start-grid exam-tiles">${examTiles.map(([h, tag, t, d]) => `<a class="start-card" href="${h}"><span class="ic ex-tag">${tag}</span>${ICON.chevR}<b>${t}</b><span>${d}</span></a>`).join('')}</div>
      ${easy ? '' : `${lab('Start studying')}
      <div class="start-grid">${start.map(([h, ic, t, d]) => `<a class="start-card" href="${h}"><span class="ic">${ICON[ic]}</span>${ICON.chevR}<b>${t}</b><span>${d}</span></a>`).join('')}</div>`}
      ${lab('Your progress')}
      <div class="stat-grid">
        ${statCard('fire', st.streak, '/7', 'Day streak', '', Math.min(100, pct(st.streak, 7)))}
        ${statCard('target', weekN, '', 'This week', 'questions answered')}
        ${statCard('check', s.accuracy, '%', 'Accuracy', '', s.accuracy)}
        ${statCard('clock', fmtStudied(sumTime(u)), '', 'Time studied', 'all time')}
      </div>
      ${easy ? '' : `<div class="stand-grid">
        <div>${lab('Where you stand')}
          <div class="card stand">
            <div class="stand-l"><div class="cap">${ICON.target} Projected SAT score</div>
              <div class="big tnum">${s.bestTotal ?? '—'}<small>/ 1600</small></div>
              <div class="meter"><span style="width:${s.bestTotal ? pct(s.bestTotal - 400, 1200) : 0}%"></span></div>
              ${s.bestTotal === null ? `<p class="small muted" style="margin:12px 0 0">Take a full SAT, or one test in each section, to see your score.</p>`
                : goal ? `<span class="pill">${ICON.trend} ${goal > s.bestTotal ? `${goal - s.bestTotal} points to your ${goal} target` : `Target ${goal} reached`}</span>`
                : `<button class="pill pill-btn" data-act="set-plan">${ICON.trend} Set a target score</button>`}
            </div>
            <div class="stand-r">${secBar('math', '')}${secBar('rw', 'alt')}</div>
          </div></div>
        <div>${lab('Up next')}
          <div class="card next-card"><div class="t"><b>${esc(nextUp.t)}</b><span>${nextUp.m}</span></div>
            ${nextUp.h ? `<a class="btn btn-accent btn-block" href="${nextUp.h}">${nextUp.b} ${ICON.arrow}</a>` : `<button class="btn btn-accent btn-block" ${nextUp.act}>${nextUp.b} ${ICON.arrow}</button>`}</div>
          ${lab('Study plan')}
          <button class="card plan-card" data-act="set-plan"><span class="ic">${ICON.calendar}</span><span class="t"><b>${days === null ? 'Build your study plan' : days > 0 ? `SAT in ${days} day${days === 1 ? '' : 's'}` : days === 0 ? 'Your SAT is today' : 'Set your next SAT date'}</b><span>${u.testDate ? `${U.fmtDate(new Date(u.testDate + 'T00:00:00').getTime())}${goal ? ` · target ${goal}` : ''}` : 'Set your exam date and target score'}</span></span>${ICON.chevR}</button>
        </div>
      </div>
      <div class="card activity">
        <div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Activity</h3><span class="small muted">${weekN} answered this week · ${weekDays} of 7 days on goal</span></div>
          <label class="row small muted" style="gap:8px">Daily goal <input class="input goal-in" type="number" id="goalIn" min="1" max="100" value="${daily}"></label></div>
        <div class="days">${st.week.map((w) => `<div class="day ${w.today ? 'today' : ''} ${w.n >= daily ? 'met' : w.n ? 'some' : ''}"><i>${w.n >= daily ? ICON.check : w.n ? '–' : ICON.x}</i><b class="tnum">${w.n}</b><span>${w.label}</span></div>`).join('')}</div>
        <div class="legend"><span>${ICON.check} Goal met</span><span>– Below goal</span><span>${ICON.x} No activity</span></div>
      </div>
      ${lab('By section')}
      <div class="grid g2">${domCard('rw')}${domCard('math')}</div>`}`);
    document.getElementById('easyChk').addEventListener('change', (e) => { u.easyMode = e.target.checked; Store.save(); render(); });
    const g = document.getElementById('goalIn');
    if (g) g.addEventListener('change', () => { u.dailyGoal = Math.max(1, Math.min(100, +g.value || 10)); Store.save(); render(); });
  }
  // ======================= Mistakes log =======================
  function renderMistakes() {
    const list = mistakes(Store.user());
    $app.innerHTML = shell('mistakes', `
      <div class="page-head"><div><h1>Mistakes log</h1><p>Every question you got wrong comes back here until you get it right.</p></div>
        ${list.length ? `<button class="btn btn-accent" data-act="redo">Rework ${Math.min(10, list.length)} now ${ICON.arrow}</button>` : ''}</div>
      ${list.length ? `<div class="card"><table class="table"><thead><tr><th>Skill</th><th>Section</th><th>Difficulty</th></tr></thead><tbody>
        ${list.slice(0, 60).map((m) => `<tr><td>${esc(m.q.skill ? skillName(m.q.skill) : 'Real practice test')}</td><td class="muted">${secName(m.q.section || secOfSkill(m.q.skill))}</td><td>${diffBadge(m.q.difficulty || 'medium')}</td></tr>`).join('')}
        </tbody></table>${list.length > 60 ? `<p class="small muted" style="margin:12px 0 0">and ${list.length - 60} more</p>` : ''}</div>`
      : `<div class="card empty">${ICON.check}<h3>No mistakes to rework</h3><p>Wrong answers from tests, drills and Hard Files will show up here.</p><a class="btn btn-accent" href="#/drills">Start a drill</a></div>`}`);
  }
  function planModal() {
    const u = Store.user();
    modal(`<h2>Your SAT plan</h2>
      <div class="stack"><div class="field"><label for="planDate">SAT date</label><input class="input" type="date" id="planDate" value="${esc(u.testDate || '')}"></div>
      <div class="field"><label for="planGoal">Target total score</label><select class="input" id="planGoal"><option value="">No goal yet</option>${Array.from({ length: 17 }, (_, i) => 800 + i * 50).map((v) => `<option ${u.targetScore === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="row"><button class="btn btn-accent" data-act="save-plan">Save</button><button class="btn btn-ghost" data-act="close-modal">Cancel</button></div></div>`);
  }
  // ======================= Practice hub =======================
  function renderLearn() {
    const u = Store.user(), miss = mistakes(u), all = Engine.hardFiles(), solved = all.filter((f) => Engine.fileProgress(u, f).solved).length;
    const cards = [
      ['#/tests', 'Practice test', 'The full SAT or one section, adaptive like the real thing.', 'R&amp;W 54 q · Math 44 q'],
      ['#/drills', 'Topic drills', 'One skill at a time, with the recipe after every question.', `${QB.SKILLS.length} skills`],
      ['#/hard', 'Hard Files', 'The hardest questions, sorted by topic, with full solutions.', `${solved}/${all.length} solved`],
    ];
    $app.innerHTML = shell('learn', `
      <div class="page-head"><div><h1>Practice</h1></div>
        ${miss.length ? `<button class="btn btn-accent" data-act="redo">Redo mistakes (${miss.length})</button>` : ''}</div>
      <div class="hub">${cards.map(([h, t, d, m]) => `<a class="card hub-card" href="${h}"><h3>${t}</h3><p>${d}</p><span class="meta">${m}</span></a>`).join('')}</div>`);
  }
  function attemptsTable(list) {
    return `<table class="table"><thead><tr><th>Date</th><th>Activity</th><th class="num">Result</th><th></th></tr></thead><tbody>
      ${list.map((a) => `<tr><td class="tnum">${U.fmtDate(a.date)}</td><td>${esc(a.title)}${a.type === 'test' && a.section === 'full' ? ` <span class="badge">R&amp;W ${a.parts[0].score} · Math ${a.parts[1].score}</span>` : ''}</td>
        <td class="num"><b>${a.type === 'test' ? a.score : `${a.correct}/${a.total}`}</b>${a.type === 'test' ? '' : ` <span class="muted small">(${pct(a.correct, a.total)}%)</span>`}</td>
        <td class="num"><a href="#/results/${a.id}">Review</a></td></tr>`).join('')}
    </tbody></table>`;
  }

  // ======================= Practice test landing =======================
  function renderTests() {
    const u = Store.user(), ip = u.inProgress, pickK = route().params.get('k') || 'full';
    $app.innerHTML = shell('tests', `
      <div class="page-head"><div><h1>Practice test</h1><p>Adaptive, like the real Digital SAT</p></div></div>
      <div class="card stack" style="max-width:720px">
        ${ip ? `<h2 style="margin:0">Test in progress</h2><p class="muted" style="margin:0">${secName(secOf(ip))}, Module ${ip.module}, question ${ip.current + 1}. The timer is paused.</p>
            <div class="row"><a class="btn btn-accent" href="#/test">Resume</a><button class="btn btn-danger" data-act="discard-test">Discard</button></div>`
          : `<div class="kind-pick" role="radiogroup">${Object.entries(TEST_KINDS).map(([k, v]) => `<label class="kind ${pickK === k ? 'on' : ''}"><input type="radio" name="kind" value="${k}" ${pickK === k ? 'checked' : ''}><b>${v.title}</b><span>${v.meta}</span></label>`).join('')}</div>
            <label class="row"><input type="checkbox" id="timedChk" checked> <span><b>Timed</b> <span class="muted">· like test day</span></span></label>
            <div><button class="btn btn-accent btn-lg" data-act="start-test">Start test</button></div>`}
        <details class="howto"><summary>How it works</summary>
          <p>Each section has two modules. Do well in Module 1 and Module 2 gets harder, which is the only way to reach 800. The full SAT is Reading &amp; Writing first, then Math, with a break in between.</p>
          <p>Math has a Desmos calculator and a reference sheet. Some Math questions need a typed answer: use a number, decimal or fraction like <b>3/4</b>.</p>
          <p style="margin:0">Keyboard: A–D to answer, ← / → to move, M to mark for review.</p></details>
      </div>
      ${realTestsHtml(!!ip)}`);
    document.querySelectorAll('.kind input').forEach((r) => r.addEventListener('change', () => { document.querySelectorAll('.kind').forEach((l) => l.classList.toggle('on', l.contains(r) && r.checked)); }));
  }

  // A test must never begin on a single click: pick timed or untimed first, then press Start.
  function startChoice(key, inline) {
    return `<div class="start-opt${inline ? ' inline' : ''}">
      <label class="timed-opt"><input type="checkbox" class="timed-chk" checked> <span><b>Timed</b> <span class="muted">\u00b7 like test day</span></span></label>
      <button class="btn btn-accent${inline ? ' btn-sm' : ''}" data-act="start-real" data-key="${esc(key)}">Start test</button>
    </div>`;
  }

  // Real practice tests: fixed modules taken from real exams, grouped by collection (e.g. "September 2026").
  function realTestsHtml(busy) {
    const list = PracticeTests.list().filter((t) => !t.exam); if (!list.length) return '';
    const groups = {}; for (const t of list) (groups[t.collection] = groups[t.collection] || []).push(t);
    return Object.entries(groups).map(([col, ts]) => `
      <div class="page-head" style="margin-top:32px"><div><h2 style="margin:0">Real practice tests · ${esc(col)}</h2><p>Real exam modules, exactly as given. Scored as correct answers out of the total.</p></div></div>
      <div class="grid g2" style="max-width:980px">${ts.map((t) => {
        const ns = PracticeTests.moduleNumbers(t);
        const qn = ns.reduce((a, n) => a + t.modules[n].q.length, 0), min = ns.reduce((a, n) => a + t.modules[n].min, 0);
        return `<div class="card stack">
          <div class="row"><span class="badge">${t.section === 'math' ? 'Math' : 'Reading &amp; Writing'}</span><span class="spacer"></span><span class="small muted">${ns.length} of ${t.of} modules</span></div>
          <h3 style="margin:0">${esc(t.name)}</h3>
          <div class="small muted">${ns.map((n) => `Module ${n}: ${esc(t.modules[n].name)}`).join('<br>')}</div>
          <div class="small">${qn} questions · ${min} min</div>
          <div class="row">${busy ? `<span class="small muted">Finish or discard the test in progress first.</span>`
            : startChoice(t.key, false)}</div>
        </div>`;
      }).join('')}</div>`).join('');
  }
  // ======================= Exams abroad (AP, CSCA, ACT) =======================
  function setStats(u, key) {
    const done = u.attempts.filter((a) => a.type === 'real' && a.testKey === key);
    if (!done.length) return '';
    const best = done.reduce((b, a) => (a.correct / a.total > b.correct / b.total ? a : b));
    return `<span class="small muted">Best ${best.correct}/${best.total} · ${done.length} attempt${done.length > 1 ? 's' : ''}</span>`;
  }
  function examCard(e, u, busy) {
    const sets = Exams.sets(e.id);
    return `<div class="card stack exam-card" id="exam-${esc(e.id)}">
      <div class="row"><span class="badge">${esc(e.family)}</span><span class="spacer"></span>${e.url ? `<a class="small" href="${esc(e.url)}" target="_blank" rel="noopener">Official page ↗</a>` : ''}</div>
      <h3 style="margin:0">${esc(e.name)}</h3>
      <p class="muted" style="margin:0">${esc(e.summary)}</p>
      <details class="howto"><summary>Format and scoring</summary>
        <ul class="exam-facts">${(e.format || []).map((f) => `<li>${esc(f)}</li>`).join('')}${e.scoring ? `<li><b>Scoring:</b> ${esc(e.scoring)}</li>` : ''}${e.when ? `<li><b>When:</b> ${esc(e.when)}</li>` : ''}</ul>
      </details>
      ${sets.length ? sets.map((t) => { const ns = PracticeTests.moduleNumbers(t), qn = ns.reduce((a, n) => a + t.modules[n].q.length, 0), min = ns.reduce((a, n) => a + t.modules[n].min, 0);
        return `<div class="exam-set"><div><span class="badge sample">Sample exam</span><b>${esc(t.name.replace(/ · (Practice Set 1|Sample Exam)$/, ''))}</b><div class="small muted">${qn} questions · ${min} min ${setStats(u, t.key)}</div></div>
          <div class="row">${busy ? `<span class="small muted">Finish the test in progress first</span>` : startChoice(t.key, true)}</div></div>`; }).join('')
        : `<div class="small muted">Practice set coming soon. Use the official page for sample questions.</div>`}
    </div>`;
  }
  function renderExams(filter) {
    const u = Store.user(), busy = !!u.inProgress, fams = Exams.families();
    const list = Exams.list().filter((e) => filter === 'all' || e.family === filter);
    const FAM_INTRO = {
      AP: ['AP exams', 'College Board Advanced Placement subjects. Each one has a short sample exam, scored instantly.'],
      CSCA: ['CSCA exams', 'China’s admission test for international students. Each subject has a short sample exam, scored instantly.'],
      ACT: ['ACT', 'The US admission test many universities accept instead of the SAT. One short sample exam for each section.'],
    };
    const [title, intro] = FAM_INTRO[filter] || ['Exams abroad', 'AP, CSCA and ACT: what each exam is, and short sample exams scored instantly.'];
    $app.innerHTML = shell(FAM_INTRO[filter] ? '#/exams?f=' + filter : 'exams', `
      <div class="page-head"><div><h1>${title}</h1><p>${intro}</p></div>
        <div class="row"><a class="btn btn-ghost" href="#/countries">${ICON.flag} Which exams do I need?</a></div></div>
      <div class="tabs">${[['all', 'All'], ...fams.map((f) => [f, f])].map(([k, l]) => `<a class="tab ${filter === k ? 'active' : ''}" style="text-decoration:none" href="#/exams?f=${encodeURIComponent(k)}">${esc(l)}</a>`).join('')}</div>
      ${list.length ? `<div class="grid g2" style="align-items:start">${list.map((e) => examCard(e, u, busy)).join('')}</div>` : `<div class="card empty">No exams here yet.</div>`}
      <p class="small muted" style="margin-top:18px">Practice sets are written for this platform in the style of each exam; they are not official questions. Formats change, so always check the official page before you register.</p>`);
  }
  function renderCountries() {
    const g = Exams.guide();
    const examLink = (txt) => esc(txt);
    $app.innerHTML = shell('countries', `
      <div class="page-head"><div><h1>Exams by country</h1><p>Which exams students from Uzbekistan usually need for a bachelor's degree abroad.</p></div>
        <div class="row"><a class="btn btn-accent" href="#/exams">Practice exams ${ICON.arrow}</a></div></div>
      ${g.length ? `<div class="grid g3" style="align-items:start">${g.map((c) => `<div class="card stack">
          <h3 style="margin:0"><span aria-hidden="true">${esc(c.flag || '')}</span> ${esc(c.country)}</h3>
          <ul class="exam-facts">${(c.exams || []).map((x) => `<li>${examLink(x)}</li>`).join('')}</ul>
          ${c.note ? `<p class="small muted" style="margin:0">${esc(c.note)}</p>` : ''}
          ${(c.sources || []).length ? `<div class="small">Sources: ${c.sources.map((s, i) => `<a href="${esc(s)}" target="_blank" rel="noopener">${i + 1}</a>`).join(' · ')}</div>` : ''}
        </div>`).join('')}</div>` : `<div class="card empty">The country guide is not loaded.</div>`}
      <p class="small muted" style="margin-top:18px">Requirements differ between universities and change every year. Always confirm on the university's own admissions page.</p>`);
  }
  // ======================= Universities: scores in, suggestions out =======================
  const UNI_FIELDS = [
    ['sat', 'SAT', '400–1600', 400, 1600, 10], ['act', 'ACT', '1–36', 1, 36, 1],
    ['ap5', 'AP exams scored 5', 'how many', 0, 30, 1], ['ap4', 'AP exams scored 4', 'how many', 0, 30, 1],
    ['national', 'National test (BMBA)', '0–189', 0, 189, 0.1],
  ];
  const FIT_ORDER = ['reach', 'target', 'likely', 'open', 'far'];
  const FIT_NOTE = { reach: 'Possible, but your scores are below theirs or very few applicants get in.', target: 'Your scores are like those of students they admit.', likely: 'Your scores are above most of their students.', open: 'Admission is mostly by their own exam or documents. Check the requirements.', far: 'Below a stated minimum. Raise this score first.' };
  function uniPhoto(x) {
    const ini = esc((x.short || x.name).split(/\s+/).map((w) => w[0]).join('').slice(0, 4));
    return x.image ? `<div class="uni-photo"><img src="${esc(x.image)}" alt="${esc(x.name)} campus" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('none');this.remove()"><span class="ini">${ini}</span></div>`
      : `<div class="uni-photo none"><span class="ini">${ini}</span></div>`;
  }
  function uniCard(x, m) {
    const chips = [
      Array.isArray(x.sat) ? `SAT ${x.sat[0]}–${x.sat[1]}` : x.satMin ? `SAT ${x.satMin}+` : '',
      x.acceptance != null ? `${x.acceptance}% admitted` : '', x.tuition || '',
    ].filter(Boolean);
    return `<div class="card uni-card">
      ${uniPhoto(x)}
      <div class="stack" style="gap:8px">
        <div class="row" style="gap:6px"><span class="small muted">${esc(x.flag || '')} ${esc(x.city)}, ${esc(x.country)} · ${esc(x.type)}</span><span class="spacer"></span>${m ? `<span class="fit ${m.fit}">${Unis.LABEL[m.fit]}</span>` : ''}</div>
        <h3 style="margin:0">${esc(x.name)}</h3>
        <div class="row" style="gap:6px;flex-wrap:wrap">${chips.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
        ${m && m.reasons.length ? `<ul class="fit-why">${m.reasons.map((r) => `<li class="${r.ok === true ? 'ok' : r.ok === false ? 'no' : ''}">${r.ok === true ? '✓' : r.ok === false ? '✕' : '•'} ${esc(r.text)}</li>`).join('')}</ul>` : ''}
        <details class="howto"><summary>Requirements</summary><ul class="exam-facts">${(x.requirements || []).map((r) => `<li>${esc(r)}</li>`).join('')}${x.aid ? `<li><b>Aid:</b> ${esc(x.aid)}</li>` : ''}</ul>
          <div class="small">Sources: ${(x.sources || []).map((s, i) => `<a href="${esc(s)}" target="_blank" rel="noopener">${i + 1}</a>`).join(' · ')}</div></details>
        <div class="row small"><a href="${esc(x.website)}" target="_blank" rel="noopener">Website ↗</a><span class="spacer"></span>${x.imagePage ? `<a class="muted" href="${esc(x.imagePage)}" target="_blank" rel="noopener" title="${esc(x.imageCredit || '')}">Photo: Wikimedia Commons</a>` : ''}</div>
      </div>
    </div>`;
  }
  function renderUniversities(where, editing) {
    const u = Store.user(), p = u.uniProfile || null, practice = userSummary(u).bestTotal;
    const all = Unis.list(), uz = (x) => x.country === 'Uzbekistan';
    if (where !== 'uz' && !all.some((x) => !uz(x))) where = 'uz'; // only Uzbek universities loaded so far
    const pool = all.filter((x) => (where === 'uz' ? uz(x) : !uz(x)));
    const countries = [...new Set(all.filter((x) => !uz(x)).map((x) => x.country))];
    const showForm = !p || editing;
    const v = (k) => (p && p[k] != null ? p[k] : '');
    const form = `<form class="card stack" data-form="uni-profile">
        <h2 style="margin:0">Your scores</h2>
        <p class="muted" style="margin:0">Fill in what you have; leave the rest empty. We use them only to sort universities for you.${practice ? ` Your best practice SAT here is <b>${practice}</b>. Enter your official score if you have one.` : ''}</p>
        <div class="uni-form">${UNI_FIELDS.map(([k, l, ph, mn, mx, st]) => `<div class="field"><label for="uf-${k}">${l}</label><input class="input" id="uf-${k}" name="${k}" type="number" inputmode="decimal" min="${mn}" max="${mx}" step="${st}" placeholder="${ph}" value="${v(k)}"></div>`).join('')}</div>
${countries.length ? `<div class="field"><label>Countries abroad you are interested in</label><div class="row" style="flex-wrap:wrap;gap:8px">${countries.map((c) => `<label class="chip chip-btn"><input type="checkbox" name="country" value="${esc(c)}" ${!p || !p.countries || !p.countries.length || p.countries.includes(c) ? 'checked' : ''}> ${esc(c)}</label>`).join('')}</div></div>` : ''}
        <div class="row"><button class="btn btn-accent" type="submit">Find my universities</button>${p ? `<a class="btn btn-ghost" href="#/universities?in=${where}">Cancel</a>` : ''}</div>
      </form>`;
    let body;
    if (showForm) body = form;
    else {
      const shown = pool.filter((x) => where === 'uz' || !p.countries || !p.countries.length || p.countries.includes(x.country));
      const res = shown.map((x) => ({ x, m: Unis.match(x, p) }));
      const groups = FIT_ORDER.map((f) => [f, res.filter((r) => r.m.fit === f).sort((a, b) => (a.x.acceptance ?? 101) - (b.x.acceptance ?? 101) || a.x.name.localeCompare(b.x.name))]).filter(([, rs]) => rs.length);
      const mine = UNI_FIELDS.filter(([k]) => p[k] != null).map(([k, l]) => `${l.replace('AP exams scored', 'AP')} ${k.startsWith('ap') ? `× ${p[k]}` : p[k]}`).join(' · ') || 'no scores yet';
      body = `<div class="card row" style="justify-content:space-between;flex-wrap:wrap"><div><b>Your scores:</b> <span class="muted">${esc(mine)}</span></div><a class="btn btn-ghost btn-sm" href="#/universities?in=${where}&edit=1">Edit scores</a></div>
        ${groups.length ? groups.map(([f, rs]) => `<div class="uni-group"><div class="row" style="margin:26px 0 4px"><h2 style="margin:0">${Unis.LABEL[f]}</h2><span class="badge">${rs.length}</span></div>
          <p class="small muted" style="margin:0 0 12px">${FIT_NOTE[f]}</p>
          ${f === 'far' ? `<details><summary class="small">Show ${rs.length}</summary><div class="grid g3 uni-grid">${rs.map((r) => uniCard(r.x, r.m)).join('')}</div></details>` : `<div class="grid g3 uni-grid">${rs.map((r) => uniCard(r.x, r.m)).join('')}</div>`}</div>`).join('')
          : `<div class="card empty" style="margin-top:16px">No universities loaded for this view yet.</div>`}`;
    }
    $app.innerHTML = shell('universities', `
      <div class="page-head"><div><h1>Universities</h1><p>Enter your SAT, ACT, AP or national test scores and see where you fit, abroad and in Uzbekistan.</p></div>
        <div class="row"><a class="btn btn-ghost" href="#/countries">${ICON.flag} Exams by country</a></div></div>
      ${p ? `<div class="tabs">${[['abroad', 'Abroad'], ['uz', 'Uzbekistan']].filter(([k]) => k === 'uz' || all.some((x) => !uz(x))).map(([k, l]) => `<a class="tab ${where === k ? 'active' : ''}" style="text-decoration:none" href="#/universities?in=${k}">${l} <span class="muted">${all.filter((x) => (k === 'uz' ? uz(x) : !uz(x))).length}</span></a>`).join('')}</div>` : ''}
      ${body}
      <p class="small muted" style="margin-top:18px">Suggestions compare your scores with published admission data (middle 50% scores, minimums, acceptance rates). Admission also depends on grades, essays and more, and rules change every year: always check the university's own page.</p>`);
    const fm = document.querySelector('[data-form="uni-profile"]');
    if (fm) fm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(fm), prof = {};
      for (const [k, , , mn, mx] of UNI_FIELDS) { const raw = String(fd.get(k) || '').trim(); const n = Number(raw); prof[k] = raw === '' || Number.isNaN(n) ? null : Math.min(mx, Math.max(mn, n)); }
      prof.countries = fd.getAll('country');
      if (prof.countries.length === countries.length) prof.countries = [];
      Store.user().uniProfile = prof; Store.save();
      go(`#/universities?in=${where}`);
    });
  }

  function startRealTest(key, timed) {
    const t = PracticeTests.get(key); if (!t) return;
    const u = Store.user(), order = PracticeTests.moduleNumbers(t), first = order[0];
    u.inProgress = { id: U.uid(), startedAt: Date.now(), timed, kind: 'real', real: { key, order, name: t.name, exam: t.exam, examName: t.exam && Exams.get(t.exam) ? Exams.get(t.exam).name : null }, queue: [t.section], part: 0, section: t.section, results: [], module: first, route: null, phase: 'question', current: 0, lastTick: Date.now(), mods: { [first]: realModule(t, first, timed) } };
    Store.save(); ui.navOpen = false; ui.elimMode = false; ui.calcOpen = false;
    go('#/test');
  }
  function realModule(t, n, timed) {
    const m = newModule(PracticeTests.questions(t, n), timed, t.section);
    if (timed) m.remaining = t.modules[n].min * 60000;
    m.name = t.modules[n].name; m.min = t.modules[n].min;
    return m;
  }
  function finishRealTest() {
    const u = Store.user(), s = u.inProgress, items = [], mods = [];
    for (const k of s.real.order) {
      const m = s.mods[k]; if (!m) continue; let c = 0;
      m.questions.forEach((q, i) => {
        const ok = QB.isCorrect(q, m.responses[i]); if (ok) c++;
        items.push({ q, response: m.responses[i], correct: ok, module: k, section: s.section, qn: i + 1, marked: m.marked[i], spent: Math.round(m.spent[i] / 1000) });
      });
      mods.push({ module: k, name: m.name, min: m.min, correct: c, total: m.questions.length });
    }
    const att = { id: s.id, type: 'real', section: s.section, title: s.real.name, testKey: s.real.key, exam: s.real.exam || null, examName: s.real.examName || null, mods, date: Date.now(), timed: s.timed, correct: items.filter((x) => x.correct).length, total: items.length, duration: Math.round(items.reduce((a, it) => a + it.spent, 0)), items };
    u.inProgress = null; Store.addAttempt(att);
    ui.calcOpen = false;
    go(`#/results/${att.id}`);
  }

  // ======================= Exam runner =======================
  const ui = { navOpen: false, elimMode: false, calcOpen: false, timerHidden: false };
  let calcHost = null, calcInstance = null, desmosState = 'none';

  const ip = () => (Store.user() || {}).inProgress;
  const curMod = () => ip().mods[ip().module];
  const secOf = (s) => s.section || 'math';
  const cfgOf = (s) => Engine.SECTION_TEST[secOf(s)];
  const modTitle = (s) => s.real ? `${esc(s.real.name)}${s.real.exam && s.real.order.length === 1 ? '' : ` · Module ${s.module}`}` : `Section ${(s.part || 0) + 1}, Module ${s.module}: ${secName(secOf(s))}`;
  function newModule(questions, timed, section = 'math') {
    const n = questions.length;
    return { questions, responses: Array(n).fill(null), marked: Array(n).fill(false), elim: {}, spent: Array(n).fill(0), remaining: timed ? Engine.SECTION_TEST[section].minutes * 60000 : null, endsAt: null, startedAt: Date.now() };
  }
  function startTest(timed, kind = 'math') {
    const u = Store.user(), queue = kind === 'full' ? ['rw', 'math'] : [kind];
    u.inProgress = { id: U.uid(), startedAt: Date.now(), timed, kind, queue, part: 0, section: queue[0], results: [], module: 1, route: null, phase: 'question', current: 0, lastTick: Date.now(), mods: { 1: newModule(Engine.buildModule(queue[0], 'm1'), timed, queue[0]) } };
    Store.save(); ui.navOpen = false; ui.elimMode = false; ui.calcOpen = false;
    go('#/test');
  }
  function trackTime() {
    const s = ip(); if (!s || s.phase !== 'question') return;
    const now = Date.now(); curMod().spent[s.current] += now - (s.lastTick || now); s.lastTick = now;
  }
  function pauseExam() {
    const s = Store.user() && Store.user().inProgress; if (!s) return;
    trackTime();
    const m = s.mods[s.module];
    if (s.timed && m.endsAt) { m.remaining = Math.max(0, m.endsAt - Date.now()); m.endsAt = null; }
    Store.save();
  }
  window.addEventListener('beforeunload', () => { if (route().parts[0] === 'test') pauseExam(); });

  function renderExam(entering) {
    const s = ip(), m = curMod();
    if (entering) { s.lastTick = Date.now(); if (s.timed && !m.endsAt && s.phase !== 'break') m.endsAt = Date.now() + m.remaining; Store.save(); }
    if (s.phase === 'break') return renderBreak();
    const n = m.questions.length, q = m.questions[s.current];
    const title = modTitle(s), isMath = secOf(s) === 'math';
    const answered = m.responses.filter((r) => r !== null && r !== '').length;
    const body = s.phase === 'review' ? reviewPageHtml(s, m) : `
      <div class="qwrap">
        <div class="qbar"><span class="qnum">${s.current + 1}</span>
          <button class="mark-btn ${m.marked[s.current] ? 'on' : ''}" data-act="mark">${I('<path d="M6 3h12v18l-6-4-6 4z"/>')} ${m.marked[s.current] ? 'Marked for Review' : 'Mark for Review'}</button>
          ${q.type === 'mcq' ? `<button class="elim-btn ${ui.elimMode ? 'on' : ''}" data-act="elim-mode" title="Answer eliminator">ABC</button>` : ''}
        </div>
        ${questionHtml(q, m.responses[s.current], { elim: m.elim[s.current] || [], elimMode: ui.elimMode })}
      </div>`;
    $app.innerHTML = `<div class="exam">
      <div class="exam-top">
        <div class="title">${title}<small>${s.timed ? 'Timed' : 'Untimed'} · ${answered}/${n} answered</small></div>
        <div class="timer tnum" id="timer"></div>
        <div class="tools">
          ${isMath ? `<button class="tool ${ui.calcOpen ? 'on' : ''}" data-act="calc">${ICON.calc}Calculator</button>
          ${s.real && s.real.exam ? '' : `<button class="tool" data-act="reference">${ICON.ref}Reference</button>`}` : ''}
          <button class="tool" data-act="exit-test">${ICON.exit}Save &amp; Exit</button>
        </div>
      </div>
      <div class="exam-body">
        ${ui.calcOpen && isMath ? `<div class="calc-pane"><div class="calc-head">Desmos Graphing Calculator<button data-act="calc" aria-label="Close calculator">×</button></div><div id="calcSlot" style="flex:1;display:flex"></div></div>` : ''}
        <div class="qpane">${body}</div>
      </div>
      <div class="exam-foot">
        <div class="who">${esc(Store.user().name)}</div>
        <div><button class="navtoggle" data-act="nav-toggle">${s.phase === 'review' ? 'Review page' : `Question ${s.current + 1} of ${n}`} ${ui.navOpen ? '▼' : '▲'}</button></div>
        <div class="right">
          ${s.phase === 'review' ? `<button class="btn btn-ghost" data-act="exam-back">Back</button><button class="btn btn-primary" data-act="submit-module">Submit module</button>`
          : `<button class="btn btn-ghost" data-act="exam-prev" ${s.current === 0 ? 'disabled' : ''}>Back</button><button class="btn btn-primary" data-act="exam-next">Next</button>`}
        </div>
      </div>
      ${ui.navOpen ? navPopHtml(s, m) : ''}
    </div>`;
    bindGridInput((v) => { m.responses[s.current] = v === '' ? null : v; Store.save(); });
    if (ui.calcOpen && isMath) mountCalculator();
    startTicker();
  }
  function navPopHtml(s, m) {
    return `<div class="navpop" role="dialog" aria-label="Question navigator">
      <div class="row"><b>${modTitle(s)} Questions</b><span class="spacer"></span><button class="btn btn-ghost btn-sm" data-act="nav-toggle">Close</button></div>
      <div class="legend" style="margin-top:8px"><span><i style="border:1.5px solid var(--accent);background:var(--accent)"></i>Answered</span><span><i style="border:1.5px dashed var(--dim)"></i>Unanswered</span><span>${ICON.flag.replace('<svg', '<svg width="14" height="14" style="color:#e0623a"')} For review</span></div>
      ${navGridHtml(s, m)}
      <div style="text-align:center"><button class="btn btn-ghost btn-sm" data-act="goto-review">Go to Review Page</button></div>
    </div>`;
  }
  function navGridHtml(s, m) {
    return `<div class="navgrid">${m.questions.map((_, i) => {
      const a = m.responses[i] !== null && m.responses[i] !== '';
      return `<button class="navcell ${a ? 'answered' : ''} ${i === s.current && s.phase === 'question' ? 'current' : ''}" data-act="goto" data-i="${i}" aria-label="Question ${i + 1}${a ? ', answered' : ''}${m.marked[i] ? ', marked' : ''}">${i + 1}${m.marked[i] ? `<svg class="flag" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z" fill="#e0623a"/></svg>` : ''}</button>`;
    }).join('')}</div>`;
  }
  function reviewPageHtml(s, m) {
    const un = m.responses.filter((r) => r === null || r === '').length;
    return `<div class="review-page">
      <h1>Check Your Work</h1>
      <p class="muted">On test day, you won't be able to move on to the next module until time expires. For these practice questions, you can click <b>Submit module</b> when you're ready.</p>
      <div class="card" style="text-align:left">
        <div class="row"><b>${modTitle(s)} Questions</b><span class="spacer"></span>
        <div class="legend"><span><i style="border:1.5px solid var(--accent);background:var(--accent)"></i>Answered</span><span><i style="border:1.5px dashed var(--dim)"></i>Unanswered</span><span>${ICON.flag.replace('<svg', '<svg width="14" height="14" style="color:#e0623a"')} For review</span></div></div>
        ${navGridHtml(s, m)}
        ${un ? `<p class="small" style="color:var(--bad);margin:0">${un} question${un > 1 ? 's are' : ' is'} unanswered. There is no penalty for guessing.</p>` : `<p class="small muted" style="margin:0">All questions answered.</p>`}
      </div>
    </div>`;
  }
  function renderBreak() {
    const s = ip(), cfg = cfgOf(s), between = s.breakKind === 'section';
    const prev = s.real ? s.real.order[s.real.order.indexOf(s.module) - 1] : 1;
    const head = between ? `${secName(s.queue[s.part - 1])} complete` : `Module ${prev} submitted`;
    const text = s.real ? `Next up: ${esc(curMod().name)}, ${curMod().questions.length} questions${s.timed ? ` and a ${curMod().min}-minute timer that starts when you begin` : ''}.`
      : between
      ? `Take a short break. Next up: ${secName(secOf(s))}, 2 modules of ${cfg.perModule} questions${s.timed ? `, ${cfg.minutes} minutes each` : ''}.`
      : `Your Module 2 is based on how you did in Module 1. It has ${cfg.perModule} questions${s.timed ? ` and a ${cfg.minutes}-minute timer that starts when you begin` : ''}.`;
    $app.innerHTML = `<div class="exam"><div class="exam-top"><div class="title">${head}</div><div></div><div></div></div>
      <div class="qpane"><div class="review-page stack" style="margin-top:40px">
        <span class="icon-circle orange" style="margin:0 auto;width:72px;height:72px">${ICON.check}</span>
        <h1>${head}</h1>
        <p class="muted">${text}</p>
        <div><button class="btn btn-accent" data-act="start-m2">${between ? `Start ${secName(secOf(s))}` : `Start Module ${s.module}`}</button></div>
      </div></div></div>`;
  }
  function startTicker() {
    const s = ip(), m = curMod(), el = document.getElementById('timer');
    if (!el) return;
    const paint = () => {
      if (s.timed) {
        const left = Math.max(0, m.endsAt - Date.now());
        el.className = 'timer tnum' + (left < 5 * 60000 ? ' low' : '');
        el.innerHTML = `${ui.timerHidden ? `<span class="small muted">Timer hidden</span>` : U.fmtTime(left / 1000)}<button data-act="timer-toggle">${ui.timerHidden ? 'Show' : 'Hide'}</button>`;
        if (left <= 0) { clearInterval(ticker); ticker = null; toast('Time is up for this module.'); submitModule(true); }
      } else {
        const spent = (m.spent.reduce((x, y) => x + y, 0) + (Date.now() - (s.lastTick || Date.now()))) / 1000;
        el.innerHTML = `${ui.timerHidden ? `<span class="small muted">Timer hidden</span>` : U.fmtTime(spent)}<button data-act="timer-toggle">${ui.timerHidden ? 'Show' : 'Hide'}</button>`;
      }
    };
    paint();
    clearInterval(ticker); ticker = setInterval(paint, 1000);
  }
  function examGoto(i) {
    trackTime(); const s = ip();
    s.current = i; s.phase = 'question'; ui.navOpen = false; Store.save(); renderExam();
  }
  function submitModule(timeUp) {
    trackTime();
    const s = ip(), m = curMod();
    if (s.real) {
      const next = s.real.order[s.real.order.indexOf(s.module) + 1];
      if (next === undefined) return finishRealTest();
      s.mods[next] = realModule(PracticeTests.get(s.real.key), next, s.timed);
      s.module = next; s.current = 0; s.phase = 'break'; s.breakKind = 'module'; ui.navOpen = false; ui.elimMode = false;
      Store.save(); return renderExam();
    }
    const correct = m.questions.filter((q, i) => QB.isCorrect(q, m.responses[i])).length;
    if (s.module === 1) {
      const sec = secOf(s);
      s.route = correct / m.questions.length >= cfgOf(s).threshold ? 'hard' : 'easy';
      const avoid = new Set(m.questions.map((q) => q.id));
      s.mods[2] = newModule(Engine.buildModule(sec, s.route === 'hard' ? 'm2hard' : 'm2easy', avoid), s.timed, sec);
      s.module = 2; s.current = 0; s.phase = 'break'; s.breakKind = 'module'; ui.navOpen = false; ui.elimMode = false;
      Store.save(); renderExam();
    } else {
      finishSection();
    }
  }
  // Score the section just finished; then start the next section (full SAT) or save the attempt.
  function finishSection() {
    const s = ip(), sec = secOf(s), items = [], counts = {};
    for (const k of [1, 2]) {
      const m = s.mods[k]; let c = 0;
      m.questions.forEach((q, i) => {
        const ok = QB.isCorrect(q, m.responses[i]); if (ok) c++;
        items.push({ q, response: m.responses[i], correct: ok, module: k, section: sec, qn: i + 1, marked: m.marked[i], spent: Math.round(m.spent[i] / 1000) });
      });
      counts[k] = c;
    }
    s.results = s.results || [];
    s.results.push({ section: sec, route: s.route, m1Correct: counts[1], m2Correct: counts[2], correct: counts[1] + counts[2], total: items.length, score: Engine.estimateScore(counts[1], counts[2], s.route, sec), items });
    const queue = s.queue || ['math'];
    if ((s.part || 0) + 1 < queue.length) {
      s.part = (s.part || 0) + 1; s.section = queue[s.part]; s.module = 1; s.route = null; s.current = 0;
      s.mods = { 1: newModule(Engine.buildModule(s.section, 'm1'), s.timed, s.section) };
      s.phase = 'break'; s.breakKind = 'section'; ui.navOpen = false; ui.elimMode = false; ui.calcOpen = false;
      Store.save(); return renderExam();
    }
    finishTest();
  }
  function finishTest() {
    const u = Store.user(), s = u.inProgress, parts = s.results;
    const items = parts.flatMap((r) => r.items);
    const base = { id: s.id, type: 'test', date: Date.now(), timed: s.timed, correct: parts.reduce((a, r) => a + r.correct, 0), total: items.length, duration: Math.round(items.reduce((a, it) => a + it.spent, 0)), items };
    const att = parts.length > 1
      ? { ...base, section: 'full', title: 'Full SAT practice test', score: parts.reduce((a, r) => a + r.score, 0), parts: parts.map(({ items: _, ...r }) => r) }
      : { ...base, section: parts[0].section, title: `${secName(parts[0].section)} practice test`, route: parts[0].route, m1Correct: parts[0].m1Correct, m2Correct: parts[0].m2Correct, score: parts[0].score };
    u.inProgress = null; Store.addAttempt(att);
    ui.calcOpen = false;
    go(`#/results/${att.id}`);
  }

  // ----- Desmos calculator (loaded on demand) -----
  function mountCalculator() {
    const slot = document.getElementById('calcSlot'); if (!slot) return;
    if (!calcHost) { calcHost = document.createElement('div'); calcHost.id = 'calculator'; calcHost.style.flex = '1'; }
    slot.appendChild(calcHost);
    if (calcInstance) { calcInstance.resize(); return; }
    if (desmosState === 'loading') return;
    if (window.Desmos) { calcInstance = Desmos.GraphingCalculator(calcHost, { keypad: true, expressionsCollapsed: false, settingsMenu: false }); return; }
    desmosState = 'loading';
    calcHost.innerHTML = `<div class="empty">Loading calculator…</div>`;
    const sc = document.createElement('script'); sc.src = DESMOS_URL; sc.async = true;
    sc.onload = () => { desmosState = 'ready'; calcHost.innerHTML = ''; calcInstance = Desmos.GraphingCalculator(calcHost, { keypad: true, settingsMenu: false }); };
    sc.onerror = () => { desmosState = 'none'; calcHost.innerHTML = `<div class="empty">The calculator needs an internet connection.<br><a href="https://www.desmos.com/calculator" target="_blank" rel="noopener">Open Desmos in a new tab</a></div>`; };
    document.head.appendChild(sc);
  }

  function referenceSheet() {
    modal(`<h2>Reference <button class="x" data-act="close-modal" aria-label="Close">×</button></h2>
      <div class="ref-grid">
        <div class="ref-item"><b>Circle</b><i>A</i> = π<i>r</i><sup>2</sup><br><i>C</i> = 2π<i>r</i></div>
        <div class="ref-item"><b>Rectangle</b><i>A</i> = ℓ<i>w</i></div>
        <div class="ref-item"><b>Triangle</b><i>A</i> = ½<i>bh</i></div>
        <div class="ref-item"><b>Pythagorean theorem</b><i>c</i><sup>2</sup> = <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup></div>
        <div class="ref-item"><b>Special right triangles</b>30°-60°-90°: <i>x</i>, <i>x</i>√3, 2<i>x</i><br>45°-45°-90°: <i>s</i>, <i>s</i>, <i>s</i>√2</div>
        <div class="ref-item"><b>Rectangular prism</b><i>V</i> = ℓ<i>wh</i></div>
        <div class="ref-item"><b>Cylinder</b><i>V</i> = π<i>r</i><sup>2</sup><i>h</i></div>
        <div class="ref-item"><b>Sphere</b><i>V</i> = <span class="frac"><span>4</span><span>3</span></span>π<i>r</i><sup>3</sup></div>
        <div class="ref-item"><b>Cone</b><i>V</i> = <span class="frac"><span>1</span><span>3</span></span>π<i>r</i><sup>2</sup><i>h</i></div>
        <div class="ref-item"><b>Pyramid</b><i>V</i> = <span class="frac"><span>1</span><span>3</span></span>ℓ<i>wh</i></div>
      </div>
      <p class="small muted" style="margin-top:14px">The number of degrees of arc in a circle is 360. The number of radians of arc in a circle is 2π. The sum of the measures in degrees of the angles of a triangle is 180.</p>`);
  }

  // ======================= Shared question renderer =======================
  function questionHtml(q, response, opts = {}) {
    const { elim = [], elimMode = false, reveal = false, locked = false } = opts;
    let ans;
    if (q.type === 'mcq') {
      ans = `<div class="choices" role="radiogroup">${q.choices.map((c, i) => {
        const cls = ['choice'];
        if (response === i) cls.push('selected');
        if (elim.includes(i) && response !== i) cls.push('eliminated');
        if (reveal && i === q.answer) cls.push('correct');
        if (reveal && response === i && i !== q.answer) cls.push('wrong');
        const strike = elimMode && !locked ? `<button class="strike ${elim.includes(i) ? 'undo' : ''}" data-act="elim" data-i="${i}" aria-label="${elim.includes(i) ? 'Undo eliminate' : 'Eliminate'} choice ${LETTERS[i]}">${elim.includes(i) ? 'Undo' : LETTERS[i]}</button>` : '';
        return `<div class="choice-row"><button class="${cls.join(' ')}" role="radio" aria-checked="${response === i}" data-act="choose" data-i="${i}" ${locked ? 'disabled' : ''}><span class="letter">${LETTERS[i]}</span><span class="content">${c}</span></button>${strike}</div>`;
      }).join('')}</div>`;
    } else {
      const v = response ?? '';
      const parsed = U.parseGrid(v);
      ans = `<div class="grid-entry">
        <input id="gridInput" inputmode="text" autocomplete="off" maxlength="6" value="${esc(v)}" placeholder="Answer" aria-label="Your answer" ${locked ? 'disabled' : ''}>
        <div class="preview" id="gridPreview">${v === '' ? '' : Number.isNaN(parsed) ? '<span style="color:var(--bad)">Not a valid entry</span>' : `Answer preview: <b>${esc(v)}</b>`}</div>
        ${reveal ? `<div><b>Correct answer:</b> ${q.answerHtml}${Number.isFinite(q.value) && !Number.isInteger(q.value) ? ` <span class="muted small">(≈ ${U.num(q.value)})</span>` : ''}</div>` : ''}
      </div>
      <div class="grid-help" style="margin-top:14px">Enter an integer, decimal or fraction (up to 5 characters, 6 with a minus sign). Use <b>/</b> for fractions, e.g. <b>3/4</b>. Mixed numbers like 3 1/2 are not accepted: enter <b>7/2</b> or <b>3.5</b>.</div>`;
    }
    return `<div class="stem">${q.stem}</div>${ans}`;
  }
  function bindGridInput(onChange) {
    const inp = document.getElementById('gridInput'); if (!inp) return;
    const prev = document.getElementById('gridPreview');
    inp.addEventListener('input', () => {
      inp.value = inp.value.replace(/[^0-9./\-]/g, '');
      const v = inp.value, p = U.parseGrid(v);
      prev.innerHTML = v === '' ? '' : Number.isNaN(p) ? '<span style="color:var(--bad)">Not a valid entry</span>' : `Answer preview: <b>${esc(v)}</b>`;
      onChange(v);
    });
  }

  // ======================= Practice runner (Hard Files & Topic Drills) =======================
  let practice = null;
  function startPractice(cfg) {
    practice = Object.assign({ responses: [], checked: [], current: 0, startedAt: Date.now(), finished: false }, cfg);
    practice.responses = practice.responses.length ? practice.responses : Array(cfg.questions.length).fill(null);
    practice.checked = practice.checked.length ? practice.checked : Array(cfg.questions.length).fill(false);
    go('#/practice');
  }
  function renderPractice() {
    const p = practice, q = p.questions[p.current];
    const done = p.checked.filter(Boolean).length;
    const correctN = p.questions.filter((qq, i) => p.checked[i] && QB.isCorrect(qq, p.responses[i])).length;
    const checked = p.checked[p.current], resp = p.responses[p.current], ok = checked && QB.isCorrect(q, resp);
    const allDone = done === p.questions.length;
    $app.innerHTML = shell(route().parts[0] === 'hard' ? 'hard' : p.kind === 'redo' ? 'mistakes' : p.title === 'Warm-up' ? '' : 'drills', `
      <div class="page-head"><div><h1>${esc(p.title)}</h1>
        <p>${done}/${p.questions.length} answered · ${correctN} correct</p></div>
        <div class="row">${(q.section || secOfSkill(q.skill)) === 'math' ? `<button class="btn btn-ghost btn-sm" data-act="reference">${ICON.ref.replace('<svg', '<svg width="16" height="16"')} Reference</button>
        <button class="btn btn-ghost btn-sm ${ui.calcOpen ? 'on' : ''}" data-act="calc">${ICON.calc.replace('<svg', '<svg width="16" height="16"')} ${ui.calcOpen ? 'Hide calculator' : 'Calculator'}</button>` : ''}
        <a class="btn btn-ghost btn-sm" href="${p.backHref}">Exit</a></div></div>
      <div class="card" style="margin-bottom:16px"><div class="progress-dots">${p.questions.map((qq, i) => {
        const c = p.checked[i] ? (QB.isCorrect(qq, p.responses[i]) ? 'ok' : 'no') : '';
        return `<button class="pdot ${c} ${i === p.current ? 'cur' : ''}" data-act="p-goto" data-i="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`;
      }).join('')}</div></div>
      <div class="${ui.calcOpen ? 'practice-layout' : ''}">${ui.calcOpen ? `<div class="calc-pane"><div class="calc-head">Desmos Graphing Calculator<button data-act="calc" aria-label="Close calculator">×</button></div><div id="calcSlot" style="flex:1;display:flex"></div></div>` : ''}
      <div class="card">
        <div class="row" style="margin-bottom:14px"><b>Question ${p.current + 1}</b>${diffBadge(q.difficulty)}<span class="badge">${esc(skillName(q.skill))}</span>
          <span class="spacer"></span>${q.type === 'mcq' && !checked ? `<button class="elim-btn ${ui.elimMode ? 'on' : ''}" data-act="elim-mode" title="Answer eliminator">ABC</button>` : ''}</div>
        ${questionHtml(q, resp, { reveal: checked, locked: checked, elim: (p.elim || {})[p.current] || [], elimMode: ui.elimMode })}
        ${checked ? `<div class="feedback ${ok ? 'ok' : 'no'}"><h4><span class="status-ico ${ok ? 'ok' : 'no'}">${ok ? '✓' : '✕'}</span>${ok ? 'Correct' : resp === null || resp === '' ? 'Not answered' : 'Incorrect'}${!ok && q.type === 'mcq' ? ` · correct answer: ${LETTERS[q.answer]}` : ''}</h4><span class="label">The recipe</span><div class="exp">${q.explanation}</div></div>` : ''}
        <div class="row" style="margin-top:20px">
          <button class="btn btn-ghost" data-act="p-prev" ${p.current === 0 ? 'disabled' : ''}>Back</button><span class="spacer"></span>
          ${!checked ? `<button class="btn btn-ghost" data-act="p-reveal">Show solution</button><button class="btn btn-primary" data-act="p-check" ${resp === null || resp === '' ? 'disabled' : ''} id="checkBtn">Check answer</button>`
          : allDone ? `<button class="btn btn-accent" data-act="p-finish">${p.kind === 'hard' ? 'Back to Hard Files' : p.kind === 'redo' ? 'Done' : 'Finish'}</button>`
          : `<button class="btn btn-primary" data-act="p-next">Next question</button>`}
        </div>
      </div></div>
      ${p.kind === 'hard' && done ? `<div class="row" style="margin-top:14px"><span class="spacer"></span><button class="btn btn-danger btn-sm" data-act="p-reset">Reset this file</button></div>` : ''}
    `);
    bindGridInput((v) => { p.responses[p.current] = v === '' ? null : v; const b = document.getElementById('checkBtn'); if (b) b.disabled = v === ''; });
    if (ui.calcOpen) mountCalculator();
  }
  function practiceCheck(reveal) {
    const p = practice, i = p.current; p.checked[i] = true;
    if (reveal && (p.responses[i] === null || p.responses[i] === '')) p.responses[i] = null;
    if (p.kind === 'hard') {
      const u = Store.user();
      const f = (u.hardFiles[p.fileId] = u.hardFiles[p.fileId] || { answers: {} });
      f.answers[i] = { response: p.responses[i], correct: QB.isCorrect(p.questions[i], p.responses[i]), q: p.questions[i], at: Date.now() };
      if (Object.keys(f.answers).length === p.questions.length && !f.solvedAt) { f.solvedAt = Date.now(); toast('Hard File solved! 🔥'); }
      Store.save();
    }
    if (p.kind === 'redo' && QB.isCorrect(p.questions[i], p.responses[i])) {
      const u = Store.user(); (u.fixed = u.fixed || {})[p.keys[i]] = Date.now(); Store.save();
    }
    renderPractice();
  }
  function finishPractice() {
    const p = practice;
    if (p.kind === 'hard') { practice = null; return go(`#/hard?d=${p.domain}`); }
    if (p.kind === 'redo') {
      const fixedN = p.questions.filter((q, i) => QB.isCorrect(q, p.responses[i])).length;
      practice = null; toast(`${fixedN} of ${p.questions.length} fixed${fixedN < p.questions.length ? '. The rest will come back.' : ''}`); return go('#/');
    }
    const items = p.questions.map((q, i) => ({ q, response: p.responses[i], correct: QB.isCorrect(q, p.responses[i]) }));
    const att = { id: U.uid(), type: 'drill', title: p.title, date: Date.now(), correct: items.filter((x) => x.correct).length, total: items.length, duration: Math.round((Date.now() - p.startedAt) / 1000), items };
    Store.addAttempt(att); practice = null;
    go(`#/results/${att.id}`);
  }

  // ======================= Hard Files =======================
  function renderHardFiles(dom) {
    const u = Store.user(), files = Engine.hardFiles().filter((f) => f.domain === dom);
    const all = Engine.hardFiles(), solved = all.filter((f) => Engine.fileProgress(u, f).solved).length;
    const st = Engine.skillStats(u);
    $app.innerHTML = shell('hard', `
      <div class="page-head"><div><h1>Hard Files</h1><p>${solved} of ${all.length} solved</p></div></div>
      <div class="grid" style="grid-template-columns: 280px 1fr; align-items:start" id="hfLayout">
        <div class="dark-panel stack">
          <span class="icon-circle orange">${ICON.fire}</span>
          <h2 style="margin:0">Choose a topic</h2>
          ${QB.SECTIONS.map((sec) => `<div class="cap" style="margin:14px 0 4px">${sec.name}</div>${QB.DOMAINS.filter((d) => d.section === sec.id).map((d) => `<a class="topic ${d.id === dom ? 'on' : ''}" href="#/hard?d=${d.id}">${d.name}</a>`).join('')}`).join('')}
        </div>
        <div class="grid g3">${files.map((f) => {
          const pr = Engine.fileProgress(u, f);
          const acc = f.skill && st[f.skill].total ? ` · your accuracy ${pct(st[f.skill].correct, st[f.skill].total)}%` : '';
          return `<a class="card file-card section-card" href="#/hard/${f.id}">
            <div class="top"><span class="icon-circle ${f.kind === 'generated' ? '' : 'orange'}" style="width:40px;height:40px">${f.kind === 'generated' ? ICON.fire : f.kind === 'custom' ? ICON.gear : ICON.bulb}</span>
              <div><h3>${esc(f.title)}</h3><div class="small muted">${f.subtitle}${acc}</div></div></div>
            <div class="meter"><span style="width:${pct(pr.answered, pr.total)}%"></span></div>
            <div class="meta"><span class="small muted tnum">${pr.answered}/${pr.total} solved · ${pr.correct} correct</span>${pr.solved ? `<span class="badge good">✓ Solved</span>` : pr.answered ? `<span class="badge">In progress</span>` : `<span class="badge hard">Hard</span>`}</div>
          </a>`;
        }).join('')}</div>
      </div>
      <style>@media (max-width: 860px){ #hfLayout{ grid-template-columns: 1fr !important; } }</style>
    `);
  }
  function openHardFile(id) {
    const file = Engine.hardFiles().find((f) => f.id === id);
    if (!file) return go('#/hard');
    const u = Store.user(), qs = Engine.hardFileQuestions(file);
    const saved = (u.hardFiles[id] || { answers: {} }).answers;
    const responses = qs.map((_, i) => (saved[i] ? saved[i].response : null));
    const checked = qs.map((_, i) => !!saved[i]);
    const first = checked.indexOf(false);
    practice = { kind: 'hard', fileId: id, domain: file.domain, title: file.title, questions: qs, responses, checked, current: first < 0 ? 0 : first, startedAt: Date.now(), backHref: `#/hard?d=${file.domain}` };
    renderPractice();
  }

  // ======================= Topic Drills =======================
  function renderDrills(dom) {
    const u = Store.user(), st = Engine.skillStats(u), sel = route().params.get('s');
    const skills = QB.SKILLS.filter((s) => s.domain === dom);
    const weak = Engine.weakSkills(u).slice(0, 3);
    $app.innerHTML = shell('drills', `
      <div class="page-head"><div><h1>Topic drills</h1></div>
        ${weak.length ? `<button class="btn btn-accent" data-act="smart-drill">Smart drill: my weakest topics</button>` : ''}</div>
      ${sectionTabs('drills', dom)}
      <div class="grid g2" style="align-items:start">
        <div class="card"><h2>Skills</h2>
          <table class="table"><tbody>${skills.map((s) => {
            const x = st[s.id];
            return `<tr><td><label class="row" style="gap:10px"><input type="radio" name="skill" value="${s.id}" ${(sel ? sel === s.id : s === skills[0]) ? 'checked' : ''}> ${esc(s.name)}</label></td>
              <td style="width:120px"><div class="meter" title="${x.total ? pct(x.correct, x.total) + '% correct' : 'Not practiced yet'}"><span style="width:${pct(x.correct, x.total)}%"></span></div></td>
              <td class="num small muted" style="width:70px">${x.total ? pct(x.correct, x.total) + '%' : '—'}</td></tr>`;
          }).join('')}</tbody></table>
        </div>
        <div class="card stack"><h2>Settings</h2>
          <div class="field"><label for="dDiff">Difficulty</label><select class="input" id="dDiff"><option value="mixed">Mixed</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></div>
          <div class="field"><label for="dCount">Number of questions</label><select class="input" id="dCount"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></div>
          <button class="btn btn-primary" data-act="start-drill">Start drill</button>
        </div>
      </div>`);
  }
  function sectionTabs(page, dom) {
    const cur = QB.sectionOf(dom);
    return `<div class="tabs">${QB.SECTIONS.map((x) => `<a class="tab ${x.id === cur ? 'active' : ''}" href="#/${page}?d=${QB.DOMAINS.find((d) => d.section === x.id).id}" style="text-decoration:none">${x.name}</a>`).join('')}</div>
      <div class="subtabs">${QB.DOMAINS.filter((d) => d.section === cur).map((d) => `<a class="${d.id === dom ? 'on' : ''}" href="#/${page}?d=${d.id}">${d.name}</a>`).join('')}</div>`;
  }
  function buildDrill(skillIds, diff, count) {
    const custom = Engine.customRuntime(), used = new Set();
    return Array.from({ length: count }, (_, i) => {
      const sk = skillIds[i % skillIds.length];
      const d = diff === 'mixed' ? ['easy', 'medium', 'hard'][Math.min(2, Math.floor((i / count) * 3))] : diff;
      const pool = custom.filter((q) => q.skill === sk && q.difficulty === d);
      if (pool.length && U.rand() < 0.3) return U.pick(pool);
      for (let t = 0; t < 8; t++) { const q = QB.generate(sk, d, { gridRate: 0.3, avoid: used }); if (!used.has(q.id) && !used.has(q.stem)) { used.add(q.id); used.add(q.stem); return q; } if (t === 7) return q; }
    });
  }

  // ======================= Results =======================
  function scoreChart(tests, key = 'scoreChart') {
    const data = tests.slice().reverse(); // oldest first
    const W = 640, H = 220, L = 44, R = 16, T = 14, B = 30;
    const x = (i) => L + (data.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (data.length - 1));
    const y = (v) => T + ((800 - v) / 600) * (H - T - B);
    const grid = [200, 400, 600, 800].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)" stroke-width="1"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" style="fill:var(--muted)">${v}</text>`).join('');
    const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.score).toFixed(1)}`).join(' ');
    const dots = data.map((d, i) => `<circle cx="${x(i)}" cy="${y(d.score)}" r="4.5" style="fill:var(--accent);stroke:var(--surface)" stroke-width="2"/>`).join('');
    const hits = data.map((d, i) => `<circle class="hit" cx="${x(i)}" cy="${y(d.score)}" r="16" fill="transparent" data-tip="${d.score} · ${U.fmtDate(d.date)}"/>`).join('');
    const last = data[data.length - 1];
    return `<div class="chart-wrap" id="${key}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Practice test scores over time, latest ${last.score}">
      ${grid}<path d="${path}" fill="none" style="stroke:var(--accent)" stroke-width="2" stroke-linejoin="round"/>${dots}
      <text x="${x(data.length - 1)}" y="${y(last.score) - 12}" text-anchor="middle" font-size="12" font-weight="700" style="fill:var(--text)">${last.score}</text>
      ${data.length > 1 ? `<text x="${L}" y="${H - 8}" font-size="11" style="fill:var(--muted)">Test 1</text><text x="${W - R}" y="${H - 8}" text-anchor="end" font-size="11" style="fill:var(--muted)">Test ${data.length}</text>` : `<text x="${x(0)}" y="${H - 8}" text-anchor="middle" font-size="11" style="fill:var(--muted)">Test 1</text>`}
      ${hits}</svg><div class="chart-tip"></div></div>`;
  }
  function bindChart() {
    document.querySelectorAll('.chart-wrap').forEach(bindOneChart);
  }
  function bindOneChart(wrap) {
    const tip = wrap.querySelector('.chart-tip');
    wrap.querySelectorAll('.hit').forEach((c) => {
      c.addEventListener('mouseenter', () => {
        const r = c.getBoundingClientRect(), w = wrap.getBoundingClientRect();
        tip.textContent = c.dataset.tip; tip.style.left = r.left - w.left + r.width / 2 + 'px'; tip.style.top = r.top - w.top + r.height / 2 + 'px'; tip.style.opacity = 1;
      });
      c.addEventListener('mouseleave', () => { tip.style.opacity = 0; });
    });
  }
  const resultsTabs = (on) => `<div class="tabs">${[['results', 'My results'], ['leaderboard', 'Leaderboard']].map(([k, l]) => `<a class="tab ${on === k ? 'active' : ''}" style="text-decoration:none" href="#/${k}">${l}</a>`).join('')}</div>`;
  function renderResults(filter) {
    const u = Store.user();
    const list = u.attempts.filter((a) => filter === 'all' || (filter === 'tests' ? a.type === 'test' || a.type === 'real' : a.type === 'drill'));
    const weak = Engine.weakSkills(u).slice(0, 5);
    $app.innerHTML = shell('results', `
      <div class="page-head"><div><h1>Results</h1></div></div>
      ${resultsTabs('results')}
      <div class="grid g2" style="align-items:start">
        ${['rw', 'math'].map((sec) => { const pts = sectionScores(u, sec); return `<div class="card"><h2>${secName(sec)}</h2>${pts.length ? scoreChart(pts, `chart-${sec}`) : `<div class="empty">Take a ${secName(sec)} or full SAT test to see your trend.</div>`}</div>`; }).join('')}
      </div>
      <div class="grid g2" style="align-items:start;margin-top:16px">
        <div class="card"><h2>Weakest topics</h2>${weak.length ? `<table class="table"><tbody>${weak.map((w) => `<tr><td>${esc(skillName(w.id))}<div class="small muted">${domainName(QB.skillById[w.id].domain)}</div></td>
          <td style="width:110px"><div class="meter"><span style="width:${pct(w.correct, w.total)}%"></span></div></td><td class="num tnum">${pct(w.correct, w.total)}%</td>
          <td class="num"><a href="#/hard/${Engine.suggestFile(u, w.id).id}">Hard File</a></td></tr>`).join('')}</tbody></table>` : `<div class="empty">Answer a few questions to see your weak topics.</div>`}</div>
      </div>
      <div class="row" style="margin:28px 0 12px"><h2 style="margin:0">Test history</h2><span class="spacer"></span>
        <div class="tabs" style="margin:0">${[['all', 'All'], ['tests', 'Tests'], ['drills', 'Drills']].map(([k, l]) => `<a class="tab ${filter === k ? 'active' : ''}" style="text-decoration:none" href="#/results?f=${k}">${l}</a>`).join('')}</div></div>
      <div class="card">${list.length ? attemptsTable(list) : `<div class="empty">Nothing here yet.</div>`}</div>`);
    bindChart();
  }
  function renderResult(id) {
    const u = Store.user(), a = Store.attempt(id);
    if (!a) return go('#/results');
    const ds = Engine.domainStats(a.items);
    const skill = {}; for (const it of a.items) { if (!QB.skillById[it.q.skill]) continue; const s = (skill[it.q.skill] = skill[it.q.skill] || { c: 0, t: 0 }); s.t++; if (it.correct) s.c++; }
    const weakHere = Object.entries(skill).filter(([, v]) => v.c < v.t).sort((x, y) => x[1].c / x[1].t - y[1].c / y[1].t).slice(0, 3);
    const filter = route().params.get('show') || 'all';
    const items = a.items.map((it, i) => ({ ...it, n: i })).filter((it) => it.q.stem && (filter === 'all' || (filter === 'wrong' ? !it.correct : it.marked)));
    const slimOnly = !a.items.some((it) => it.q.stem);
    const isTest = a.type === 'test' || a.type === 'real', isReal = a.type === 'real';
    $app.innerHTML = shell('results', `
      <div class="page-head"><div><h1>${esc(a.title)}</h1><p>${U.fmtDate(a.date)}</p></div>
        <div class="row"><a class="btn btn-ghost" href="#/results">All results</a>${isTest ? `<a class="btn btn-accent" href="${a.exam ? '#/exams?f=' + encodeURIComponent((Exams.get(a.exam) || {}).family || '') : '#/tests'}">New test</a>` : `<a class="btn btn-accent" href="#/drills">New drill</a>`}</div></div>
      <div class="grid g2" style="align-items:stretch">
        <div class="card score-hero">
          ${isReal ? `<div><div class="score-big">${a.correct}/${a.total}</div><div class="score-range">Correct · ${pct(a.correct, a.total)}% · ${a.exam ? 'practice set' : 'real practice test'}</div></div>
            <div class="stack small">${(a.mods || []).map((m) => `<div><b>${esc(m.name)}</b>: ${m.correct}/${m.total}</div>`).join('')}<div class="muted">${esc(a.examName || secName(a.section))} · ${a.timed ? 'Timed' : 'Untimed'} · ${U.fmtTime(a.duration)} total</div></div>`
          : isTest && a.section === 'full' ? `<div><div class="score-big">${a.score}</div><div class="score-range">Estimated total · 400–1600</div></div>
            <div class="stack small">${a.parts.map((p) => `<div><b>${secName(p.section)}: ${p.score}</b> <span class="muted">· ${p.correct}/${p.total} correct · ${p.route === 'hard' ? 'harder' : 'easier'} Module 2</span></div>`).join('')}<div class="muted">${a.timed ? 'Timed' : 'Untimed'} · ${U.fmtTime(a.duration)} total</div></div>`
          : isTest ? `<div><div class="score-big">${a.score}</div><div class="score-range">Estimated ${secName(a.section || 'math')} score · 200–800</div></div>
            <div class="stack small"><div><b>${a.correct}/${a.total}</b> correct</div><div>Module 1: <b>${a.m1Correct}/${a.total / 2}</b></div><div>Module 2 (${a.route === 'hard' ? 'harder' : 'easier'}): <b>${a.m2Correct}/${a.total / 2}</b></div><div class="muted">${a.timed ? 'Timed' : 'Untimed'} · ${U.fmtTime(a.duration)} total</div></div>`
          : `<div><div class="score-big">${pct(a.correct, a.total)}%</div><div class="score-range">${a.correct} of ${a.total} correct · ${U.fmtTime(a.duration)}</div></div>`}
        </div>
        ${isReal ? (() => { const om = a.items.filter((it) => it.response === null || it.response === '').length; return `<div class="card"><h3>Summary</h3><table class="table"><tbody>
          <tr><td>Correct</td><td class="num tnum">${a.correct}</td></tr><tr><td>Incorrect</td><td class="num tnum">${a.total - a.correct - om}</td></tr><tr><td>Omitted</td><td class="num tnum">${om}</td></tr>
          <tr><td>Marked for review</td><td class="num tnum">${a.items.filter((it) => it.marked).length}</td></tr></tbody></table></div>`; })()
        : `<div class="card"><h3>By domain</h3><table class="table"><tbody>${QB.DOMAINS.filter((d) => ds[d.id].total).map((d) => `<tr><td>${d.name}</td>
          <td style="width:45%"><div class="meter"><span style="width:${pct(ds[d.id].correct, ds[d.id].total)}%"></span></div></td><td class="num tnum">${ds[d.id].correct}/${ds[d.id].total}</td></tr>`).join('')}</tbody></table></div>`}
      </div>
      ${weakHere.length ? `<div class="card" style="margin-top:16px"><h3>Weak topics in this attempt · next steps</h3><div class="grid g3">${weakHere.map(([sid, v]) => {
        const f = Engine.suggestFile(u, sid);
        return `<div class="stack" style="border:1px solid var(--line);border-radius:12px;padding:14px"><b>${esc(skillName(sid))}</b><div class="small muted">${v.c}/${v.t} correct</div>
          <div class="row"><a class="btn btn-accent btn-sm" href="#/hard/${f.id}">Hard File</a><a class="btn btn-ghost btn-sm" href="#/drills?d=${QB.skillById[sid].domain}&s=${sid}">Drill</a></div></div>`;
      }).join('')}</div></div>` : ''}
      ${isTest ? pacingHtml(a) : ''}
      <div class="row" style="margin:28px 0 12px"><h2 style="margin:0">Answer review</h2><span class="spacer"></span>
        <div class="tabs" style="margin:0">${[['all', 'All'], ['wrong', 'Incorrect'], ...(isTest ? [['marked', 'Marked']] : [])].map(([k, l]) => `<a class="tab ${filter === k ? 'active' : ''}" style="text-decoration:none" href="#/results/${a.id}?show=${k}">${l}</a>`).join('')}</div></div>
      <div class="stack">${items.length ? items.map((it) => reviewItem(it, isTest)).join('') : `<div class="card empty">${slimOnly ? 'The questions of this older attempt are not stored, so it can’t be reviewed.' : 'No questions in this view.'}</div>`}</div>
      <div class="row" style="margin-top:20px"><span class="spacer"></span><button class="btn btn-danger btn-sm" data-act="delete-attempt" data-id="${a.id}">Delete this attempt</button></div>`);
  }
  function pacingHtml(a) {
    if (!a.items.some((it) => it.spent > 0)) return '';
    const secs = [...new Set(a.items.map((it) => it.section || 'math'))];
    const target = { rw: 71, math: 95 }; // seconds per question on test day
    const ownPace = a.type === 'real' && (a.mods || []).length && a.mods.every((m) => m.min) ? a.mods.reduce((t, m) => t + m.min * 60, 0) / a.total : null;
    const n = (it, i) => it.qn || (i % (a.total / (secs.length * 2))) + 1;
    const slow = a.items.map((it, i) => ({ ...it, n: n(it, i) })).sort((x, y) => (y.spent || 0) - (x.spent || 0)).slice(0, 3);
    return `<div class="card" style="margin-top:16px"><h3>Pacing</h3>
      <div class="grid g4">${secs.map((sec) => { const xs = a.items.filter((it) => (it.section || 'math') === sec); const avg = xs.reduce((t, it) => t + (it.spent || 0), 0) / xs.length;
        return `<div class="stat"><span class="v tnum" style="font-size:1.6rem">${U.fmtTime(avg)}</span><span class="l">Avg per question · ${esc(a.examName || secName(sec))} <span class="muted">(${ownPace ? 'allowed' : 'test day'} ≈ ${U.fmtTime(ownPace || target[sec])})</span></span></div>`; }).join('')}
        <div class="stat"><span class="v tnum" style="font-size:1.6rem">${a.items.filter((it) => it.spent > 120).length}</span><span class="l">Questions over 2:00</span></div>
        <div class="stack small"><b>Slowest questions</b>${slow.map((it) => `<div class="row" style="gap:6px"><span class="status-ico ${it.correct ? 'ok' : 'no'}" style="width:18px;height:18px;font-size:.65rem">${it.correct ? '✓' : '✕'}</span>${secs.length > 1 ? `${(QB.sectionById[it.section] || {}).short} ` : ''}M${it.module} · Q${it.n} <span class="muted">${U.fmtTime(it.spent)}</span></div>`).join('')}</div>
      </div></div>`;
  }
  function reviewItem(it, isTest) {
    const q = it.q, answered = it.response !== null && it.response !== '';
    const yours = !answered ? '<i>Omitted</i>' : q.type === 'mcq' ? `${LETTERS[it.response]}` : esc(it.response);
    const right = q.type === 'mcq' ? LETTERS[q.answer] : q.answerHtml;
    return `<details class="review-item"><summary>
      <span class="status-ico ${it.correct ? 'ok' : answered ? 'no' : 'skip'}" aria-label="${it.correct ? 'Correct' : answered ? 'Incorrect' : 'Omitted'}">${it.correct ? '✓' : answered ? '✕' : '–'}</span>
      <b>${isTest ? `M${it.module} · Q${it.qn || it.n % 22 + 1}` : `Q${it.n + 1}`}</b>
      <span class="small muted">${esc(q.skill ? skillName(q.skill) : '')}</span><span class="spacer"></span>
      ${it.marked ? `<span class="badge">Marked</span>` : ''}${diffBadge(q.difficulty)}
      <span class="small tnum">You: <b>${yours}</b> · Correct: <b>${right}</b></span>
    </summary><div class="body">
      ${questionHtml(q, it.response, { reveal: true, locked: true })}
      <div class="feedback ${it.correct ? 'ok' : 'no'}"><h4>The recipe${isTest && it.spent !== undefined ? ` <span class="small muted" style="font-weight:600">· ${U.fmtTime(it.spent)} spent</span>` : ''}</h4><div class="exp">${q.explanation}</div></div>
    </div></details>`;
  }

  // ======================= Profile =======================
  function renderProfile() {
    const u = Store.user(), s = userSummary(u), st = Engine.skillStats(u);
    $app.innerHTML = shell('profile', `
      <div class="page-head"><div class="row" style="gap:16px"><span class="avatar" style="width:64px;height:64px;font-size:1.6rem">${esc(u.name[0].toUpperCase())}</span>
        <div><div class="eyebrow">Student profile</div><h1 style="margin:0">${esc(u.name)}</h1><p>@${esc(u.username || Store.data.current)} · Member since ${U.fmtDate(u.created)}</p></div></div>
        <div class="row"><button class="btn btn-ghost" data-act="logout">Sign out</button></div></div>
      <div class="grid g4">
        <div class="card stat"><span class="v tnum">${s.tests.length}</span><span class="l">Practice tests</span></div>
        <div class="card stat"><span class="v tnum">${s.bestTotal ?? '—'}</span><span class="l">Best total · R&amp;W ${s.bestRW ?? '—'} · Math ${s.bestMath ?? '—'}</span></div>
        <div class="card stat"><span class="v tnum">${s.solved}/${s.filesTotal}</span><span class="l">Hard Files solved</span></div>
        <div class="card stat"><span class="v tnum">${s.answered ? s.accuracy + '%' : '—'}</span><span class="l">Accuracy (${s.answered} questions)</span></div>
      </div>
      <div class="card" style="margin-top:16px"><h2>Progress by skill</h2>
        <p class="muted small" style="margin:0 0 10px">Tap a section to see its skills.</p>
        ${QB.DOMAINS.map((d) => {
          const sks = QB.SKILLS.filter((sk) => sk.domain === d.id);
          const tot = sks.reduce((a, sk) => ({ c: a.c + st[sk.id].correct, t: a.t + st[sk.id].total }), { c: 0, t: 0 });
          return `<details class="skill-group"><summary>
              <span class="sg-name">${esc(d.name)}<span class="muted small"> · ${sks.length} skills</span></span>
              <span class="meter sg-meter" aria-hidden="true"><span style="width:${pct(tot.c, tot.t)}%"></span></span>
              <span class="tnum sg-pct">${tot.t ? `${pct(tot.c, tot.t)}% <span class="muted small">(${tot.c}/${tot.t})</span>` : '<span class="muted">Not started</span>'}</span>
            </summary>
            <table class="table"><thead><tr><th>Skill</th><th style="width:32%">Accuracy</th><th class="num">Correct</th><th></th></tr></thead><tbody>
            ${sks.map((sk) => { const x = st[sk.id]; return `<tr><td>${esc(sk.name)}</td>
              <td><div class="meter"><span style="width:${pct(x.correct, x.total)}%"></span></div></td><td class="num tnum">${x.total ? `${x.correct}/${x.total}` : '—'}</td>
              <td class="num"><a href="#/drills?d=${sk.domain}&s=${sk.id}">Drill</a></td></tr>`; }).join('')}
            </tbody></table></details>`;
        }).join('')}</div>
      <div class="grid g2" style="margin-top:16px;align-items:start">
        <form class="card stack" id="pwForm" novalidate><h2>Change password</h2>
          <input class="input" type="password" id="pwCur" placeholder="Current password" autocomplete="current-password">
          <input class="input" type="password" id="pwNew" placeholder="New password (at least ${Store.MIN_PASSWORD} characters)" autocomplete="new-password">
          <div class="form-error" id="pwErr" role="alert" hidden></div>
          <div><button class="btn btn-primary">Update password</button></div></form>
        <div class="card stack"><h2>Your data</h2>
          <p class="muted" style="margin:0">Your progress is stored in this browser. Download a backup to move it to another device; restoring adds it to the account you're signed in to.</p>
          <div class="row"><button class="btn btn-ghost" data-act="export-mine">Download backup</button><label class="btn btn-ghost">Restore backup<input type="file" accept=".json" id="importFile" hidden></label></div>
          <div><button class="btn btn-danger" data-act="delete-me">Delete my account</button></div></div></div>`);
    bindImport((t) => Store.importMine(t));
    document.getElementById('pwForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = await Store.changePassword(document.getElementById('pwCur').value, document.getElementById('pwNew').value);
      if (err) return formError('pwErr', err);
      formError('pwErr', ''); e.target.reset(); toast('Password updated');
    });
  }
  function bindImport(restore) {
    const f = document.getElementById('importFile'); if (!f) return;
    f.addEventListener('change', async () => {
      const file = f.files[0]; if (!file) return;
      try { const msg = await restore(await file.text()); toast(msg || 'Backup restored'); render(); } catch (e) { alert('Could not restore: ' + e.message); }
      f.value = '';
    });
  }

  // ======================= Admin =======================
  function renderAdmin(tab, editId, params = new URLSearchParams()) {
    if (Store.adminMustChange) tab = 'settings'; // the default password must be replaced before anything else
    // Server mode: pick up students' latest results (not on form tabs, where a redraw would lose typing).
    if (Store.server && ['overview', 'students', 'activity', 'content', 'student'].includes(tab)) {
      Store.refresh(15000).then((fresh) => { if (fresh && route().parts[0] === 'admin' && Store.isAdmin()) render(); });
    }
    const range = params.get('r') || '30';
    const heads = {
      overview: ['Overview', 'How the platform is doing at a glance.'],
      students: ['Students', `Every student account ${Store.server ? 'on this site' : 'on this device'}, with their progress.`],
      activity: ['Activity', 'When students study, and how often.'],
      content: ['Tests & content', 'Which tests and topics are used, scores and the hardest skills.'],
      questions: ['Manage questions', 'Your questions appear in Topic Drills, Practice Tests and (if hard) in Hard Files.'],
      add: [editId ? 'Edit question' : 'Add a question', 'Write the stem, choices and explanation. The preview updates as you go.'],
      preview: ['Generator preview', 'Sample the built-in question templates by skill and difficulty.'],
      settings: ['Account & data', 'Your admin sign-in details, sample data and platform backups.'],
    };
    if (tab === 'student') return adminStudent(params.get('k'));
    if (!heads[tab]) tab = 'overview';
    const [title, sub] = heads[tab];
    const ranged = ['overview', 'activity', 'content'].includes(tab);
    let body = '';
    if (tab === 'add') body = adminForm(editId);
    else if (tab === 'overview') body = adminOverview(range);
    else if (tab === 'activity') body = adminActivity(range);
    else if (tab === 'content') body = adminContent(range);
    else if (tab === 'students') body = adminStudents(params);
    else if (tab === 'preview') body = adminPreview();
    else if (tab === 'settings') body = adminSettings();
    else body = adminList();
    const noData = ranged && !Object.keys(Store.data.users).length;
    $app.innerHTML = adminShell(tab, `
      <div class="page-head"><div><h1>${title}</h1><p>${sub}</p></div>
        ${ranged && !noData ? rangeSwitch(tab, range) : ''}</div>
      ${noData ? `<div class="card empty">${ICON.chart}<h3>No students yet</h3><p>Charts fill in as students use the site. To see how it looks, load sample data.</p><button class="btn btn-accent" data-act="sample-load">Load sample data</button></div>` : body}`);
    if (tab === 'add') bindAdminForm(editId);
    if (tab === 'settings') bindAdminSettings();
    if (tab === 'students') bindAdminStudents();
    Charts.mount();
  }
  const RANGES = [['7', '7 days'], ['30', '30 days'], ['90', '90 days'], ['all', 'All time']];
  const rangeSwitch = (tab, r) => `<div class="tabs seg" style="margin:0" role="tablist" aria-label="Time range">${RANGES.map(([k, l]) => `<a class="tab ${k === r ? 'active' : ''}" role="tab" aria-selected="${k === r}" href="#/admin?tab=${tab}&r=${k}">${l}</a>`).join('')}</div>`;

  // ======================= Admin analytics: data =======================
  const DAY = 864e5;
  const dayStart = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const KIND_LABEL = { full: 'Full SAT', rw: 'R&W test', math: 'Math test', drill: 'Topic drill', hard: 'Hard File' };
  const relTime = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : m < 2880 ? 'yesterday' : `${Math.round(m / 1440)} days ago`; };
  const statusOf = (last) => { const d = (Date.now() - last) / DAY; return d <= 2 ? ['Active', 'good'] : d <= 7 ? ['Idle', 'medium'] : ['Inactive', 'bad']; };
  function gather() {
    const users = Object.entries(Store.data.users).map(([k, u]) => ({ k, u, s: userSummary(u), streak: streakInfo(u).streak }));
    const ev = [];
    for (const { k, u } of users) {
      for (const a of u.attempts) {
        const its = a.items || [], answered = its.filter((it) => it.response !== null && it.response !== '');
        ev.push({ k, t: a.date, start: a.date - (a.duration || 0) * 1000, kind: a.type === 'test' ? a.section || 'math' : 'drill', n: answered.length, c: its.filter((it) => it.correct).length, dur: a.duration || 0, a });
      }
      for (const [fid, f] of Object.entries(u.hardFiles || {})) for (const x of Object.values(f.answers || {})) if (x.at) ev.push({ k, t: x.at, start: x.at - 95e3, kind: 'hard', n: 1, c: x.correct ? 1 : 0, dur: 95, fid });
      for (const t of u.logins || []) ev.push({ k, t, start: t, kind: 'login', n: 0, c: 0, dur: 0 });
    }
    return { users, ev };
  }
  function windowOf(range, ev) {
    const now = Date.now();
    if (range === 'all') { const first = Math.min(now - 7 * DAY, ...ev.map((e) => e.t)); return { from: dayStart(first), to: now, days: Math.ceil((now - dayStart(first)) / DAY) }; }
    const days = +range; return { from: dayStart(now) - (days - 1) * DAY, to: now, days };
  }
  const inWin = (ev, w) => ev.filter((e) => e.t >= w.from && e.t <= w.to);
  function daily(ev, w, fn) {
    const out = Array.from({ length: w.days }, (_, i) => ({ t: w.from + i * DAY, xs: [] }));
    for (const e of ev) { const i = Math.floor((dayStart(e.t) - w.from) / DAY); if (i >= 0 && i < out.length) out[i].xs.push(e); }
    return out.map((d) => ({ t: d.t, v: fn(d.xs) }));
  }
  // Long ranges are shown per week so charts stay readable.
  function bucketed(ev, w, fn) {
    const d = daily(ev, w, (xs) => xs);
    if (w.days <= 92) return d.map((x) => ({ label: U.fmtDate(x.t).replace(/, \d{4}$/, ''), v: fn(x.v) }));
    const out = [];
    for (let i = 0; i < d.length; i += 7) { const chunk = d.slice(i, i + 7); out.push({ label: `Week of ${U.fmtDate(chunk[0].t).replace(/, \d{4}$/, '')}`, v: fn(chunk.flatMap((x) => x.v)) }); }
    return out;
  }
  const distinct = (xs) => new Set(xs.map((e) => e.k)).size;
  const sumN = (xs) => xs.reduce((a, e) => a + e.n, 0);
  const pctS = (v) => `${Math.round(v)}%`;
  function delta(cur, prev, unit = '') {
    if (!prev && !cur) return '';
    if (!prev) return `<span class="delta up">${ICON.trend} new</span>`;
    const d = Math.round(((cur - prev) / prev) * 100);
    return `<span class="delta ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d)}%${unit}</span>`;
  }
  const kpi = (icon, label, value, sub, d = '') => `<div class="kpi"><div class="kpi-top"><span class="ic">${ICON[icon]}</span>${d}</div><div class="v tnum">${value}</div><div class="l">${label}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;
  const panel = (title, sub, inner, extra = '') => `<div class="card panel"><div class="panel-head"><div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</div>${inner}</div>`;
  const shortDay = (l) => l.replace(/^Week of /, '');
  const rangeWord = (r) => (r === 'all' ? 'all time' : `last ${r} days`);

  // ======================= Admin: Overview =======================
  function adminOverview(range) {
    const { users, ev } = gather(), w = windowOf(range, ev), cur = inWin(ev, w);
    const prevW = { from: w.from - w.days * DAY, to: w.from - 1, days: w.days }, prev = inWin(ev, prevW);
    const work = (xs) => xs.filter((e) => e.kind !== 'login');
    const tests = (xs) => xs.filter((e) => ['full', 'rw', 'math'].includes(e.kind));
    const acc = (xs) => { const n = sumN(work(xs)), c = work(xs).reduce((a, e) => a + e.c, 0); return n ? (100 * c) / n : 0; };
    const hours = (xs) => work(xs).reduce((a, e) => a + e.dur, 0) / 3600;
    const newU = users.filter((x) => x.u.created >= w.from).length, newPrev = users.filter((x) => x.u.created >= prevW.from && x.u.created < w.from).length;
    const totals = users.map((x) => x.s.bestTotal).filter((v) => v !== null);
    const avgTotal = totals.length ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length / 10) * 10 : '—';
    const solved = users.reduce((a, x) => a + Object.values(x.u.hardFiles || {}).filter((f) => f.solvedAt && f.solvedAt >= w.from).length, 0);
    const dau = bucketed(cur, w, distinct), qpd = bucketed(work(cur), w, sumN);
    const hourly = Array(24).fill(0); for (const e of work(cur)) hourly[new Date(e.start).getHours()] += e.n;
    const peak = hourly.indexOf(Math.max(...hourly));
    const hh = (h) => `${String(h).padStart(2, '0')}:00`;
    const usage = ['full', 'rw', 'math', 'drill', 'hard'].map((k) => { const xs = work(cur).filter((e) => e.kind === k); return { k, n: k === 'hard' ? new Set(xs.map((e) => e.k + e.fid)).size : xs.length, users: distinct(xs) }; });
    const top = users.filter((x) => x.s.bestTotal !== null).sort((a, b) => b.s.bestTotal - a.s.bestTotal).slice(0, 6);
    const attention = users.map((x) => ({ ...x, last: x.s.lastActive })).filter((x) => Date.now() - x.last > 7 * DAY).sort((a, b) => a.last - b.last).slice(0, 6);
    const feed = [...work(ev).filter((e) => e.kind !== 'hard'), ...users.map((x) => ({ k: x.k, t: x.u.created, kind: 'signup' }))].sort((a, b) => b.t - a.t).slice(0, 9);
    const nameOf = (k) => esc((Store.data.users[k] || {}).name || k);
    const feedText = (e) => e.kind === 'signup' ? 'created an account' : e.kind === 'drill' ? `finished a drill · <b>${e.a.correct}/${e.a.total}</b>` : `finished ${KIND_LABEL[e.kind]} · <b>${e.a.score}</b>`;
    return `
      <div class="kpi-grid">
        ${kpi('users', 'Students', users.length, `${newU} new · ${rangeWord(range)}`, range === 'all' ? '' : delta(newU, newPrev))}
        ${kpi('fire', 'Active students', distinct(cur), `${users.length ? Math.round((100 * distinct(cur)) / users.length) : 0}% of all students`, range === 'all' ? '' : delta(distinct(cur), distinct(prev)))}
        ${kpi('target', 'Questions answered', Charts.fmtN(sumN(work(cur))), `${(sumN(work(cur)) / Math.max(1, distinct(cur))).toFixed(0)} per active student`, range === 'all' ? '' : delta(sumN(work(cur)), sumN(work(prev))))}
        ${kpi('test', 'Tests completed', tests(cur).length, `${tests(cur).filter((e) => e.kind === 'full').length} full SATs`, range === 'all' ? '' : delta(tests(cur).length, tests(prev).length))}
        ${kpi('check', 'Average accuracy', pctS(acc(cur)), 'All answers in this period', range === 'all' ? '' : `<span class="delta ${acc(cur) >= acc(prev) ? 'up' : 'down'}">${acc(cur) >= acc(prev) ? '▲' : '▼'} ${Math.abs(acc(cur) - acc(prev)).toFixed(1)} pts</span>`)}
        ${kpi('clock', 'Study time', `${Math.round(hours(cur))}h`, `${Math.round((hours(cur) * 60) / Math.max(1, distinct(cur)))} min per active student`, range === 'all' ? '' : delta(hours(cur), hours(prev)))}
        ${kpi('trophy', 'Average best total', avgTotal, `${totals.length} students with a total score`)}
        ${kpi('bolt', 'Hard Files solved', solved, rangeWord(range))}
      </div>
      <div class="admin-grid g-2-1">
        ${panel('Daily active students', `Students who logged in or practiced · ${rangeWord(range)}`, Charts.slot((w) => Charts.line([{ name: 'Active students', cls: 'c1', values: dau.map((d) => d.v) }], dau.map((d) => d.label), { w,  label: 'Daily active students', short: shortDay })))}
        ${panel('Peak hours', `Busiest at <b>${hh(peak)}–${hh((peak + 1) % 24)}</b>`, Charts.slot((w) => Charts.bars(hourly.map((v, h) => ({ label: `${hh(h)}–${hh((h + 1) % 24)}`, short: String(h), value: v, hi: h === peak, tip: `${hh(h)}–${hh((h + 1) % 24)}: ${v} questions` })), { w,  label: 'Questions answered by hour of day', every: 3, h: 220 })))}
      </div>
      <div class="admin-grid g-2-1">
        ${panel('Questions answered', `Per ${w.days > 92 ? 'week' : 'day'} · ${rangeWord(range)}`, Charts.slot((w) => Charts.bars(qpd.map((d) => ({ label: d.label, short: shortDay(d.label), value: d.v })), { w,  label: 'Questions answered per day' })))}
        ${panel('Most used', 'Sessions by type', Charts.hbars(usage.map((x) => ({ label: KIND_LABEL[x.k], value: x.n, text: String(x.n), tip: `${KIND_LABEL[x.k]}: ${x.n} sessions by ${x.users} students` }))), `<a class="small" href="#/admin?tab=content&r=${range}">Details ${ICON.chevR}</a>`)}
      </div>
      <div class="admin-grid g-3">
        ${panel('Top students', 'By best total score', top.length ? `<div class="mini-list">${top.map((x, i) => `<a href="#/admin?tab=student&k=${encodeURIComponent(x.k)}"><span class="rank">${i + 1}</span><span class="who"><b>${esc(x.u.name)}</b><small>R&amp;W ${x.s.bestRW} · Math ${x.s.bestMath}</small></span><b class="tnum">${x.s.bestTotal}</b></a>`).join('')}</div>` : '<p class="muted small">No total scores yet.</p>')}
        ${panel('Needs attention', 'No activity for over a week', attention.length ? `<div class="mini-list">${attention.map((x) => `<a href="#/admin?tab=student&k=${encodeURIComponent(x.k)}"><span class="avatar sm">${esc(x.u.name[0])}</span><span class="who"><b>${esc(x.u.name)}</b><small>Last active ${relTime(x.last)}</small></span>${ICON.chevR}</a>`).join('')}</div>` : '<p class="muted small">Everyone has been active this week.</p>')}
        ${panel('Recent activity', '', `<div class="feed">${feed.map((e) => `<div><span class="avatar sm">${nameOf(e.k)[0]}</span><span><b>${nameOf(e.k)}</b> ${feedText(e)}<small>${relTime(e.t)}</small></span></div>`).join('')}</div>`)}
      </div>`;
  }

  // ======================= Admin: Activity =======================
  function adminActivity(range) {
    const { users, ev } = gather(), w = windowOf(range, ev), cur = inWin(ev, w);
    const work = cur.filter((e) => e.kind !== 'login');
    const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const m = WD.map(() => Array(24).fill(0)); for (const e of work) { const d = new Date(e.start); m[(d.getDay() + 6) % 7][d.getHours()] += e.n; }
    const byDay = WD.map((l, i) => ({ label: l, value: m[i].reduce((a, b) => a + b, 0) }));
    const topDay = byDay.reduce((a, b) => (b.value > a.value ? b : a), byDay[0]);
    const hourly = Array(24).fill(0); for (const e of work) hourly[new Date(e.start).getHours()] += e.n;
    const peak = hourly.indexOf(Math.max(...hourly));
    const hh = (h) => `${String(h).padStart(2, '0')}:00`;
    // Sessions: activity of one student with gaps under 30 minutes.
    const sessions = []; const byUser = {};
    for (const e of cur) (byUser[e.k] = byUser[e.k] || []).push(e);
    for (const xs of Object.values(byUser)) {
      xs.sort((a, b) => a.start - b.start); let s0 = null, s1 = 0;
      for (const e of xs) { if (s0 === null || e.start - s1 > 30 * 60e3) { if (s0 !== null) sessions.push((s1 - s0) / 60e3); s0 = e.start; } s1 = Math.max(s1, e.t); }
      if (s0 !== null) sessions.push((s1 - s0) / 60e3);
    }
    const bins = [[0, 5, '<5'], [5, 15, '5–15'], [15, 30, '15–30'], [30, 60, '30–60'], [60, 120, '1–2 h'], [120, 1e9, '2 h+']];
    const sessHist = bins.map(([a, b, l]) => ({ label: `${l} min`.replace(' h min', ' h').replace('h+ min', 'h+'), short: l, value: sessions.filter((x) => x >= a && x < b).length }));
    const avgSess = sessions.length ? Math.round(sessions.reduce((a, b) => a + b, 0) / sessions.length) : 0;
    const wau = bucketed(cur, w, distinct);
    const weeks = []; const now = Date.now();
    const nW = Math.min(12, Math.max(4, Math.ceil(w.days / 7)));
    for (let i = nW - 1; i >= 0; i--) { const to = dayStart(now) + DAY - i * 7 * DAY, from = to - 7 * DAY; weeks.push({ label: `Week of ${U.fmtDate(from).replace(/, \d{4}$/, '')}`, short: U.fmtDate(from).replace(/, \d{4}$/, ''), signups: users.filter((x) => x.u.created >= from && x.u.created < to).length, active: distinct(ev.filter((e) => e.t >= from && e.t < to)) }); }
    const activeDays = users.map((x) => new Set(cur.filter((e) => e.k === x.k).map((e) => dayStart(e.t))).size).filter(Boolean);
    const avgDays = activeDays.length ? (activeDays.reduce((a, b) => a + b, 0) / activeDays.length / Math.max(1, w.days / 7)).toFixed(1) : 0;
    const logins = cur.filter((e) => e.kind === 'login');
    return `
      <div class="kpi-grid">
        ${kpi('clock', 'Peak hour', `${hh(peak)}`, `${hourly[peak]} questions in that hour · ${rangeWord(range)}`)}
        ${kpi('calendar', 'Busiest day', topDay.value ? topDay.label : '—', `${topDay.value} questions`)}
        ${kpi('timer', 'Average session', `${avgSess} min`, `${sessions.length} sessions`)}
        ${kpi('fire', 'Active days per week', avgDays, 'Average per active student')}
        ${kpi('user', 'Logins', logins.length, `${distinct(logins)} students`)}
      </div>
      ${panel('When students study', `Questions answered by weekday and hour · ${rangeWord(range)}`, Charts.heat(m, WD, Array.from({ length: 24 }, (_, h) => hh(h)), { label: 'Activity by weekday and hour', fmt: (v) => `${v} questions` }))}
      <div class="admin-grid g-2">
        ${panel('Peak hours', `Busiest at <b>${hh(peak)}–${hh((peak + 1) % 24)}</b>`, Charts.slot((w) => Charts.bars(hourly.map((v, h) => ({ label: `${hh(h)}–${hh((h + 1) % 24)}`, short: String(h), value: v, hi: h === peak, tip: `${hh(h)}–${hh((h + 1) % 24)}: ${v} questions` })), { w,  label: 'Questions by hour', every: 3 })))}
        ${panel('By weekday', 'Questions answered', Charts.slot((w) => Charts.bars(byDay.map((d) => ({ ...d, hi: d === topDay })), { w,  label: 'Questions by weekday', barMax: 46 })))}
      </div>
      <div class="admin-grid g-2">
        ${panel('Active students', `Per ${w.days > 92 ? 'week' : 'day'} · ${rangeWord(range)}`, Charts.slot((w) => Charts.line([{ name: 'Active students', cls: 'c1', values: wau.map((d) => d.v) }], wau.map((d) => d.label), { w,  label: 'Active students', short: shortDay })))}
        ${panel('Sign-ups and weekly active students', `Last ${nW} weeks`, Charts.slot((w) => Charts.line([{ name: 'Weekly active', cls: 'c1', values: weeks.map((x) => x.active) }, { name: 'New sign-ups', cls: 'c2', values: weeks.map((x) => x.signups) }], weeks.map((x) => x.label), { w,  label: 'Sign-ups and weekly active students', short: shortDay, area: false })) + Charts.legend([['Weekly active', 'c1'], ['New sign-ups', 'c2']]))}
      </div>
      ${panel('Session length', `How long students stay · average ${avgSess} min`, Charts.slot((w) => Charts.bars(sessHist, { w,  label: 'Session length', barMax: 60, h: 200 })))}`;
  }

  // ======================= Admin: Tests & content =======================
  function adminContent(range) {
    const { users, ev } = gather(), w = windowOf(range, ev), cur = inWin(ev, w).filter((e) => e.kind !== 'login');
    const attempts = cur.filter((e) => e.a).map((e) => e.a), tests = attempts.filter((a) => a.type === 'test');
    const usage = ['full', 'rw', 'math', 'drill', 'hard'].map((k) => { const xs = cur.filter((e) => e.kind === k); return { k, n: k === 'hard' ? new Set(xs.map((e) => e.k + e.fid)).size : xs.length, users: distinct(xs) }; });
    const fulls = tests.filter((a) => a.section === 'full').map((a) => a.score);
    const secScores = (sec) => tests.flatMap((a) => (a.section === 'full' ? (a.parts || []).filter((p) => p.section === sec).map((p) => ({ s: p.score, route: p.route, t: a.date })) : (a.section || 'math') === sec ? [{ s: a.score, route: a.route, t: a.date }] : []));
    const rw = secScores('rw'), math = secScores('math');
    const hist = (xs, lo, hi, step) => { const out = []; for (let v = lo; v < hi; v += step) out.push({ label: `${v}–${v + step - 10}`, short: String(v), value: xs.filter((x) => x >= v && (x < v + step || (v + step >= hi && x <= hi))).length }); return out; };
    const avg = (xs) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length / 10) * 10 : null);
    // Average section score per week
    const nW = Math.min(12, Math.max(4, Math.ceil(w.days / 7))), wk = [];
    for (let i = nW - 1; i >= 0; i--) { const to = dayStart(Date.now()) + DAY - i * 7 * DAY, from = to - 7 * DAY; wk.push({ label: `Week of ${U.fmtDate(from).replace(/, \d{4}$/, '')}`, rw: avg(secScores('rw').filter((x) => x.t >= from && x.t < to).map((x) => x.s)), math: avg(secScores('math').filter((x) => x.t >= from && x.t < to).map((x) => x.s)) }); }
    const allWk = []; for (let i = nW - 1; i >= 0; i--) { const to = dayStart(Date.now()) + DAY - i * 7 * DAY, from = to - 7 * DAY; const r = ev.filter((e) => e.a && e.a.type === 'test' && e.t >= from && e.t < to).map((e) => e.a); allWk.push(r); }
    const wk2 = allWk.map((r, i) => { const pick = (sec) => avg(r.flatMap((a) => (a.section === 'full' ? (a.parts || []).filter((p) => p.section === sec).map((p) => p.score) : (a.section || 'math') === sec ? [a.score] : []))); return { label: wk[i].label, rw: pick('rw'), math: pick('math') }; });
    const routes = [...rw, ...math];
    // Item-level stats from every answered question in range (tests, drills, Hard Files)
    const items = [];
    for (const a of attempts) for (const it of a.items || []) if (it.q && it.response !== null && it.response !== '') items.push({ q: it.q, c: it.correct, spent: it.spent, sec: it.section });
    for (const { u } of users) for (const f of Object.values(u.hardFiles || {})) for (const x of Object.values(f.answers || {})) if (x.at >= w.from && x.q) items.push({ q: x.q, c: x.correct });
    const bySkill = {}; for (const it of items) { const k = it.q.skill; if (!QB.skillById[k]) continue; const b = (bySkill[k] = bySkill[k] || { n: 0, c: 0 }); b.n++; if (it.c) b.c++; }
    const skills = Object.entries(bySkill).map(([k, b]) => ({ k, ...b, acc: b.c / b.n }));
    const hardest = skills.filter((x) => x.n >= 15).sort((a, b) => a.acc - b.acc).slice(0, 8);
    const practiced = skills.slice().sort((a, b) => b.n - a.n).slice(0, 8);
    const byDom = QB.DOMAINS.map((d) => { const xs = items.filter((it) => it.q.domain === d.id); return { d, n: xs.length, acc: xs.length ? xs.filter((x) => x.c).length / xs.length : 0 }; });
    const byDiff = ['easy', 'medium', 'hard'].map((df) => { const xs = items.filter((it) => it.q.difficulty === df); return { df, n: xs.length, acc: xs.length ? (100 * xs.filter((x) => x.c).length) / xs.length : 0 }; });
    const timing = ['rw', 'math'].map((sec) => { const xs = items.filter((it) => it.sec === sec && it.spent); return { sec, avg: xs.length ? Math.round(xs.reduce((a, b) => a + b.spent, 0) / xs.length) : 0, target: sec === 'rw' ? 71 : 95 }; });
    const files = Engine.hardFiles(), fileUse = files.map((f) => { let started = 0, solved = 0; for (const { u } of users) { const x = (u.hardFiles || {})[f.id]; if (x && Object.keys(x.answers || {}).length) { started++; if (x.solvedAt) solved++; } } return { f, started, solved }; }).filter((x) => x.started).sort((a, b) => b.started - a.started).slice(0, 8);
    const secName2 = (sk) => secName(secOfSkill(sk));
    return `
      <div class="kpi-grid">
        ${kpi('test', 'Tests completed', tests.length, `${fulls.length} full · ${tests.filter((a) => a.section === 'rw').length} R&amp;W · ${tests.filter((a) => a.section === 'math').length} Math`)}
        ${kpi('trophy', 'Average full SAT', avg(fulls) ?? '—', fulls.length ? `Best ${Math.max(...fulls)}` : 'No full SATs yet')}
        ${kpi('book', 'Average R&W', avg(rw.map((x) => x.s)) ?? '—', `${rw.length} section scores`)}
        ${kpi('calc', 'Average Math', avg(math.map((x) => x.s)) ?? '—', `${math.length} section scores`)}
        ${kpi('target', 'Questions answered', Charts.fmtN(items.length), `${items.length ? Math.round((100 * items.filter((x) => x.c).length) / items.length) : 0}% correct`)}
      </div>
      <div class="admin-grid g-1-1">
        ${panel('Most used', `Sessions by type · ${rangeWord(range)}`, Charts.hbars(usage.map((x) => ({ label: KIND_LABEL[x.k], value: x.n, text: `${x.n}`, tip: `${KIND_LABEL[x.k]}: ${x.n} sessions by ${x.users} students` }))) + `<p class="small muted" style="margin:12px 0 0">Hard Files count each file a student started.</p>`)}
        ${panel('Module 2 route', 'Share of section tests that reached the harder Module 2', routes.length ? Charts.stack([{ label: 'Harder Module 2', value: routes.filter((x) => x.route === 'hard').length, cls: 'c1' }, { label: 'Easier Module 2', value: routes.filter((x) => x.route !== 'hard').length, cls: 'c2' }]) : '<p class="muted small">No tests yet.</p>')}
      </div>
      <div class="admin-grid g-1-1">
        ${panel('Full SAT scores', `Distribution of ${fulls.length} full tests`, fulls.length ? Charts.slot((w) => Charts.bars(hist(fulls, 400, 1600, 100), { w,  label: 'Full SAT score distribution', barMax: 40 })) : '<p class="muted small">No full SATs in this period.</p>')}
        ${panel('Average section score by week', `Last ${nW} weeks`, Charts.slot((w) => Charts.line([{ name: 'Reading & Writing', cls: 'c2', values: wk2.map((x) => x.rw) }, { name: 'Math', cls: 'c1', values: wk2.map((x) => x.math) }], wk2.map((x) => x.label), { w,  min: 200, max: 800, ticks: 3, area: false, dots: true, connect: true, label: 'Average section score by week', short: shortDay })) + Charts.legend([['Reading & Writing', 'c2'], ['Math', 'c1']]))}
      </div>
      <div class="admin-grid g-1-1">
        ${panel('Reading &amp; Writing scores', `${rw.length} section scores`, rw.length ? Charts.slot((w) => Charts.bars(hist(rw.map((x) => x.s), 200, 800, 50), { w,  label: 'R&W score distribution', cls: 'c2', barMax: 30 })) : '<p class="muted small">No scores yet.</p>')}
        ${panel('Math scores', `${math.length} section scores`, math.length ? Charts.slot((w) => Charts.bars(hist(math.map((x) => x.s), 200, 800, 50), { w,  label: 'Math score distribution', barMax: 30 })) : '<p class="muted small">No scores yet.</p>')}
      </div>
      <div class="admin-grid g-1-1">
        ${panel('Accuracy by domain', 'All questions answered in this period', Charts.hbars(byDom.map((x) => ({ label: x.d.name, value: Math.round(x.acc * 100), text: x.n ? `${Math.round(x.acc * 100)}%` : '—', cls: x.d.section === 'rw' ? 'c2' : 'c1', tip: `${x.d.name} (${secName(x.d.section)}): ${Math.round(x.acc * 100)}% of ${x.n} answers` })), { max: 100 }) + Charts.legend([['Reading & Writing', 'c2'], ['Math', 'c1']]))}
        ${panel('Accuracy by difficulty', 'Should fall as questions get harder', Charts.slot((w) => Charts.bars(byDiff.map((x) => ({ label: x.df[0].toUpperCase() + x.df.slice(1), value: Math.round(x.acc), tip: `${x.df}: ${Math.round(x.acc)}% of ${x.n} answers` })), { w,  max: 100, fmt: (v) => `${Math.round(v)}%`, barMax: 70, h: 200, label: 'Accuracy by difficulty' })) + `<div class="timing">${timing.map((t) => `<div><span>${secName(t.sec)} · time per question</span><b class="tnum">${t.avg ? U.fmtTime(t.avg) : '—'}</b><small>Test-day pace ${U.fmtTime(t.target)}</small></div>`).join('')}</div>`)}
      </div>
      <div class="admin-grid g-1-1">
        ${panel('Hardest skills', 'Lowest accuracy (at least 15 answers)', hardest.length ? Charts.hbars(hardest.map((x) => ({ label: skillName(x.k), html: `${esc(skillName(x.k))} <small class="muted">${secName2(x.k)}</small>`, value: Math.round(x.acc * 100), text: `${Math.round(x.acc * 100)}%`, cls: secOfSkill(x.k) === 'rw' ? 'c2' : 'c1', tip: `${skillName(x.k)}: ${Math.round(x.acc * 100)}% of ${x.n} answers` })), { max: 100 }) : '<p class="muted small">Not enough answers yet.</p>')}
        ${panel('Most practiced skills', 'Questions answered', Charts.hbars(practiced.map((x) => ({ label: skillName(x.k), html: `${esc(skillName(x.k))} <small class="muted">${secName2(x.k)}</small>`, value: x.n, cls: secOfSkill(x.k) === 'rw' ? 'c2' : 'c1', tip: `${skillName(x.k)}: ${x.n} answers, ${Math.round(x.acc * 100)}% correct` }))))}
      </div>
      ${panel('Most used Hard Files', 'Students who started each file, and how many finished it', fileUse.length ? `<table class="table"><thead><tr><th>Hard File</th><th>Section</th><th class="num">Started</th><th class="num">Solved</th><th style="width:28%">Solve rate</th></tr></thead><tbody>${fileUse.map((x) => `<tr><td><b>${esc(x.f.title)}</b></td><td class="muted">${secName(QB.sectionOf(x.f.domain))}</td><td class="num">${x.started}</td><td class="num">${x.solved}</td><td><div class="row" style="gap:10px;flex-wrap:nowrap"><span class="meter" style="flex:1"><span style="width:${Math.round((100 * x.solved) / x.started)}%"></span></span><span class="tnum small">${Math.round((100 * x.solved) / x.started)}%</span></div></td></tr>`).join('')}</tbody></table>` : '<p class="muted small">No Hard Files started yet.</p>')}`;
  }

  // ======================= Admin: Students =======================
  const STUDENT_SORTS = { active: 'Last active', name: 'Name', total: 'Best total', questions: 'Questions', accuracy: 'Accuracy', joined: 'Joined' };
  function adminStudents(params) {
    const { users } = gather();
    if (!users.length) return `<div class="card empty">${ICON.users}<h3>No student accounts yet</h3><p>Students create one on the sign-up page.</p><button class="btn btn-accent" data-act="sample-load">Load sample data</button></div>`;
    const sort = params.get('sort') || 'active';
    const sorters = { active: (a, b) => b.s.lastActive - a.s.lastActive, name: (a, b) => a.u.name.localeCompare(b.u.name), total: (a, b) => (b.s.bestTotal ?? -1) - (a.s.bestTotal ?? -1), questions: (a, b) => b.s.answered - a.s.answered, accuracy: (a, b) => b.s.accuracy - a.s.accuracy, joined: (a, b) => b.u.created - a.u.created };
    users.sort(sorters[sort] || sorters.active);
    const counts = { Active: 0, Idle: 0, Inactive: 0 }; users.forEach((x) => counts[statusOf(x.s.lastActive)[0]]++);
    return `
      <div class="kpi-grid kpi-4">
        ${kpi('users', 'Students', users.length, `${users.filter((x) => x.u.sample).length} sample`)}
        ${kpi('fire', 'Active', counts.Active, 'Studied in the last 2 days')}
        ${kpi('clock', 'Idle', counts.Idle, '3–7 days since last visit')}
        ${kpi('alert', 'Inactive', counts.Inactive, 'Over a week away')}
      </div>
      <div class="card">
        <div class="toolbar">
          <input class="input" id="stuSearch" type="search" placeholder="Search by name or username" aria-label="Search students">
          <select class="input" id="stuStatus" aria-label="Filter by status"><option value="">All statuses</option><option>Active</option><option>Idle</option><option>Inactive</option></select>
          <select class="input" id="stuSort" aria-label="Sort by">${Object.entries(STUDENT_SORTS).map(([k, l]) => `<option value="${k}" ${k === sort ? 'selected' : ''}>Sort: ${l}</option>`).join('')}</select>
          <button class="btn btn-ghost btn-sm" data-act="students-csv">Export CSV</button>
        </div>
        <div class="table-scroll"><table class="table students"><thead><tr><th>Student</th><th>Status</th><th>Joined</th><th>Last active</th><th class="num">Tests</th><th class="num">Questions</th><th class="num">Accuracy</th><th class="num">Best total</th><th class="num">R&amp;W</th><th class="num">Math</th><th class="num">Target</th><th>SAT date</th><th class="num">Streak</th></tr></thead><tbody>
        ${users.map((x) => { const [st, cls] = statusOf(x.s.lastActive); return `<tr class="clickrow" data-href="#/admin?tab=student&k=${encodeURIComponent(x.k)}" data-search="${esc((x.u.name + ' ' + x.k).toLowerCase())}" data-status="${st}">
          <td><a class="who-cell" href="#/admin?tab=student&k=${encodeURIComponent(x.k)}"><span class="avatar sm">${esc(x.u.name[0])}</span><span><b>${esc(x.u.name)}</b><small>@${esc(x.k)}${x.u.sample ? ' · sample' : ''}</small></span></a></td>
          <td><span class="badge ${cls}">${st}</span></td><td class="small muted nowrap">${U.fmtDate(x.u.created)}</td><td class="small nowrap">${relTime(x.s.lastActive)}</td>
          <td class="num">${x.s.tests.length}</td><td class="num">${x.s.answered}</td><td class="num">${x.s.answered ? x.s.accuracy + '%' : '—'}</td>
          <td class="num"><b>${x.s.bestTotal ?? '—'}</b></td><td class="num">${x.s.bestRW ?? '—'}</td><td class="num">${x.s.bestMath ?? '—'}</td><td class="num">${x.u.targetScore || '—'}</td>
          <td class="small nowrap">${x.u.testDate ? U.fmtDate(new Date(x.u.testDate + 'T00:00:00').getTime()) : '—'}</td><td class="num">${x.streak}</td></tr>`; }).join('')}
        </tbody></table></div>
        <p class="small muted" id="stuCount" style="margin:12px 0 0">${users.length} students</p>
      </div>`;
  }
  function bindAdminStudents() {
    const q = document.getElementById('stuSearch'); if (!q) return;
    const st = document.getElementById('stuStatus');
    const apply = () => { let n = 0; document.querySelectorAll('tr.clickrow').forEach((tr) => { const show = tr.dataset.search.includes(q.value.trim().toLowerCase()) && (!st.value || tr.dataset.status === st.value); tr.hidden = !show; if (show) n++; }); document.getElementById('stuCount').textContent = `${n} student${n === 1 ? '' : 's'}`; };
    q.addEventListener('input', apply); st.addEventListener('change', apply);
    document.getElementById('stuSort').addEventListener('change', (e) => go(`#/admin?tab=students&sort=${e.target.value}`));
    document.querySelectorAll('tr.clickrow').forEach((tr) => tr.addEventListener('click', (e) => { if (!e.target.closest('a,button')) go(tr.dataset.href); }));
  }
  function studentsCsv() {
    const { users } = gather();
    const head = ['Name', 'Username', 'Status', 'Joined', 'Last active', 'Tests', 'Questions', 'Accuracy %', 'Best total', 'Best R&W', 'Best Math', 'Target', 'SAT date', 'Streak', 'Hard Files solved'];
    const rows = users.map((x) => [x.u.name, x.k, statusOf(x.s.lastActive)[0], new Date(x.u.created).toISOString().slice(0, 10), new Date(x.s.lastActive).toISOString().slice(0, 10), x.s.tests.length, x.s.answered, x.s.accuracy, x.s.bestTotal ?? '', x.s.bestRW ?? '', x.s.bestMath ?? '', x.u.targetScore || '', x.u.testDate || '', x.streak, x.s.solved]);
    // A cell starting with = + - @ would run as a formula in Excel or Google Sheets: a leading ' keeps it as text.
    const cell = (v) => { let t = String(v); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(t)) t = `'${t}`; return `"${t.replace(/"/g, '""')}"`; };
    const csv = [head, ...rows].map((r) => r.map(cell).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `sat-prep-students-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ======================= Admin: one student =======================
  function adminStudent(k) {
    const u = Store.data.users[k];
    if (!u) { $app.innerHTML = adminShell('student', `<div class="card empty"><h3>Student not found</h3><a class="btn btn-ghost" href="#/admin?tab=students">Back to students</a></div>`); return; }
    const s = userSummary(u), st = streakInfo(u), stats = Engine.skillStats(u), [status, scls] = statusOf(s.lastActive);
    const tests = u.attempts.filter((a) => a.type === 'test').slice().reverse();
    const pts = tests.map((a) => ({ label: U.fmtDate(a.date), rw: a.section === 'full' ? a.parts[0].score : a.section === 'rw' ? a.score : null, math: a.section === 'full' ? a.parts[1].score : (a.section || 'math') === 'math' ? a.score : null }));
    // 12-week activity calendar
    const days = activityByDay(u), today = dayStart(Date.now()), cal = [];
    const start = today - ((new Date(today).getDay() + 6) % 7) * DAY - 11 * 7 * DAY;
    const cols = []; for (let c = 0; c < 12; c++) cols.push(U.fmtDate(start + c * 7 * DAY).replace(/, \d{4}$/, ''));
    for (let r = 0; r < 7; r++) { const row = []; for (let c = 0; c < 12; c++) { const t = start + (c * 7 + r) * DAY; row.push(t > today ? 0 : days.get(dayKey(t)) || 0); } cal.push(row); }
    const doms = QB.DOMAINS.map((d) => { const t = QB.SKILLS.filter((x) => x.domain === d.id).reduce((a, x) => ({ c: a.c + stats[x.id].correct, n: a.n + stats[x.id].total }), { c: 0, n: 0 }); return { d, ...t }; });
    const weak = Engine.weakSkills(u, 3).slice(0, 5);
    const time = u.attempts.reduce((a, x) => a + (x.duration || 0), 0);
    const daysLeft = daysUntil(u.testDate);
    $app.innerHTML = adminShell('student', `
      <a class="back-link" href="#/admin?tab=students">${ICON.chevL} All students</a>
      <div class="stu-head card">
        <span class="avatar lg">${esc(u.name[0])}</span>
        <div class="stu-id"><h1>${esc(u.name)} <span class="badge ${scls}">${status}</span>${u.sample ? ' <span class="badge">Sample</span>' : ''}</h1>
          <p>@${esc(k)} · joined ${U.fmtDate(u.created)} · last active ${relTime(s.lastActive)}${u.testDate ? ` · SAT ${U.fmtDate(new Date(u.testDate + 'T00:00:00').getTime())}${daysLeft > 0 ? ` (in ${daysLeft} days)` : ''}` : ''}${u.targetScore ? ` · target ${u.targetScore}` : ''}</p></div>
        <div class="row"><button class="btn btn-ghost btn-sm" data-act="admin-reset-pw" data-k="${esc(k)}">Reset password</button><button class="btn btn-danger btn-sm" data-act="admin-del-user" data-k="${esc(k)}">Delete</button></div>
      </div>
      <div class="kpi-grid">
        ${kpi('trophy', 'Best total', s.bestTotal ?? '—', `R&amp;W ${s.bestRW ?? '—'} · Math ${s.bestMath ?? '—'}`)}
        ${kpi('test', 'Tests', s.tests.length, `${s.tests.filter((a) => a.section === 'full').length} full SATs`)}
        ${kpi('target', 'Questions', s.answered, `${s.answered ? s.accuracy : 0}% correct`)}
        ${kpi('clock', 'Study time', fmtStudied(time), `${(u.logins || []).length} logins`)}
        ${kpi('fire', 'Streak', st.streak, `${st.today} questions today`)}
        ${kpi('bolt', 'Hard Files solved', s.solved, `of ${s.filesTotal}`)}
      </div>
      <div class="admin-grid g-2-1">
        ${panel('Score trend', `${tests.length} tests`, tests.length ? Charts.slot((w) => Charts.line([{ name: 'Reading & Writing', cls: 'c2', values: pts.map((p) => p.rw) }, { name: 'Math', cls: 'c1', values: pts.map((p) => p.math) }], pts.map((p) => p.label), { w,  min: 200, max: 800, ticks: 3, area: false, dots: true, connect: true, label: 'Section scores over time', short: (l) => l.replace(/, \d{4}$/, '') })) + Charts.legend([['Reading & Writing', 'c2'], ['Math', 'c1']]) : '<p class="muted small">No tests yet.</p>')}
        ${panel('Weakest skills', 'At least 3 answers', weak.length ? Charts.hbars(weak.map((w) => ({ label: skillName(w.id), value: Math.round(w.acc * 100), text: `${Math.round(w.acc * 100)}%`, cls: secOfSkill(w.id) === 'rw' ? 'c2' : 'c1', tip: `${skillName(w.id)}: ${w.correct}/${w.total} correct` })), { max: 100 }) : '<p class="muted small">Not enough answers yet.</p>')}
      </div>
      <div class="admin-grid g-1-1">
        ${panel('Activity', 'Questions answered per day · last 12 weeks', Charts.heat(cal, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], cols, { label: 'Daily activity', every: 2, fmt: (v) => `${v} questions` }))}
        ${panel('Accuracy by domain', '', Charts.hbars(doms.map((x) => ({ label: x.d.name, value: x.n ? Math.round((100 * x.c) / x.n) : 0, text: x.n ? `${Math.round((100 * x.c) / x.n)}%` : '—', cls: x.d.section === 'rw' ? 'c2' : 'c1', tip: `${x.d.name}: ${x.c}/${x.n} correct` })), { max: 100 }) + Charts.legend([['Reading & Writing', 'c2'], ['Math', 'c1']]))}
      </div>
      ${panel('Recent attempts', `${u.attempts.length} saved`, u.attempts.length ? `<div class="table-scroll"><table class="table"><thead><tr><th>Date</th><th>Activity</th><th class="num">Result</th><th class="num">Correct</th><th class="num">Time</th></tr></thead><tbody>${u.attempts.slice(0, 15).map((a) => `<tr><td class="small nowrap">${U.fmtDate(a.date)} <span class="muted">${new Date(a.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span></td><td>${esc(a.title)}${a.section === 'full' ? ` <span class="badge">R&amp;W ${a.parts[0].score} · Math ${a.parts[1].score}</span>` : ''}</td><td class="num"><b>${a.type === 'test' ? a.score : `${pct(a.correct, a.total)}%`}</b></td><td class="num">${a.correct}/${a.total}</td><td class="num small">${U.fmtTime(a.duration || 0)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted small">No attempts yet.</p>')}`);
    Charts.mount();
  }
  function adminList() {
    const list = Store.data.custom;
    if (!list.length) return `<div class="card empty">No custom questions yet. <a href="#/admin?tab=add">Add your first question</a>.</div>`;
    return `<div class="card"><table class="table"><thead><tr><th>Question</th><th>Skill</th><th>Level</th><th>Type</th><th></th></tr></thead><tbody>
      ${list.map((c) => `<tr><td>${esc(c.stem.slice(0, 90))}${c.stem.length > 90 ? '…' : ''}</td><td class="small">${esc(skillName(c.skill))}</td><td>${diffBadge(c.difficulty)}</td><td class="small">${c.type === 'mcq' ? 'Multiple choice' : 'Grid-in'}</td>
        <td class="num" style="white-space:nowrap"><a class="btn btn-ghost btn-sm" href="#/admin?tab=add&edit=${c.id}">Edit</a> <button class="btn btn-danger btn-sm" data-act="admin-del" data-id="${c.id}">Delete</button></td></tr>`).join('')}
    </tbody></table></div>`;
  }
  function adminForm(editId) {
    const c = Store.data.custom.find((x) => x.id === editId) || { skill: 'lin1', difficulty: 'medium', type: 'mcq', stem: '', choices: ['', '', '', ''], answer: 0, gridAnswer: '', explanation: '' };
    const skillOpts = QB.DOMAINS.map((d) => `<optgroup label="${d.name}">${QB.SKILLS.filter((s) => s.domain === d.id).map((s) => `<option value="${s.id}" ${c.skill === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</optgroup>`).join('');
    return `<div class="grid g2" style="align-items:start"><form class="card stack" id="qForm">
      <div class="grid g3"><div class="field"><label>Skill</label><select class="input" name="skill">${skillOpts}</select></div>
        <div class="field"><label>Difficulty</label><select class="input" name="difficulty">${QB.DIFFS.map((d) => `<option ${c.difficulty === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
        <div class="field"><label>Type</label><select class="input" name="type"><option value="mcq" ${c.type === 'mcq' ? 'selected' : ''}>Multiple choice</option><option value="grid" ${c.type === 'grid' ? 'selected' : ''}>Grid-in</option></select></div></div>
      <div class="field"><label>Question text</label><textarea class="input" name="stem" required placeholder="If 3x^2 − 12 = 0, what is the positive value of x?">${esc(c.stem)}</textarea>
        <span class="small muted">Write x^2 for exponents, sqrt(5) for roots and pi for π.</span></div>
      <div id="mcqFields" class="stack" ${c.type === 'grid' ? 'hidden' : ''}>
        ${LETTERS.map((L, i) => `<div class="row"><label class="row" style="gap:6px;min-width:62px"><input type="radio" name="answer" value="${i}" ${c.answer === i ? 'checked' : ''}> <b>${L}</b></label><input class="input" style="flex:1" name="choice${i}" value="${esc(c.choices[i] || '')}" placeholder="Choice ${L}"></div>`).join('')}
        <span class="small muted">Select the radio button next to the correct choice.</span></div>
      <div id="gridFields" class="field" ${c.type === 'mcq' ? 'hidden' : ''}><label>Correct answer</label><input class="input" name="gridAnswer" value="${esc(c.gridAnswer)}" placeholder="e.g. 2, -3, 3/4 or .75"></div>
      <div class="field"><label>Explanation</label><textarea class="input" name="explanation" placeholder="Show the solution steps.">${esc(c.explanation)}</textarea></div>
      <div class="row"><button class="btn btn-primary" type="submit">${editId ? 'Save changes' : 'Add question'}</button><a class="btn btn-ghost" href="#/admin">Cancel</a></div>
    </form>
    <div class="card"><h3>Student preview</h3><div id="qPreview"></div></div></div>`;
  }
  function readAdminForm() {
    const f = document.getElementById('qForm'), fd = new FormData(f);
    return {
      skill: fd.get('skill'), difficulty: fd.get('difficulty'), type: fd.get('type'), stem: fd.get('stem').trim(),
      choices: LETTERS.map((_, i) => (fd.get('choice' + i) || '').trim()), answer: +(fd.get('answer') ?? 0),
      gridAnswer: (fd.get('gridAnswer') || '').trim(), explanation: fd.get('explanation').trim(),
    };
  }
  function bindAdminForm(editId) {
    const f = document.getElementById('qForm');
    const update = () => {
      const c = readAdminForm();
      document.getElementById('mcqFields').hidden = c.type !== 'mcq';
      document.getElementById('gridFields').hidden = c.type !== 'grid';
      try {
        const q = QB.fromCustom({ ...c, id: 'preview' });
        document.getElementById('qPreview').innerHTML = c.stem ? questionHtml(q, c.type === 'mcq' ? c.answer : c.gridAnswer, { locked: true, reveal: true }) + `<div class="feedback ok"><h4>Explanation</h4><div class="exp">${q.explanation}</div></div>` : '<div class="empty">Start typing to see a preview.</div>';
      } catch (e) { /* preview only */ }
    };
    f.addEventListener('input', update); update();
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const c = readAdminForm();
      if (!c.stem) return toast('Question text is required');
      if (c.type === 'mcq' && c.choices.some((x) => !x)) return toast('Fill in all four choices');
      if (c.type === 'grid' && Number.isNaN(U.parseGrid(c.gridAnswer))) return toast('Grid-in answer must be a number or fraction');
      if (editId) Object.assign(Store.data.custom.find((x) => x.id === editId), c);
      else Store.data.custom.push({ id: 'c' + U.uid(), created: Date.now(), ...c });
      Store.save(); toast(editId ? 'Question updated' : 'Question added'); go('#/admin?tab=questions');
    });
  }
  function adminPreview() {
    const p = route().params, sk = p.get('s') || 'lin1', d = p.get('lvl') || 'medium';
    const q = QB.generate(sk, d, { gridRate: 0 });
    return `<div class="card stack"><p class="muted" style="margin:0">Built-in questions are generated from templates, so every test is different. Preview any skill and level here.</p>
      <div class="row">${QB.DIFFS.map((x) => `<a class="tab ${x === d ? 'active' : ''}" style="text-decoration:none" href="#/admin?tab=preview&s=${sk}&lvl=${x}">${x}</a>`).join('')}
        <select class="input" style="width:auto" onchange="location.hash='#/admin?tab=preview&lvl=${d}&s='+this.value">${QB.SKILLS.map((s) => `<option value="${s.id}" ${s.id === sk ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
        <button class="btn btn-ghost btn-sm" data-act="rerender">Generate another</button></div>
      <div>${questionHtml(q, q.answer, { reveal: true, locked: true })}<div class="feedback ok"><h4>Explanation</h4><div class="exp">${q.explanation}</div></div></div></div>`;
  }
  function adminSettings() {
    const must = Store.adminMustChange;
    return `${must ? `<div class="notice">You're using the default admin password. Choose your own before using the Admin Panel.</div>` : ''}
    <div class="grid g2" style="align-items:start">
      <form class="card stack" id="adminAcct" novalidate><h2>Admin sign-in</h2>
        <div class="field"><label for="acUser">Admin username</label><input class="input" id="acUser" value="${esc(Store.adminName)}" autocomplete="username" autocapitalize="none"></div>
        <div class="field"><label for="acNew">New password${must ? '' : ' <span class="muted small">(leave empty to keep the current one)</span>'}</label><input class="input" type="password" id="acNew" autocomplete="new-password" placeholder="At least ${Store.MIN_PASSWORD} characters"></div>
        <div class="field"><label for="acNew2">Repeat new password</label><input class="input" type="password" id="acNew2" autocomplete="new-password"></div>
        <div class="field"><label for="acCur">Current password</label><input class="input" type="password" id="acCur" autocomplete="current-password"></div>
        <div class="form-error" id="acErr" role="alert" hidden></div>
        <div><button class="btn btn-primary">Save admin account</button></div>
        <p class="small muted" style="margin:0">Admin details are stored apart from student accounts, and the password is saved only as a salted hash.</p></form>
      ${must ? '' : `<div class="stack"><div class="card stack"><h2>Sample data</h2>
        <p class="muted" style="margin:0">${window.Sample && Sample.has() ? `<b>${Object.values(Store.data.users).filter((u) => u.sample).length} sample students are loaded.</b> Remove them before real students start using the site.` : 'Fill the site with 24 realistic sample students and weeks of activity, to preview every chart and page.'}
        You can also log in as the demo student: username <b>${window.Sample ? Sample.DEMO.username : 'demo'}</b>, password <b>${window.Sample ? Sample.DEMO.password : 'demo1234'}</b>.</p>
        <div class="row">${window.Sample && Sample.has() ? '<button class="btn btn-danger" data-act="sample-remove">Remove sample data</button>' : '<button class="btn btn-accent" data-act="sample-load">Load sample data</button>'}</div></div>
      <div class="card stack"><h2>All platform data</h2><p class="muted" style="margin:0">Every student account, result and custom question ${Store.server ? 'on the server' : 'on this device'}. Use it to move everything to another computer. Restoring replaces the student accounts and questions here; your admin sign-in stays the same unless the backup has its own.</p>
        <div class="row"><button class="btn btn-ghost" data-act="export">Download full backup</button><label class="btn btn-ghost">Restore full backup<input type="file" accept=".json" id="importFile" hidden></label></div>
        <div><button class="btn btn-danger" data-act="reset-all">Erase all students and questions</button></div></div></div>`}</div>`;
  }
  function bindAdminSettings() {
    bindImport((t) => Store.importJson(t));
    document.getElementById('adminAcct').addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = (id) => document.getElementById(id).value;
      if (v('acNew') !== v('acNew2')) return formError('acErr', 'The two new passwords don’t match.');
      const wasMust = Store.adminMustChange;
      const err = await Store.adminUpdate({ current: v('acCur'), username: v('acUser'), password: v('acNew') });
      if (err) return formError('acErr', err);
      toast('Admin account saved');
      go(wasMust ? '#/admin?tab=questions' : '#/admin?tab=settings');
    });
  }

  function download(text, filename) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ======================= Global click actions =======================
  const ACT = {
    logout: async () => { if (ip() && !confirm('Sign out? Your test in progress is saved and will be waiting when you sign back in.')) return; if (ip()) pauseExam(); await Store.logout(); go('#/signin'); },
    'admin-logout': async () => { await Store.adminSignOut(); go('#/admin'); },
    'close-modal': closeModal,
    'close-modal-back': (el, e) => { if (e.target === el) closeModal(); },
    reference: referenceSheet,
    'start-real': (el) => { const box = el.closest('.start-opt'), chk = box && box.querySelector('.timed-chk'); startRealTest(el.dataset.key, chk ? chk.checked : true); },
    'start-test': () => startTest(document.getElementById('timedChk').checked, (document.querySelector('.kind input:checked') || {}).value || 'full'),
    'set-plan': planModal,
    'save-plan': () => { const u = Store.user(); u.testDate = document.getElementById('planDate').value || null; u.targetScore = +document.getElementById('planGoal').value || null; Store.save(); closeModal(); render(); },
    'discard-test': () => { if (confirm('Discard the test in progress? Your answers will be lost.')) { Store.user().inProgress = null; Store.save(); render(); } },
    'exit-test': () => { pauseExam(); go('#/tests'); toast('Test saved. Your timer is paused.'); },
    calc: () => { ui.calcOpen = !ui.calcOpen; route().parts[0] === 'test' ? renderExam() : renderPractice(); },
    'timer-toggle': () => { ui.timerHidden = !ui.timerHidden; startTicker(); },
    'nav-toggle': () => { ui.navOpen = !ui.navOpen; renderExam(); },
    mark: () => { const m = curMod(), i = ip().current; m.marked[i] = !m.marked[i]; Store.save(); renderExam(); },
    'elim-mode': () => { ui.elimMode = !ui.elimMode; route().parts[0] === 'test' ? renderExam() : renderPractice(); },
    choose: (el) => {
      const i = +el.dataset.i;
      if (route().parts[0] === 'test') {
        const m = curMod(), c = ip().current; m.responses[c] = i;
        if (m.elim[c]) m.elim[c] = m.elim[c].filter((x) => x !== i);
        Store.save(); renderExam();
      } else if (practice && !practice.checked[practice.current]) {
        practice.responses[practice.current] = i;
        if (practice.elim && practice.elim[practice.current]) practice.elim[practice.current] = practice.elim[practice.current].filter((x) => x !== i);
        renderPractice();
      }
    },
    elim: (el) => {
      const i = +el.dataset.i;
      const toggle = (store, k, resp) => { const a = store[k] || []; store[k] = a.includes(i) ? a.filter((x) => x !== i) : [...a, i]; return resp === i; };
      if (route().parts[0] === 'test') {
        const m = curMod(), c = ip().current; if (toggle(m.elim, c, m.responses[c])) m.responses[c] = null; Store.save(); renderExam();
      } else { practice.elim = practice.elim || {}; if (toggle(practice.elim, practice.current, practice.responses[practice.current])) practice.responses[practice.current] = null; renderPractice(); }
    },
    goto: (el) => examGoto(+el.dataset.i),
    'goto-review': () => { trackTime(); ip().phase = 'review'; ui.navOpen = false; Store.save(); renderExam(); },
    'exam-prev': () => examGoto(Math.max(0, ip().current - 1)),
    'exam-next': () => { const s = ip(); if (s.current < curMod().questions.length - 1) examGoto(s.current + 1); else ACT['goto-review'](); },
    'exam-back': () => examGoto(curMod().questions.length - 1),
    'submit-module': () => {
      const m = curMod(), un = m.responses.filter((r) => r === null || r === '').length;
      if (un && !confirm(`${un} question(s) unanswered. Submit Module ${ip().module} anyway?`)) return;
      submitModule(false);
    },
    'start-m2': () => { const s = ip(), m = curMod(); s.phase = 'question'; m.startedAt = Date.now(); if (s.timed) m.endsAt = Date.now() + m.remaining; s.lastTick = Date.now(); Store.save(); renderExam(); },
    'p-goto': (el) => { practice.current = +el.dataset.i; renderPractice(); },
    'p-prev': () => { practice.current = Math.max(0, practice.current - 1); renderPractice(); },
    'p-next': () => { const p = practice; const nxt = p.checked.findIndex((c, i) => !c && i > p.current); p.current = nxt >= 0 ? nxt : Math.min(p.questions.length - 1, p.current + 1); renderPractice(); },
    'land-go': (el) => { const t = document.getElementById(el.dataset.to); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); },
    'demo-choose': (el) => { demoPick = +el.dataset.i; clearInterval(ticker); ticker = null; renderLanding(); },
    'side-min': () => { const v = sideState(); v.min = !v.min; saveSide(v); document.querySelector('.app').classList.toggle('min', v.min); },
    'side-group': (el) => { const v = sideState(), k = 'g:' + el.dataset.g; v[k] = !v[k]; saveSide(v); el.parentElement.classList.toggle('closed', v[k]); },
    theme: (el) => { localStorage.setItem('satprep.theme', el.dataset.t); applyTheme(); document.querySelectorAll('.theme-sw button').forEach((b) => { const on = b.dataset.t === el.dataset.t; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); },
    'side-open': () => document.querySelector('.app').classList.add('open'),
    'side-close': () => document.querySelector('.app').classList.remove('open'),
    warmup: () => {
      const skills = [...U.shuffle(QB.SKILLS.filter((x) => secOfSkill(x.id) === 'rw').map((x) => x.id)).slice(0, 2), ...U.shuffle(QB.SKILLS.filter((x) => secOfSkill(x.id) === 'math').map((x) => x.id)).slice(0, 3)];
      startPractice({ kind: 'drill', title: 'Warm-up', questions: buildDrill(skills, 'mixed', 5), backHref: '#/' });
    },
    'drill-weak': (el) => startPractice({ kind: 'drill', title: `${skillName(el.dataset.s)} drill`, questions: buildDrill([el.dataset.s], 'mixed', 10), backHref: '#/' }),
    redo: () => {
      const list = mistakes(Store.user()).slice(0, 10);
      if (!list.length) return toast('No mistakes to redo');
      startPractice({ kind: 'redo', title: 'Redo mistakes', questions: list.map((m) => m.q), keys: list.map((m) => m.key), backHref: '#/' });
    },
    'p-check': () => practiceCheck(false),
    'p-reveal': () => practiceCheck(true),
    'p-finish': finishPractice,
    'p-reset': () => { if (!confirm('Reset your answers for this Hard File?')) return; const id = practice.fileId; delete Store.user().hardFiles[id]; Store.save(); openHardFile(id); },
    'start-drill': () => {
      const sk = (document.querySelector('input[name=skill]:checked') || {}).value; if (!sk) return;
      const diff = document.getElementById('dDiff').value, n = +document.getElementById('dCount').value;
      startPractice({ kind: 'drill', title: `${skillName(sk)} · ${diff === 'mixed' ? 'Mixed' : diff[0].toUpperCase() + diff.slice(1)}`, questions: buildDrill([sk], diff, n), backHref: `#/drills?d=${QB.skillById[sk].domain}` });
    },
    'smart-drill': () => {
      const weak = Engine.weakSkills(Store.user()).slice(0, 3).map((w) => w.id);
      startPractice({ kind: 'drill', title: 'Smart drill: weakest topics', questions: U.shuffle(buildDrill(weak, 'mixed', 10)), backHref: '#/drills' });
    },
    'delete-attempt': (el) => { if (confirm('Delete this attempt?')) { Store.deleteAttempt(el.dataset.id); go('#/results'); } },
    export: async () => download(await Store.exportJson(), `sat-prep-full-backup-${new Date().toISOString().slice(0, 10)}.json`),
    'export-mine': () => download(Store.exportMine(), `sat-prep-${Store.data.current}-${new Date().toISOString().slice(0, 10)}.json`),
    'delete-me': async () => { if (confirm(`Delete your account and all your results${Store.server ? '' : ' on this device'}? This cannot be undone.`)) { await Store.deleteUser(Store.data.current); go('#/signin'); } },
    'admin-reset-pw': async (el) => {
      const u = Store.data.users[el.dataset.k]; if (!u) return;
      const pw = prompt(`New password for ${u.name} (@${el.dataset.k}), at least ${Store.MIN_PASSWORD} characters. Tell the student this password.`);
      if (pw === null) return;
      const err = await Store.adminResetStudentPassword(el.dataset.k, pw);
      if (err) alert(err); else { toast('Password reset'); render(); }
    },
    'admin-del-user': async (el) => { const u = Store.data.users[el.dataset.k]; if (u && confirm(`Delete ${u.name}'s account and all their results? This cannot be undone.`)) { await Store.adminDeleteUser(el.dataset.k); toast('Student deleted'); go('#/admin?tab=students'); } },
    'admin-del': (el) => { if (!confirm('Delete this question?')) return; Store.data.custom = Store.data.custom.filter((c) => c.id !== el.dataset.id); Store.save(); render(); },
    'reset-all': async () => { if (confirm(`Erase ALL student accounts, results and custom questions${Store.server ? ' on the server' : ' on this device'}? This cannot be undone.`)) { await Store.resetAll(); toast('All student data erased'); render(); } },
    rerender: () => render(),
    'students-csv': () => studentsCsv(),
    'sample-load': async () => { if (window.Sample) { toast('Loading sample data…'); await Sample.load(); toast('Sample data loaded'); render(); } },
    'sample-remove': async () => { if (confirm('Remove all sample students and their results? Real student accounts are not touched.')) { await Sample.remove(); toast('Sample data removed'); render(); } },
  };
  // Admin Panel buttons do nothing unless the admin is signed in (in server mode the server checks again).
  const ADMIN_ACTS = new Set(['admin-reset-pw', 'admin-del-user', 'admin-del', 'reset-all', 'export', 'students-csv', 'sample-load', 'sample-remove']);
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const fn = ACT[el.dataset.act]; if (!fn) return;
    if (el.tagName === 'BUTTON' || el.tagName === 'A') e.preventDefault();
    if (ADMIN_ACTS.has(el.dataset.act) && !Store.isAdmin()) return;
    const result = fn(el, e);
    if (result && typeof result.catch === 'function') result.catch((err) => alert(err.message));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if ($modal.innerHTML) closeModal(); else if (ui.navOpen) { ui.navOpen = false; renderExam(); } return; }
    if (e.metaKey || e.ctrlKey || e.altKey || $modal.innerHTML) return;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '');
    const page = route().parts[0];
    const press = (sel) => { const b = document.querySelector(sel); if (b && !b.disabled) { b.click(); e.preventDefault(); } };
    const letter = 'abcd'.indexOf(e.key.toLowerCase());
    if (page === 'test' && ip() && ip().phase === 'question') {
      if (typing) return;
      if (e.key === 'ArrowRight') press('[data-act=exam-next]');
      else if (e.key === 'ArrowLeft') press('[data-act=exam-prev]');
      else if (letter >= 0) press(`[data-act=choose][data-i="${letter}"]`);
      else if (e.key.toLowerCase() === 'm') press('[data-act=mark]');
    } else if (practice && (page === 'practice' || page === 'hard')) {
      if (e.key === 'Enter') press('[data-act=p-check], [data-act=p-next], [data-act=p-finish]');
      else if (!typing && letter >= 0) press(`[data-act=choose][data-i="${letter}"]`);
    }
  });

  // Leaving the exam route (e.g. via browser back) pauses the timer.
  let lastPage = route().parts[0], ready = false;
  window.addEventListener('hashchange', () => {
    if (!ready) return;
    const now = route().parts[0];
    if (lastPage === 'test' && now !== 'test') pauseExam();
    if (now === 'test' && lastPage !== 'test') ui.navOpen = false;
    lastPage = now;
    render();
  });
  window.SATApp = { get practice() { return practice; } }; // handy for debugging in the console
  // Leaderboard numbers the C++ server stores with each save (see "Server mode" in store.js).
  Store.summarize = (u) => { const s = userSummary(u); return { ...s, tests: s.tests.length, streak: streakInfo(u).streak }; };
  Store.onSaveError = (msg) => toast(`Not saved: ${msg}`);
  Store.init().then(() => {
    if (!Store.server && window.Sample) Sample.autoLoad();
    ready = true;
    render();
  });
})();
