import pw from '/opt/node-tools/node_modules/playwright/index.js';
const [,, src, out, w, h] = process.argv;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + src, { waitUntil: 'networkidle' });
await p.waitForTimeout(600);
await p.pdf({ path: out, width: w, height: h, printBackground: true,
              margin: { top: 0, right: 0, bottom: 0, left: 0 } });
// does any slide overflow its own page?
const over = await p.evaluate(() => [...document.querySelectorAll('.slide')]
  .map((s, i) => ({ i: i + 1, over: +(s.scrollHeight - s.clientHeight).toFixed(0) }))
  .filter(x => x.over > 2));
console.log('slides overflowing:', over.length ? JSON.stringify(over) : 'none', '| errors:', errs.length ? errs.join('|') : 'none');
await b.close();
