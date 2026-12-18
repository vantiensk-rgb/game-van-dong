// Mở game bằng Chrome ẩn, điều khiển người giả, chụp hình, báo lỗi JavaScript.
// Chạy từ thư mục gốc dự án:
//   node --experimental-websocket .claude/skills/new-motion-game/choi-thu.mjs 04-bong-ban 2 20
//   (mã game, số người, số giây xem sau khi vào trận)
// Game Chạy: thêm map và mức từng bạn, ví dụ  03-chay-vuot-chuong-ngai 2 75 rung-xanh de,kho
// Game Xuyên tường: thêm mức, ví dụ  06-xuyen-tuong 2 40 "" de,kho
// Game Học tiếng Anh: chủ đề/kiểu và mức, ví dụ  08-hoc-tieng-anh 1 30 con-vat/xep tb   (tiến độ nhóm từ: TIEN=8)
// Khung 4:3: đặt biến môi trường KHUNG=4x3
//   Thêm chữ "the" ở cuối để chụp hình thẻ chọn map vào maps/<map>.webp (dùng 1 người).
// Hình lưu ở xem-thu/choi-thu/. Không đo được độ mượt của iPad.
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
const [game = '04-bong-ban', nguoi = '2', giay = '20', map = '', mucs = '', the = ''] = process.argv.slice(2), ROOT = process.cwd(), OUT = path.join(ROOT, 'xem-thu/choi-thu'), CHROME = process.env.CHROME || 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe';
fs.mkdirSync(OUT, { recursive: true }); const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'choithu-')), wait = ms => new Promise(r => setTimeout(r, ms)); let loi = 0;
const T = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.wav': 'audio/wav', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.aac': 'audio/aac' };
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
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', process.env.KHUNG === '4x3' ? { width: 1080, height: 810, deviceScaleFactor: 1.5, mobile: false } : { width: 1280, height: 720, deviceScaleFactor: 1.5, mobile: false });
  await cmd('Page.navigate', { url: 'http://127.0.0.1:8123/index.html?gialap' }); await wait(2500); await ev(`import('/shared/store.js').then(m=>{m.store.set('08-tien',Object.fromEntries(['con-vat','mau-sac'].map(k=>[k,{mo:${+process.env.TIEN || 1},dung:{}}])))})`); if (process.env.KHUNG === '4x3') await ev(`import('/shared/stage.js').then(m=>m.stage.setMode('full'))`); await ev(`document.querySelector('#go').click()`); await wait(1000); await chup('0-menu');
  await ev(`document.querySelector('[data-game="${game}"]').click()`); await wait(3500); await chup('1-chon'); if (game.startsWith('08')) { await ev(`document.querySelector('[data-cd="${map.split('/')[0] || 'con-vat'}"]').click()`); await wait(700); } await ev(`document.querySelector('[data-n="${nguoi}"]').click()`); await wait(700);
  if (await state() === 'map') { await chup('1b-chon-map'); await ev(`document.querySelector('.duong [data-m="${map}"]').click()`); await wait(300); for (const [i, k] of (mucs ? mucs.split(',') : []).entries()) await ev(`document.querySelector('.ages [data-i="${i}"][data-k="${k}"]')?.click()`); }
  // game 08: người giả đưa tay tới đáp án hoặc chữ đúng (khoảng 1/6 số câu chọn sai trước), đúng thì nhảy
  if (game.startsWith('08')) { await chup('1b-kieu'); await ev(`document.querySelector('[data-kieu="${map.split('/')[1] || 'chon'}"]').click()`); await wait(300); for (const [i, k] of (mucs ? mucs.split(',') : []).entries()) await ev(`document.querySelector('.ages [data-i="${i}"][data-k="${k}"]')?.click()`);
    await ev(`(async()=>{const {fake}=await import('/shared/pose.js');setInterval(()=>{const d=__game.debug;if(d.state!=='play')return;d.runs.forEach((R,i)=>{const f=fake[i];if(R.pha!=='hoi'){f.hand=null;if(R.pha==='dung'&&R.botN!==R.so&&d.t-R.t0>.5){R.botN=R.so;if(R.so%4)f.jumpAt=performance.now()}return}if(d.t-R.t0<.7)return;const o=R.o.filter(x=>!x.tat),sai=R.so%6===3&&!R.sai,g=d.kieu==='chon'?o.find(x=>x.dung!==sai):o.find(x=>(x.chu===R.q.en.toUpperCase()[R.vt])!==sai);if(g)f.hand={x:(g.x-.5)*2.7,y:(g.y-.78)/.52}})},60)})()`); }
  // game 06: người giả tạo đúng dáng của tường (khoảng 1/6 số tường làm sai), lúc đếm thì đứng thẳng
  if (game.startsWith('06')) { for (const [i, k] of (mucs ? mucs.split(',') : []).entries()) await ev(`document.querySelector('.ages [data-i="${i}"][data-k="${k}"]')?.click()`);
    await ev(`(async()=>{const {fake}=await import('/shared/pose.js'),{DANG,diemGia}=await import('/games/06-xuyen-tuong/dang.js');for(const i of [0,1])fake[i].ve=(cx,A)=>{const d=__game.debug,b=d.state==='play'&&d.bai[i]?.[d.w],sai=(d.w*7+i*3)%6===4;let p=DANG.thang;if(b&&(d.pha.k==='toi'||d.pha.k==='qua')&&d.T-d.pha.t0>1)p=sai?(b.t==='thang'?DANG.y:DANG.thang):b.p;return diemGia(p,cx,A,.17+i*.04)}})()`); }
  // game 09: người giả dang tay, nghiêng và giơ hạ tay để bay về vòng kế tiếp (khoảng 1/6 số vòng bỏ qua)
  if (game.startsWith('09')) { for (const [i, k] of (mucs ? mucs.split(',') : []).entries()) await ev(`document.querySelector('.muc [data-i="${i}"][data-k="${k}"]')?.click()`);
    await ev(`(async()=>{const {fake}=await import('/shared/pose.js'),{MUC,Y}=await import('/games/09-bay-luon-sieu-nhan/level.js'),c=x=>Math.max(-1,Math.min(1,x));setInterval(()=>{const d=__game.debug;if(d.state!=='play')return;d.runs.forEach((R,i)=>{const f=fake[i],D=d.dk[i],M=MUC[d.ages[i]],o=R.vongs.find(q=>!q.xet);if(!o||(o.d*7|0)%6===3)return;const x=o.x+o.lac*Math.sin(d.t*1.6+o.ph),L=c(x/R.vung.xm),A=M.haiTang?(o.y>.7?.8:0):c(o.y>Y.giua?(o.y-Y.giua)/Y.len:(o.y-Y.giua)/Y.xuong);f.nghieng=c(f.nghieng+.18*(L-D.L));f.tay=M.haiTang?(A>0?.75:0):c(f.tay+.18*(A-D.A))})},40)})()`); }
  await wait(400); await chup('2-xep-cho');
  // người giả vung tay đều đặn; game khác thì thêm động tác ở đây (fake[i].jumpAt, squat, dx, hand)
  await ev(`(async()=>{const {fake}=await import('/shared/pose.js');setInterval(()=>{const d=__game.debug,b=d.ball;if(!b||b.ph!=='in'||b.danh)return;if(d.T>b.t0+b.T-.16){b.danh=1;if(Math.random()>.12)fake[b.i].swingAt=performance.now();}},10)})()`);
  // game Chạy: né, nhảy, ngồi đúng lúc (chừa khoảng 0,1 giây cho người giả phản ứng)
  await ev(`(async()=>{const {fake}=await import('/shared/pose.js');if(!__game.debug.level)return;setInterval(()=>{const d=__game.debug;if(d.state!=='play')return;for(const R of d.runs){const f=fake[R.i],a=R.obs.filter(o=>!o.done&&['drum','hurdle','bar'].includes(o.type)&&o.t>d.t-.1),o=a[0];f.squat=o&&o.type==='bar'&&o.t-d.t<.4?1:0;if(o&&o.type==='hurdle'&&o.t-d.t<.35&&!o.bot){o.bot=1;f.jumpAt=performance.now();}const x=R.obs.find(q=>!q.done&&q.type==='coin'&&q.t>d.t);const tr=a.filter(q=>q.type==='drum'&&q.t-d.t<1);let l=tr.length?[0,-1,1].find(v=>!tr.some(q=>q.t===tr[0].t&&q.lane===v)):x?x.lane:0;if(o&&o.type==='drum'&&tr.length&&x&&!tr.some(q=>q.lane===x.lane))l=x.lane;f.dx=l*.8;}},15)})()`);
  for (let i = 0; i < 150 && await state() !== 'play'; i++) await wait(400);
  if (await state() !== 'play') { loi++; console.log('LỖI không vào được trận, đang ở:', await state()); }
  if (the) { // hình thẻ: cảnh chơi 1 người, ẩn bảng điểm
    await wait(6600); await ev(`(()=>{document.querySelector('#view').style.visibility='hidden';document.querySelector('#stats').style.display='none';document.querySelector('#cam').style.display='none'})()`); await wait(150);
    const a = (await cmd('Page.captureScreenshot', { format: 'webp', quality: 82, clip: { x: 340, y: 90, width: 600, height: 570, scale: .6 } })).result.data; fs.writeFileSync(path.join(ROOT, 'games', game, 'maps', map + '.webp'), Buffer.from(a, 'base64')); console.log('đã chụp thẻ', map); throw 0;
  }
  for (let i = 1; i <= 3; i++) { await wait(+giay * 1000 / 3); await chup('3-choi-' + i); }
  console.log(await ev(`(()=>{const d=__game.debug;return 'trạng thái '+d.state+', lần vẽ '+d.calls+', tam giác '+d.tris})()`)); await ev(`window.__game.debug.skip(74.6)`); for (let i = 0; i < 40 && await state() !== 'result'; i++) await wait(400); await wait(2500); await chup('4-ket-qua');
  console.log(await ev(`import('/shared/app.js').then(m=>m.app.lastResult)`)); console.log(loi ? `CÓ ${loi} LỖI` : 'KHÔNG LỖI', '· hình ở xem-thu/choi-thu/');
} catch (e) { if (e !== 0) { loi++; console.log('LỖI', e); } } finally { ws.close(); ch.kill(); srv.close(); await wait(600); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(loi ? 1 : 0); }
