// Trang chung: bật camera/AI/âm thanh một lần, hiện menu, mở và đóng game.
import { pose, BONES } from './pose.js';
import { hand } from './hand-ui.js';
import { audio } from './audio.js';
import { stage } from './stage.js';
import { store } from './store.js';
import { perf } from './perf.js';
import { COLORS } from './players.js';
import { GAMES } from '../games/list.js';

const $ = s => document.querySelector(s), view = $('#view'), over = $('#over'), cam = $('#cam'), stats = $('#stats');
const FAKE = new URLSearchParams(location.search).has('gialap');
stage.init($('#stage')); hand.init($('#stage'));
cam.prepend(pose.video);
audio.muted = store.get('tat-tieng', false);
stats.hidden = !store.get('so-do', true);
let game = null, opening = false;

export const app = {
  view, over, gl: $('#gl'), pose, hand, audio, stage, store, perf, fake: FAKE,
  cam(mode) { cam.className = mode === 'small' ? '' : mode; },
  colorOf: null, // game 2 người đặt hàm tô màu khung xương
  menu, report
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
    if (it.anh) { // icon động: 24 hình trong 1 ảnh, chỉ dời ảnh bằng CSS nên nhẹ
      const im = new Image(); im.alt = ''; im.src = new URL(it.anh, new URL('../games/list.js', import.meta.url)).href;
      im.decode().then(() => { const d = document.createElement('div'); d.className = 'ani'; d.append(document.createElement('i')); d.firstChild.append(im); b.querySelector('.hinh').append(d); }).catch(() => {});
    }
    if (it.path) { b.dataset.hand = ''; b.onclick = () => open(it); } else b.disabled = true;
    $('#cards').append(b);
  }
  tools();
}
function tools() {
  const t = $('#tools'); if (!t) return; t.innerHTML = '';
  const add = (txt, f) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = f; t.append(b); };
  add(stage.mode === 'tv' ? '📺 Đang: TV full (16:9)' : '📺 Đang: Khung 4:3', () => { stage.setMode(stage.mode === 'tv' ? 'full' : 'tv'); tools(); });
  add('📐 Căn TV', calib);
  add(audio.muted ? '🔇 Tiếng: tắt' : '🔊 Tiếng: bật', () => { audio.setMuted(!audio.muted); store.set('tat-tieng', audio.muted); tools(); });
  add(stats.hidden ? '📊 Số đo: ẩn' : '📊 Số đo: hiện', () => { stats.hidden = !stats.hidden; store.set('so-do', !stats.hidden); tools(); });
  add('📋 Lấy kết quả', () => report());
  const a = document.createElement('a'); a.href = 'games/00-test-camera/'; a.textContent = '📷 Test camera'; t.append(a); const nh = document.createElement('small'); nh.textContent = 'Nhạc: “Carefree”, “Pixelland” – Kevin MacLeod (incompetech.com), CC BY 4.0'; t.append(nh);
}
async function open(it) {
  if (opening) return; opening = true;
  view.innerHTML = `<div id="start" class="col"><h1 class="title">${it.ten}</h1><div class="bar"><i></i></div></div>`;
  try { const m = await import(new URL(it.path, new URL('../games/list.js', import.meta.url)).href); game = await m.mount(app); if (FAKE) window.__game = game; }
  catch (e) { console.error(e); menu(); over.innerHTML = ''; message('Chưa mở được game: ' + e.message); }
  opening = false;
}
function message(t) { const d = document.createElement('div'); d.id = 'rep'; d.style.inset = '30cqh 20cqw'; const p = document.createElement('p'); p.textContent = t; const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Đóng'; b.onclick = () => d.remove(); d.append(p, b); over.append(d); }

function calib() {
  stage.setMode('tv'); tools();
  over.innerHTML = `<div id="calib" class="col"><u></u><u></u><u></u><u></u><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.5" fill="none" stroke="#fff6" stroke-width=".6"/></svg>
    <h2>Căn hình cho TV</h2><ol><li>TV: Cài đặt → Hình ảnh → Tỷ lệ khung hình</li><li>Chọn “Thu phóng theo mọi chiều”</li><li>Tăng ngang và dọc đến khi 4 ô màu sát góc TV</li><li>Vòng tròn phải tròn, không méo</li></ol><button class="btn" data-hand>Xong</button></div>`;
  over.querySelector('button').onclick = () => over.innerHTML = '';
}
function report(extra = app.lastResult || 'Chưa chơi lượt nào') {
  const d = document.createElement('div'); d.id = 'rep'; d.innerHTML = `<textarea readonly></textarea><div><button class="btn">Sao chép</button><button class="btn alt">Đóng</button></div>`;
  const ta = d.querySelector('textarea'), [c, x] = d.querySelectorAll('button'); ta.value = perf.report(extra);
  c.onclick = () => { ta.focus(); ta.select(); (navigator.clipboard?.writeText(ta.value) || Promise.reject()).then(() => c.textContent = 'Đã chép ✓').catch(() => { document.execCommand('copy'); c.textContent = 'Đã chọn chữ'; }); };
  x.onclick = () => d.remove(); over.append(d);
}

let lock = null;
async function keepAwake() { try { lock = await navigator.wakeLock?.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && lock) keepAwake(); });
setInterval(() => { if (!stats.hidden) stats.textContent = perf.line(); }, 500);
(function loop(now) { perf.frame(now); requestAnimationFrame(loop); })(performance.now());
document.addEventListener('gesturestart', e => e.preventDefault());

if (!FAKE) pose.load().catch(() => {}); // tải sẵn bộ AI trong lúc chờ chạm
start();
