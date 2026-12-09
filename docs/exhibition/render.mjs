import pw from '/opt/node-tools/node_modules/playwright/index.js';
const [,, src, out, fmt, landscape] = process.argv;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + src, { waitUntil: 'networkidle' });
await p.waitForTimeout(600);
await p.pdf({ path: out, format: fmt, landscape: landscape === 'true', printBackground: true,
              margin: { top: 0, right: 0, bottom: 0, left: 0 } });
const overflow = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
                                            sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight }));
console.log('overflow check', JSON.stringify(overflow), 'errors:', errs.length ? errs.join('|') : 'none');
await b.close();
