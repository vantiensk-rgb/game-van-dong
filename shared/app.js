// Trang chung: bật camera/AI/âm thanh một lần, hiện menu, mở và đóng game.
import { pose, BONES } from './pose.js';
import { hand } from './hand-ui.js';
import { audio } from './audio.js';
import { stage } from './stage.js';
import { store } from './store.js';
import { perf } from './perf.js';
import { gui } from './gui.js';
import { COLORS } from './players.js';
import { GAMES } from '../games/list.js';

const $ = s => document.querySelector(s), view = $('#view'), over = $('#over'), cam = $('#cam'), stats = $('#stats');
const FAKE = new URLSearchParams(location.search).has('gialap');
stage.init($('#stage')); hand.init($('#stage'));
cam.prepend(pose.video);
audio.muted = store.get('tat-tieng', false);
stats.hidden = !store.get('so-do', true);
let game = null, opening = false, ketQua = '';

export const app = {
  view, over, gl: $('#gl'), pose, hand, audio, stage, store, perf, fake: FAKE,
  cam(mode) { cam.className = mode === 'small' ? '' : mode; },
  colorOf: null, // game 2 người đặt hàm tô màu khung xương
  menu, report,
  // Game ghi kết quả vào đây khi hết lượt; chờ 3 giây cho pháo hoa xong rồi mới gửi về Google Sheet
  get lastResult() { return ketQua; }, set lastResult(v) { ketQua = v; const bc = perf.report(v); setTimeout(() => gui.them('luot', bc), 3000); }
};

// ---- khung xương mờ trên camera ----
const sk = cam.querySelector('canvas'), g = sk.getContext('2d');
pose.on(list => {
  if (cam.classList.contains('hide')) return;
  const W = sk.width, H = sk.height; g.clearRect(0, 0, W, H); g.lineWidth = 5; g.lineCap = 'round';
  // camera hiển thị kiểu cover trong khung 4:3
  const a = pose.aspect, sx = a > 4 / 3 ? a / (4 / 3) : 1, sy = a < 4 / 3 ? (4 / 3) / a : 1;
  const X = k => ((k.x - .5) * sx + .5) * W, Y = k => ((k.y - .5) * sy + .5) * H;
  for (const p of list) {
    g.strokeStyle = app.colorOf?.(p) || '#fff';
    g.beginPath(); for (const [i, j] of BONES) if (p[i].s > .4 && p[j].s > .4) { g.moveTo(X(p[i]), Y(p[i])); g.lineTo(X(p[j]), Y(p[j])); } g.stroke();
  }
});

// ---- màn bắt đầu: cần 1 lần chạm để Safari cho bật camera và tiếng ----
function start(err) {
  view.innerHTML = `<div id="start" class="col"><h1 class="title">Game vận động</h1>
    ${err ? `<p class="err"></p>` : `<p>Đặt iPad nằm ngang, bé đứng cách 2–3 mét.</p>`}
    <button class="btn" id="go">▶ Bắt đầu</button><button id="nocam" style="font:600 max(14px,2.6cqh) 'Be Vietnam Pro';color:#fff;padding:1.5cqh" hidden>Vào menu không cần camera</button></div>`;
  if (err) { view.querySelector('.err').textContent = err; $('#nocam').hidden = false; $('#nocam').onclick = () => { audio.unlock(); menu(); }; }
  $('#go').onclick = async () => {
    audio.unlock(); audio.sfx('chon'); keepAwake();
    $('#start').innerHTML = `<h1 class="title">Chờ chút nhé…</h1><div class="bar"><i></i></div><p id="msg">Đang mở camera</p>`;
    try {
      if (FAKE) pose.useFake();
      else { await pose.openCamera(); if ($('#msg')) $('#msg').textContent = 'Đang tải bộ nhận dạng (lần đầu hơi lâu)'; await pose.load(); }
      menu();
    } catch (e) {
      start(e.name === 'NotAllowedError' ? 'Chưa được phép dùng camera. Vào Cài đặt → Safari → Camera → chọn Cho phép, rồi thử lại.'
        : e.name === 'NotFoundError' ? 'Không tìm thấy camera trên máy này.' : 'Chưa khởi động được: ' + (e.message || e) + '. Kiểm tra mạng rồi thử lại.');
    }
  };
}

// ---- menu ----
function menu() {
  game?.destroy(); game = null; app.colorOf = null; app.cam(pose.cameraOn ? 'hide' : 'hide'); over.innerHTML = ''; audio.music(true, 0, 'menu');
  hand.enabled = true; pose.setPlayers(2);
  view.innerHTML = `<div id="menu"><h1 class="title">Con muốn chơi gì?</h1><div id="cards"></div><div id="tools"></div></div>`;
  for (const it of GAMES) {
    const b = document.createElement('button'); b.className = 'card'; b.dataset.game = it.id;
    b.innerHTML = `<div class="hinh"><svg viewBox="0 0 200 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${it.hinh}</svg></div><span class="f">${it.ten}</span>${it.path ? '' : '<em>Sắp có</em>'}`;
    if (it.anh) iconDong(b.querySelector('.hinh'), new URL(it.anh, new URL('../games/list.js', import.meta.url)).href);
    if (it.path) { b.dataset.hand = ''; b.onclick = () => open(it); } else b.disabled = true;
    $('#cards').append(b);
  }
  tools(); xemThem();
}
// Quá 2 hàng: vuốt để xuống, hoặc giơ tay chọn nút này khi đứng xa
function xemThem() {
  const c = $('#cards'), x = document.createElement('button'); x.id = 'xem'; x.className = 'btn alt'; x.dataset.hand = ''; $('#menu').append(x);
  const cuoi = () => c.scrollTop + c.clientHeight > c.scrollHeight - 8, ve = () => { x.hidden = GAMES.length <= 10; const t = cuoi() ? '▲ Lên trên' : '▼ Xem thêm'; if (x.textContent !== t) x.textContent = t; };
  x.onclick = () => c.scrollTo({ top: cuoi() ? 0 : c.scrollTop + c.clientHeight * .9, behavior: 'smooth' }); c.onscroll = ve; ve();
}
// Icon động: 24 hình 400×476 xếp lưới 6×4 trong 1 ảnh. Vẽ ra canvas từng hình, không dời ảnh bằng CSS (Safari tính sai chiều cao, hình bị chia đôi)
function iconDong(cha, src) {
  const im = new Image(), c = document.createElement('canvas'), W = 400, H = 476; c.className = 'ani'; c.width = W; c.height = H; let cu = -1;
  const ve = now => { if (!c.isConnected) return; const k = Math.floor(now / (1600 / 24)) % 24; if (k !== cu) { cu = k; c.getContext('2d').drawImage(im, (k % 6) * W, (k / 6 | 0) * H, W, H, 0, 0, W, H); } requestAnimationFrame(ve); };
  im.onload = () => { if (!cha.isConnected) return; cha.append(c); requestAnimationFrame(ve); }; im.src = src; // chưa tải được thì vẫn còn hình tĩnh
}
function tools() {
  const t = $('#tools'); if (!t) return; t.innerHTML = '';
  const add = (txt, f) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = f; t.append(b); };
  add(stage.mode === 'tv' ? '📺 Đang: TV full (16:9)' : '📺 Đang: Khung 4:3', () => { stage.setMode(stage.mode === 'tv' ? 'full' : 'tv'); tools(); });
  add('📐 Căn TV', calib);
  add(audio.muted ? '🔇 Tiếng: tắt' : '🔊 Tiếng: bật', () => { audio.setMuted(!audio.muted); store.set('tat-tieng', audio.muted); tools(); });
  add(stats.hidden ? '📊 Số đo: ẩn' : '📊 Số đo: hiện', () => { stats.hidden = !stats.hidden; store.set('so-do', !stats.hidden); tools(); });
  add('🔊 Thử tiếng', thuTieng);
  add('📋 Lấy kết quả', () => report());
  if (gui.co) add(gui.bat ? '📤 Tự gửi: bật' : '📤 Tự gửi: tắt', () => { gui.bat = !gui.bat; tools(); });
  const a = document.createElement('a'); a.href = 'games/00-test-camera/'; a.textContent = '📷 Test camera'; t.append(a); const a2 = document.createElement('a'); a2.href = 'games/00-test-tieng/'; a2.textContent = '🔉 Test tiếng TV'; t.append(a2); const nh = document.createElement('small'); nh.textContent = 'Nhạc: “Carefree”, “Pixelland”, “Flying Kerfuffle” – Kevin MacLeod (incompetech.com), CC BY 4.0'; t.append(nh);
}
async function open(it) {
  if (opening) return; opening = true;
  view.innerHTML = `<div id="start" class="col"><h1 class="title">${it.ten}</h1><div class="bar"><i></i></div></div>`;
  try { const m = await import(new URL(it.path, new URL('../games/list.js', import.meta.url)).href); game = await m.mount(app); if (FAKE) window.__game = game; }
  catch (e) { console.error(e); menu(); over.innerHTML = ''; message('Chưa mở được game: ' + e.message); }
  opening = false;
}
function message(t) { const d = document.createElement('div'); d.id = 'rep'; d.style.inset = '30cqh 20cqw'; const p = document.createElement('p'); p.textContent = t; const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Đóng'; b.onclick = () => d.remove(); d.append(p, b); over.append(d); }

// Thử tiếng trên TV: vòng tròn chớp sáng đúng lúc phát tiếng tích. Tiếng nghe sau chớp sáng = độ trễ qua HDMI
function thuTieng() {
  audio.unlock(); const d = document.createElement('div'); d.id = 'rep'; d.style.inset = '12cqh 22cqw'; d.style.textAlign = 'center';
  d.innerHTML = `<p style="font-size:4cqh">Nhìn vòng tròn, nghe tiếng tích</p><div id="chop" style="flex:none;width:22cqh;height:22cqh;margin:2cqh auto;border-radius:50%;background:#334"></div><p id="tre" style="font-size:3cqh"></p><button class="btn">Thử lại</button><button class="btn alt">Đóng</button>`;
  over.append(d); const [lai, dong] = d.querySelectorAll('button'), c = d.querySelector('#chop');
  const chay = () => { const t = audio.tre(); d.querySelector('#tre').textContent = t ? `${t.hz} Hz · Safari báo trễ: cơ bản ${t.base ?? '?'} ms, ra loa ${t.out ?? '?'} ms` : 'Chưa bật được tiếng, chạm lại nút Thử lại'; audio.thu(() => { c.style.background = '#fff'; setTimeout(() => c.style.background = '#334', 120); }); };
  lai.onclick = chay; dong.onclick = () => d.remove(); chay();
}

function calib() {
  stage.setMode('tv'); tools();
  over.innerHTML = `<div id="calib" class="col"><u></u><u></u><u></u><u></u><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.5" fill="none" stroke="#fff6" stroke-width=".6"/></svg>
    <h2>Căn hình cho TV</h2><ol><li>TV: Cài đặt → Hình ảnh → Tỷ lệ khung hình</li><li>Chọn “Thu phóng theo mọi chiều”</li><li>Tăng ngang và dọc đến khi 4 ô màu sát góc TV</li><li>Vòng tròn phải tròn, không méo</li></ol><button class="btn" data-hand>Xong</button></div>`;
  over.querySelector('button').onclick = () => over.innerHTML = '';
}
function report(extra = app.lastResult || 'Chưa chơi lượt nào') {
  const d = document.createElement('div'); d.id = 'rep'; d.innerHTML = `<textarea readonly></textarea><div><button class="btn">Sao chép</button><button class="btn alt">Đóng</button></div>${gui.co ? `<div class="gc"><input maxlength="300" placeholder="Ghi chú chỗ cần sửa, ví dụ: tường tới nhanh quá"><button class="btn">Gửi</button></div>` : ''}`;
  const ta = d.querySelector('textarea'), [c, x] = d.querySelectorAll('button'); ta.value = perf.report(extra);
  c.onclick = () => { ta.focus(); ta.select(); (navigator.clipboard?.writeText(ta.value) || Promise.reject()).then(() => c.textContent = 'Đã chép ✓').catch(() => { document.execCommand('copy'); c.textContent = 'Đã chọn chữ'; }); };
  x.onclick = () => d.remove(); over.append(d);
  const gc = d.querySelector('.gc'); if (!gc) return; const o = gc.querySelector('input'), g2 = gc.querySelector('button');
  g2.onclick = async () => { const t = o.value.trim(); if (!t) return o.focus(); if (!gui.bat) { g2.textContent = 'Đang tắt gửi'; return; } g2.disabled = true; g2.textContent = 'Đang gửi…'; const ok = await gui.them('ghi-chu', t + '\n(sau lượt: ' + (ketQua.split('\n')[0] || 'chưa chơi') + ')'); o.value = ''; g2.disabled = false; g2.textContent = ok ? 'Đã gửi ✓' : 'Sẽ gửi sau'; };
}

let lock = null;
async function keepAwake() { try { lock = await navigator.wakeLock?.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && lock) keepAwake(); });
setInterval(() => { if (!stats.hidden) stats.textContent = perf.line(); }, 500);
(function loop(now) { perf.frame(now); requestAnimationFrame(loop); })(performance.now());
document.addEventListener('gesturestart', e => e.preventDefault());

if (!FAKE) pose.load().catch(() => {}); // tải sẵn bộ AI trong lúc chờ chạm
start();
