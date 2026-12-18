// Camera + nhận dạng tư thế. Trả về danh sách người, mỗi người 17 điểm COCO, đã lật gương.
// Vòng AI tách khỏi vòng vẽ. Ưu tiên luồng riêng (worker), hỏng thì lùi về luồng chính.
import { vungChe } from './khoa-nguoi.js';
const VER = '0.10.21';
const BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const MP_IDX = [0, 2, 5, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
export const BONES = [[5,6],[5,7],[7,9],[6,8],[8,10],[5,11],[6,12],[11,12],[11,13],[13,15],[12,14],[14,16],[0,5],[0,6]];

const subs = new Set();
const video = document.createElement('video');
video.muted = true; video.playsInline = true; video.setAttribute('playsinline', '');

export const pose = {
  video, mode: 'none', backend: '–', n: 2, poses: [], aspect: 4 / 3, ms: 0, error: '', cameraOn: false,
  minGap: 45,               // mili giây tối thiểu giữa hai lần AI (~20 lần/giây)
  cham: false,              // màn chọn bằng tay (menu, kết quả): AI chỉ cần ~10 lần/giây, đỡ nóng máy
  stamps: [],
  on(fn) { subs.add(fn); return () => subs.delete(fn); },
  rate() { const now = performance.now(); while (stamps()[0] < now - 2000) pose.stamps.shift(); return pose.stamps.length / 2; },
  load, openCamera, setPlayers, useFake
};
const stamps = () => pose.stamps;

let worker = null, main = null, loading = null, busy = false, busySince = 0, lastSent = 0, lastVideoTime = -1, mainTs = 0;

function emit(list, ms) {
  pose.ms = pose.ms ? pose.ms * 0.9 + ms * 0.1 : ms;
  pose.poses = list; pose.stamps.push(performance.now());
  if (pose.stamps.length > 200) pose.stamps.shift();
  for (const f of subs) f(list, performance.now());
}
const convert = lms => lms.map(l => MP_IDX.map(i => ({ x: 1 - l[i].x, y: l[i].y, s: l[i].visibility ?? 1 })));

function load() { return loading ||= loadWorker().catch(e => { pose.error = 'worker: ' + e.message; return loadMain(); }).catch(e => { loading = null; throw e; }); }

function loadWorker() {
  return new Promise((res, rej) => {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') return rej(new Error('không hỗ trợ'));
    const w = new Worker(new URL('./pose-worker.js', import.meta.url));
    const fail = m => { clearTimeout(to); w.terminate(); rej(new Error(m)); };
    const to = setTimeout(() => fail('quá 45 giây'), 45000);
    w.onerror = e => fail(e.message || 'lỗi worker');
    w.onmessage = e => {
      const m = e.data;
      if (m.t === 'ready') {
        clearTimeout(to); worker = w; pose.mode = 'worker'; pose.backend = m.backend;
        w.onerror = null; res();
      } else if (m.t === 'pose') { busy = false; emit(convert(m.lms), m.ms); }
      else if (m.t === 'error') {
        if (m.at === 'init') fail(m.msg);
        else if (m.at === 'frame') { busy = false; pose.error = m.msg; dropWorker(); }
      }
    };
    w.postMessage({ t: 'init', n: pose.n });
  });
}
function dropWorker() { // worker hỏng giữa chừng: chuyển về luồng chính
  if (!worker) return;
  worker.terminate(); worker = null; busy = false; pose.mode = 'none';
  loadMain().catch(e => pose.error = e.message);
}
async function loadMain() {
  const { FilesetResolver, PoseLandmarker } = await import(`${BASE}/vision_bundle.mjs`);
  const fs = await FilesetResolver.forVisionTasks(`${BASE}/wasm`);
  const make = d => PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: MODEL, delegate: d }, runningMode: 'VIDEO', numPoses: pose.n });
  try { main = await make('GPU'); pose.backend = 'GPU'; } catch (e) { main = await make('CPU'); pose.backend = 'CPU'; }
  pose.mode = 'main'; pose.minGap = 62;
}

let cv = null;
function cheHinh() { // luồng chính: bôi đen vùng ngoài các bé, giống pose-worker.js
  const che = vungChe(performance.now()); if (!che) return video;
  cv ||= document.createElement('canvas'); const W = video.videoWidth, H = video.videoHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext('2d'); g.drawImage(video, 0, 0); g.fillStyle = '#000'; for (const [a, b, c, d] of che) g.fillRect(a * W, b * H, (c - a) * W, (d - b) * H); return cv;
}

async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Trình duyệt không cho dùng camera. Hãy mở bằng link https.');
  video.srcObject?.getTracks().forEach(t => t.stop());
  const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } });
  video.srcObject = s;
  await video.play();
  pose.cameraOn = true;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !pose.cameraOn) return;
  const t = video.srcObject?.getVideoTracks()[0];
  if (!t || t.readyState === 'ended') openCamera().catch(e => pose.error = e.message);
  else video.play().catch(() => {});
});

function setPlayers(n) {
  if (pose.n === n) return;
  pose.n = n;
  if (worker) worker.postMessage({ t: 'n', n }); else if (main) main.setOptions({ numPoses: n });
}

function tick(now) {
  requestAnimationFrame(tick);
  if (pose.mode === 'fake') { if (now - lastSent > 50) { lastSent = now; emit(fakePoses(now), 1); } return; }
  if (!pose.cameraOn || video.readyState < 2 || !video.videoWidth) return;
  pose.aspect = video.videoWidth / video.videoHeight;
  if (busy) { if (now - busySince > (pose.stamps.length ? 6000 : 25000)) { pose.error = 'AI không trả lời'; dropWorker(); } return; }
  if (now - lastSent < (pose.cham ? Math.max(95, pose.minGap) : pose.minGap) || video.currentTime === lastVideoTime) return;
  if (worker) {
    busy = true; busySince = lastSent = now; lastVideoTime = video.currentTime;
    const w = worker;
    createImageBitmap(video).then(b => { if (w === worker) w.postMessage({ t: 'frame', bmp: b, che: vungChe(performance.now()) }, [b]); else b.close(); })
      .catch(e => { busy = false; pose.error = e.message; dropWorker(); });
  } else if (main) {
    lastSent = now; lastVideoTime = video.currentTime;
    const t0 = performance.now(); mainTs = Math.max(mainTs + 1, t0);
    try { const r = main.detectForVideo(cheHinh(), mainTs); emit(convert(r.landmarks || []), performance.now() - t0); }
    catch (e) { pose.error = e.message; }
  }
}
requestAnimationFrame(tick);

// ---- Người giả để thử trên máy tính, mở bằng ?gialap=1 (phím mũi tên = P1, WASD = P2; vung tay: Enter = P1, E = P2) ----
export const fake = [{ dx: 0, squat: 0, jumpAt: -1e9, hand: null, off: false }, { dx: 0, squat: 0, jumpAt: -1e9, hand: null, off: false }];
function useFake() {
  pose.mode = 'fake'; pose.backend = 'giả lập'; loading = Promise.resolve();
  const K = { ArrowLeft: [0, 'l'], ArrowRight: [0, 'r'], ArrowUp: [0, 'u'], ArrowDown: [0, 'd'], a: [1, 'l'], d: [1, 'r'], w: [1, 'u'], s: [1, 'd'] };
  const set = (e, on) => { const v = { Enter: 0, e: 1 }[e.key]; if (v != null && on && !e.repeat) fake[v].swingAt = performance.now();
    const b = { i: [0, 'tay', .25], k: [0, 'tay', -.25], j: [0, 'nghieng', -.5], l: [0, 'nghieng', .5], t: [1, 'tay', .25], g: [1, 'tay', -.25], f: [1, 'nghieng', -.5], h: [1, 'nghieng', .5] }[e.key]; // game 09: I/K giơ hạ tay, J/L nghiêng (P2: T/G, F/H)
    if (b && on) { const f = fake[b[0]]; f[b[1]] = Math.max(-1, Math.min(1, (f[b[1]] || 0) + b[2])); return; }
    const k = K[e.key]; if (!k || e.repeat) return; const f = fake[k[0]];
    if (k[1] === 'l') f.dx = on ? -0.8 : 0; if (k[1] === 'r') f.dx = on ? 0.8 : 0;
    if (k[1] === 'd') f.squat = on ? 1 : 0; if (k[1] === 'u' && on) f.jumpAt = performance.now(); };
  addEventListener('keydown', e => set(e, true)); addEventListener('keyup', e => set(e, false));
}
function fakePoses(now) {
  const out = [], T = 0.2, A = pose.aspect;
  for (let i = 0; i < pose.n; i++) {
    const f = fake[i]; if (f.off) continue;
    if (f.ve) { out.push(f.ve(pose.n === 1 ? 0.5 : i ? 0.75 : 0.25, A, T)); continue; } // game 06 tự dựng dáng
    const j = (now - f.jumpAt) / 500, up = j > 0 && j < 1 ? 4 * j * (1 - j) * 0.45 * T : 0;
    const cx = (pose.n === 1 ? 0.5 : i ? 0.75 : 0.25) + f.dx * T / A, sy = 0.38 - up + f.squat * 0.6 * T, hy = 0.58 - up + f.squat * 0.5 * T;
    const P = (x, y) => ({ x: cx + x * T / A, y, s: 1 }), n = Math.sin(now / 300) * 0.002;
    const p = [P(0, sy - .5*T), P(-.08, sy - .55*T), P(.08, sy - .55*T), P(-.15, sy - .5*T), P(.15, sy - .5*T), P(-.35, sy + n), P(.35, sy + n),
      P(-.45, sy + .45*T), P(.45, sy + .45*T), P(-.45, sy + .9*T), P(.45, sy + .9*T), P(-.22, hy), P(.22, hy), P(-.24, .76), P(.24, .76), P(-.24, .93), P(.24, .93)];
    if (f.hand) { p[10] = { x: cx + f.hand.x * T / A, y: sy + f.hand.y * T, s: 1 }; p[8] = P(.5, sy); }
    if (f.tay != null) { const g = f.tay * 0.96; for (const s of [-1, 1]) { const k = s < 0 ? 0 : 1; p[7 + k] = P(s * (.35 + .45 * Math.cos(g)), sy - .45 * Math.sin(g) * T); p[9 + k] = P(s * (.35 + .9 * Math.cos(g)), sy - .9 * Math.sin(g) * T); } } // game 09: dang tay, tay: -1 hạ, 0 ngang, 1 giơ cao
    if (f.nghieng) { const a = f.nghieng * 0.35, c = Math.cos(a), si = Math.sin(a), ox = cx * A; for (let k = 0; k < 11; k++) { const X = p[k].x * A - ox, Y = p[k].y - hy; p[k] = { x: (ox + X * c - Y * si) / A, y: hy + X * si + Y * c, s: 1 }; } } // nghiêng người quanh hông, dương = sang phải màn hình
    const v = (now - (f.swingAt ?? -1e9)) / 280; // vung tay phải từ ngoài vào trong
    if (v > 0 && v < 1) { p[10] = P(1.2 - 1.5 * v, sy + (.5 - .9 * v) * T); p[8] = P(.6 - .3 * v, sy + .2 * T); }
    out.push(p);
  }
  return out;
}
