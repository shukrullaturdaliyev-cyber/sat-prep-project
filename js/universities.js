// Universities abroad and in Uzbekistan, and the matcher that sorts them into reach / target / likely
// from a student's scores. Data lives in universities-data.js (Unis.add([...]) calls).
(function (global) {
  'use strict';
  const list = [];
  const add = (arr) => { for (const u of arr) if (!list.some((x) => x.id === u.id)) list.push(u); };

  const has = (v) => typeof v === 'number' && !Number.isNaN(v);
  const LABEL = { likely: 'Likely', target: 'Target', reach: 'Reach', far: 'Not a match yet', open: 'Check requirements' };

  // p = { sat, act, ielts, toefl, duolingo, ap5, ap4 } (numbers or null)
  // Returns { fit, reasons: [{ ok: true|false|null, text }] }.
  function match(u, p) {
    const reasons = [];
    const say = (ok, text) => reasons.push({ ok, text });

    // ---- English: any one accepted test at or above the minimum is enough ----
    const engReq = [['IELTS', u.ielts, p.ielts], ['TOEFL', u.toefl, p.toefl], ['Duolingo', u.duolingo, p.duolingo]].filter(([, min]) => has(min));
    let english = null; // null: nothing to check
    if (engReq.length) {
      const given = engReq.filter(([, , mine]) => has(mine));
      const passed = given.filter(([, min, mine]) => mine >= min);
      const need = engReq.map(([n, min]) => `${n} ${min}`).join(' / ');
      if (passed.length) { english = true; say(true, `${passed[0][0]} ${passed[0][2]} meets the minimum ${passed[0][1]}`); }
      else if (given.length) { english = false; say(false, `Needs ${need}; you have ${given.map(([n, , m]) => `${n} ${m}`).join(', ')}`); }
      else say(null, `Add an English score: needs ${need}`);
    }

    // ---- Academic: SAT/ACT middle 50% first, then stated minimums ----
    let level = null; // 2 above range, 1 in range, 0 a bit below, -1 well below or under a minimum
    const range = (name, r, mine, near) => {
      if (mine >= r[1]) { say(true, `${name} ${mine} is above their middle 50% (${r[0]}–${r[1]})`); return 2; }
      if (mine >= r[0]) { say(true, `${name} ${mine} is inside their middle 50% (${r[0]}–${r[1]})`); return 1; }
      if (mine >= r[0] - near) { say(false, `${name} ${mine} is a bit below their middle 50% (${r[0]}–${r[1]})`); return 0; }
      say(false, `${name} ${mine} is well below their middle 50% (${r[0]}–${r[1]})`); return -1;
    };
    if (Array.isArray(u.sat) && has(p.sat)) level = range('SAT', u.sat, p.sat, 60);
    else if (Array.isArray(u.act) && has(p.act)) level = range('ACT', u.act, p.act, 2);
    const mins = [];
    // In Uzbekistan a SAT score is an extra way in (exam exemption, extra grant places), not a minimum.
    const uz = u.country === 'Uzbekistan';
    if (uz && has(u.satMin) && has(p.sat)) {
      if (p.sat >= u.satMin) { say(true, `SAT ${p.sat} meets their SAT route (${u.satMin}+)${u.type === 'state' ? ': extra state-grant places for programs whose test includes that subject' : ''}`); level = 1; }
      else say(null, `Their SAT route needs ${u.satMin}+; otherwise apply through their entrance exam`);
    } else if (has(u.satMin) && has(p.sat)) mins.push(p.sat >= u.satMin ? [true, `SAT ${p.sat} meets their minimum ${u.satMin}`] : [false, `Their minimum SAT is ${u.satMin}; you have ${p.sat}`]);
    if (has(u.actMin) && has(p.act)) mins.push(p.act >= u.actMin ? [true, `ACT ${p.act} meets their minimum ${u.actMin}`] : [false, `Their minimum ACT is ${u.actMin}; you have ${p.act}`]);
    if (u.ap && (has(p.ap5) || has(p.ap4))) {
      const k = (p.ap5 || 0) + (u.ap.score <= 4 ? p.ap4 || 0 : 0);
      mins.push(k >= u.ap.count ? [true, `You have ${k} AP score${k === 1 ? '' : 's'} of ${u.ap.score}+ (they ask for ${u.ap.count})`] : [false, `They ask for ${u.ap.count} AP exams at ${u.ap.score}; you have ${k}`]);
    }
    if (uz && u.type === 'state' && has(p.ielts) && p.ielts >= 5.5) say(true, `IELTS ${p.ielts} (B2 or higher) gives the maximum score in the national test's foreign-language block`);
    if (has(u.nationalTestMin) && has(p.national)) {
      if (p.national >= u.nationalTestMin) say(true, `National test ${p.national}/189 is above the published minimum ${u.nationalTestMin} (each program's real cut-off is higher)`);
      else if (level !== 1) mins.push([false, `National test ${p.national}/189 is below the published minimum ${u.nationalTestMin}`]);
    } else if (has(u.nationalTestMin) && level === null) say(null, 'Admission is by the national test (BMBA): add your score');
    if (mins.length) {
      // Abroad, an SAT minimum, an ACT minimum and an AP rule are usually alternative ways in: meeting one is enough.
      const anyMet = mins.some(([ok]) => ok), pass = uz ? mins.every(([ok]) => ok) : anyMet;
      for (const [ok, t] of mins) { if (!uz && anyMet && !ok) say(null, `Alternative route: ${t}`); else say(ok, t); }
      level = pass ? (level === null ? 1 : level) : -1;
    }
    const testsGiven = has(p.sat) || has(p.act);
    if (level === null && u.testPolicy === 'required') {
      if (!testsGiven) say(null, 'SAT or ACT is required: add your score');
    } else if (level === null && u.ap && !(has(p.ap5) || has(p.ap4))) say(null, `They usually ask for ${u.ap.count} AP exams at ${u.ap.score}: add your AP scores`);
    if (u.testPolicy === 'optional' || u.testPolicy === 'flexible') { if (!testsGiven) say(null, 'Test-optional: you can apply without SAT/ACT'); }

    // ---- Decide ----
    let fit;
    if (level === -1) fit = 'far';
    else if (level === null) fit = english === true && !reasons.some((r) => r.ok === false) ? 'target' : 'open';
    else fit = level === 2 ? 'likely' : level === 1 ? 'target' : 'reach';
    if (english === false && fit !== 'far') fit = 'reach';
    // Very selective universities are a reach for everyone; selective ones are at best a target.
    if (has(u.acceptance) && (fit === 'likely' || fit === 'target')) {
      if (u.acceptance < 15) { say(null, `Only ${u.acceptance}% of applicants get in, so it is a reach for everyone`); fit = 'reach'; }
      else if (u.acceptance < 30 && fit === 'likely') fit = 'target';
    }
    if ((u.other || []).length) say(null, u.other.join(' · '));
    return { fit, reasons };
  }

  global.Unis = { add, list: () => list.slice(), get: (id) => list.find((u) => u.id === id), match, LABEL };
})(typeof window !== 'undefined' ? window : globalThis);
