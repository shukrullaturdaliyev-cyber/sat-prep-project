// Takes 2x screenshots of the site with headless Chrome (DevTools protocol). Needs Node 22+ and Google Chrome.
// 1) Serve the site:   python3 -m http.server 8765      (from the project folder)
// 2) Run:              node tools/shoot.mjs <output-folder>
// Saves landing.png, road.png, home.png, exams-act.png, exams-ap.png, question.png (logged in as the demo student, light theme).
// Bump V to match the ?v= number in index.html.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const OUT = process.argv[2] || 'shots', BASE = process.env.BASE || 'http://localhost:8765/', V = '27';
mkdirSync(OUT, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'shoot-chrome-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(1500);
const tabs = await (await fetch('http://127.0.0.1:9333/json')).json();
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value;
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
const go = async (hash, wait = 1800) => { await send('Page.navigate', { url: BASE + '?v=' + V + hash }); await sleep(wait); };
const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, 'base64')); console.log('saved', name); };
await send('Page.enable');
await go('#/'); await js('localStorage.clear(); location.reload()'); await sleep(4000);
await shot('landing');
await js("document.getElementById('l-road').scrollIntoView(); window.scrollBy(0,-40)"); await sleep(1500); await shot('road');
await go('#/signin'); await js("(async()=>{const f=document.querySelector('form'); f.querySelector('[name=uname],#uname').value='student'; f.querySelector('[name=pw],#pw').value='12345678@@'; f.requestSubmit(); await new Promise(r=>setTimeout(r,1200)); return location.hash})()");
await js("document.documentElement.dataset.theme='light'; localStorage.setItem('satprep.theme','light'); 1");
await go('#/'); await shot('home');
await go('#/exams?f=AP', 1500); await shot('exams-ap');
await go('#/exams?f=ACT', 1500); await shot('exams-act');
await js('document.querySelector(\'[data-act="start-real"][data-key="act-math-sample-exam"][data-timed="1"]\').click(); 1'); await sleep(2000);
await js("document.querySelectorAll('.choice')[2].click(); 1"); await sleep(600); await shot('question');
chrome.kill(); process.exit(0);
