// Mở game bằng Chrome ẩn, điều khiển người giả, chụp hình, báo lỗi JavaScript.
// Chạy từ thư mục gốc dự án:
//   node --experimental-websocket .claude/skills/new-motion-game/choi-thu.mjs 04-bong-ban 2 20
//   (mã game, số người, số giây xem sau khi vào trận)
// Hình lưu ở xem-thu/choi-thu/. Không đo được độ mượt của iPad.
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
const [game = '04-bong-ban', nguoi = '2', giay = '20'] = process.argv.slice(2), ROOT = process.cwd(), OUT = path.join(ROOT, 'xem-thu/choi-thu'), CHROME = process.env.CHROME || 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe';
fs.mkdirSync(OUT, { recursive: true }); const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'choithu-')), wait = ms => new Promise(r => setTimeout(r, ms)); let loi = 0;
const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.wav': 'audio/wav', '.png': 'image/png' };
const srv = http.createServer((q, s) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url.split('?')[0])] || 'text/plain', 'cache-control': 'no-store' }); s.end(e ? '' : d); })).listen(8123, '127.0.0.1');
const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + prof, '--no-first-run', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
let pg; for (let i = 0; i < 60 && !pg; i++) { await wait(250); try { pg = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page'); } catch {} }
const ws = new WebSocket(pg.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const w = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { w.get(d.id)?.(d); w.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') { loi++; console.log('LỖI', d.params.exceptionDetails.exception?.description); } else if (d.method === 'Runtime.consoleAPICalled' && /error|warning/.test(d.params.type)) console.log(d.params.type, d.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300)); };
const cmd = (method, params = {}) => new Promise(r => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async e => { const r = (await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true, userGesture: true })).result; if (r.exceptionDetails) { loi++; console.log('LỖI', r.exceptionDetails.exception?.description); } return r.result?.value; };
const chup = async n => fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from((await cmd('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
const state = () => ev('window.__game?.debug?.state');
try {
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1.5, mobile: false });
  await cmd('Page.navigate', { url: 'http://127.0.0.1:8123/index.html?gialap' }); await wait(2500); await ev(`document.querySelector('#go').click()`); await wait(1000); await chup('0-menu');
  await ev(`document.querySelector('[data-game="${game}"]').click()`); await wait(3500); await chup('1-chon'); await ev(`document.querySelector('[data-n="${nguoi}"]').click()`); await wait(700); await chup('2-xep-cho');
  // người giả vung tay đều đặn; game khác thì thêm động tác ở đây (fake[i].jumpAt, squat, dx, hand)
  await ev(`(async()=>{const {fake}=await import('/shared/pose.js');setInterval(()=>{const d=__game.debug,b=d.ball;if(!b||b.ph!=='in'||b.danh)return;if(d.T>b.t0+b.T-.16){b.danh=1;if(Math.random()>.12)fake[b.i].swingAt=performance.now();}},10)})()`);
  for (let i = 0; i < 150 && await state() !== 'play'; i++) await wait(400);
  if (await state() !== 'play') { loi++; console.log('LỖI không vào được trận, đang ở:', await state()); }
  for (let i = 1; i <= 3; i++) { await wait(+giay * 1000 / 3); await chup('3-choi-' + i); }
  console.log(await ev(`(()=>{const d=__game.debug;return 'trạng thái '+d.state+', lần vẽ '+d.calls+', tam giác '+d.tris})()`)); await ev(`__game.debug.skip(74.6)`); await wait(9000); await chup('4-ket-qua');
  console.log(await ev(`import('/shared/app.js').then(m=>m.app.lastResult)`)); console.log(loi ? `CÓ ${loi} LỖI` : 'KHÔNG LỖI', '· hình ở xem-thu/choi-thu/');
} finally { ws.close(); ch.kill(); srv.close(); await wait(600); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(loi ? 1 : 0); }
