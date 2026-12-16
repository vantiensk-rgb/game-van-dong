// Tạo icon động 3D cho menu: games/<mã-game>/icon.webp (cảnh dựng trong icon.html cạnh file này).
// Chạy từ thư mục gốc dự án: node --experimental-websocket .claude/skills/new-motion-game/tao-icon.mjs [mã-game]
// Sau đó thêm  anh: './<mã-game>/icon.webp'  vào games/list.js.
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
const ROOT = process.cwd(), CHROME = process.env.CHROME || 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', prof = fs.mkdtempSync(path.join(os.tmpdir(), 'icon-')), wait = ms => new Promise(r => setTimeout(r, ms));
const T = { '.js': 'text/javascript', '.html': 'text/html' };
const srv = http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x');
  if (q.method === 'POST') { const f = u.searchParams.get('f'); if (!/^games\/[a-z0-9-]+\/icon\.webp$/.test(f)) { s.statusCode = 400; return s.end(); } const c = []; q.on('data', d => c.push(d)); q.on('end', () => { fs.writeFileSync(path.join(ROOT, f), Buffer.concat(c)); s.end('ok'); }); return; }
  fs.readFile(path.join(ROOT, decodeURIComponent(u.pathname)), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(u.pathname)] || 'text/plain', 'cache-control': 'no-store' }); s.end(e ? '' : d); });
}).listen(8124, '127.0.0.1');
const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9334', '--user-data-dir=' + prof, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let pg; for (let i = 0; i < 60 && !pg; i++) { await wait(250); try { pg = (await (await fetch('http://127.0.0.1:9334/json')).json()).find(x => x.type === 'page'); } catch {} }
const ws = new WebSocket(pg.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const w = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { w.get(d.id)?.(d); w.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') console.log('LỖI', d.params.exceptionDetails.exception?.description); };
const cmd = (method, params = {}) => new Promise(r => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), ev = async e => { const r = (await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) console.log('LỖI', r.exceptionDetails.exception?.description); return r.result?.value; };
await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Page.navigate', { url: 'http://127.0.0.1:8124/.claude/skills/new-motion-game/icon.html' });
for (let i = 0; i < 80 && !(await ev('window.ready===true')); i++) await wait(250);
for (const t of process.argv[2] ? [process.argv[2]] : await ev('window.CANH') || []) console.log(await ev(`dung(${JSON.stringify(t)})`));
ws.close(); ch.kill(); srv.close(); await wait(500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(0);
