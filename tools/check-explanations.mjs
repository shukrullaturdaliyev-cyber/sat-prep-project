// Reports which fixed practice-set questions still have no worked solution.
// Run from the project folder:  node tools/check-explanations.mjs [--missing]
// --missing also lists every question number that is still empty.
// Exit code 1 if anything is missing, or if explanations.js points at a question that does not exist.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const ctx = { console };
ctx.window = ctx;
ctx.globalThis = ctx;
ctx.document = undefined;
ctx.U = { escapeHtml: (s) => String(s), parseGrid: (s) => parseFloat(s) };
for (const f of ['js/real-tests.js', 'js/real-tests-data.js', 'js/tests-data.js', 'js/exams-data.js', 'js/explanations.js']) {
  runInNewContext(readFileSync(f, 'utf8'), ctx, { filename: f });
}
const { PracticeTests, Explanations } = ctx;

const showMissing = process.argv.includes('--missing');
let total = 0, done = 0, stray = 0;
const rows = [];
for (const t of PracticeTests.list()) {
  let n = 0, have = 0;
  const gaps = [];
  for (const m of PracticeTests.moduleNumbers(t)) {
    const qs = t.modules[m].q;
    for (let i = 0; i < qs.length; i++) {
      n++;
      if (Explanations.get(t.key, m, i + 1)) have++;
      else gaps.push(`${m}:${i + 1}`);
    }
  }
  total += n; done += have;
  // an explanation whose question number is past the end of the module is a typo in the key
  const extra = Explanations.count(t.key) - have;
  if (extra > 0) stray += extra;
  rows.push({ key: t.key, collection: t.collection, n, have, gaps, extra });
}

for (const r of rows) {
  const bar = r.have === r.n ? 'ok  ' : '    ';
  console.log(`${bar} ${String(r.have).padStart(3)}/${String(r.n).padStart(3)}  ${r.collection.padEnd(15)} ${r.key}${r.extra > 0 ? `   !! ${r.extra} explanation(s) match no question` : ''}`);
  if (showMissing && r.gaps.length) console.log(`        missing module:question -> ${r.gaps.join(' ')}`);
}
console.log(`\n${done} of ${total} questions have a worked solution.`);
if (stray) console.log(`${stray} explanation(s) point at a question that does not exist — check the keys.`);
process.exit(done === total && !stray ? 0 : 1);
