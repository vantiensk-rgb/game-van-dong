// Âm thanh tự tạo bằng Web Audio, không cần file. Chỉ bật sau lần chạm đầu tiên.
import { GIONG_NHUNG } from './voice-nhung.js';
const TO = 0.63; // âm lượng tổng: để dư khoảng trống, qua HDMI lên TV không bị vỡ tiếng
let ac, master, musicGain, timer, step = 0, nextT = 0, tempo = 0.16, talk = [];
// Câu đọc ghi sẵn trong shared/voice/ (xem README ở đó). Không dùng speechSynthesis: làm hình khựng ~0,3 giây trên iPad.
const CAU = {
  'Một': 'mot', 'Hai': 'hai', 'Ba': 'ba', 'Bắt đầu': 'bat-dau', 'Chạy nào': 'chay-nao',
  'Nhảy': 'nhay', 'Ngồi': 'ngoi', 'Sang trái': 'sang-trai', 'Sang phải': 'sang-phai', 'Vào giữa': 'vao-giua', 'Tuyệt vời': 'tuyet-voi',
  'Đập mạnh': 'dap-manh', 'Vung tay nào': 'vung-tay-nao', 'Chờ bóng tới nhé': 'cho-bong-toi',
  'Mỗi bạn đứng một bên nhé': 'dung-mot-ben', 'Mỗi bạn đứng một bên, đứng xa nhau nhé': 'dung-xa-nhau', 'Con đứng vào giữa nhé': 'dung-giua', 'Đánh thử nào. Bóng tới thì vung tay nhé': 'danh-thu',
  'Giỏi quá': 'gioi-qua', 'Con giỏi quá': 'con-gioi-qua', 'Hai bạn giỏi quá': 'hai-ban-gioi-qua', 'Giỏi quá. Nghỉ uống nước một chút nhé': 'nghi-uong-nuoc',
  'Đứng thẳng': 'dang-dung-thang', 'Dang hai tay ra': 'dang-ngang', 'Giơ hai tay lên': 'dang-y', 'Giơ một tay lên': 'dang-mot', 'Làm ngôi sao': 'dang-sao', 'Ngồi xuống': 'dang-xom', 'Chống hông': 'dang-hong', 'Một tay lên, một tay ngang': 'dang-l',
  'Đứng một chân': 'dang-chan', 'Gồng tay lên': 'dang-luc', 'Đá chân sang bên': 'dang-da', 'Ngồi xuống, giơ tay lên': 'dang-xom-tay', 'Tạo dáng giống bức tường nhé': 'tao-dang', 'Nghỉ một chút, lắc tay nào': 'nghi-chut', 'Tường vàng, nhân đôi điểm': 'tuong-vang',
  'Bạn Xanh thắng rồi': 'xanh-thang', 'Bạn Cam thắng rồi': 'cam-thang', 'Hòa rồi, hai bạn giỏi quá': 'hoa-roi', 'Lùi lại để thấy cả chân nhé': 'lui-thay-chan', 'Gần đúng rồi': 'gan-dung',
  'Con chọn chủ đề nhé': 'chon-chu-de', 'Con chọn cách chơi nhé': 'chon-cach-choi', 'Nghe và chọn từ đúng nhé': 'nghe-chon-tu', 'Nghe và xếp chữ nhé': 'nghe-xep-chu', 'Thử lại nhé': 'thu-lai', 'Nhảy nào': 'nhay-nao', 'Con được học nhóm từ mới rồi': 'mo-nhom-moi',
  'Dang tay ra như đôi cánh nào': 'dang-canh', 'Cất cánh': 'cat-canh', 'Nghiêng người để lượn nhé': 'nghieng-luon', 'Giơ tay lên để bay cao': 'gio-tay-bay-cao', 'Hạ tay xuống để bay thấp': 'ha-tay-bay-thap',
  'Cắt nào': 'cat-nao', 'Combo': 'combo', 'Cẩn thận, quả cay': 'can-than-qua-cay',
  'Đèn xanh, chạy nào': 'den-xanh-chay-nao', 'Đèn vàng, chuẩn bị dừng': 'den-vang-chuan-bi-dung', 'Đèn đỏ, đứng im': 'den-do-dung-im',
  'Đứng im giỏi quá': 'dung-im-gioi-qua', 'Ôi, động đậy rồi': 'oi-dong-day-roi', 'Hai bạn về đích rồi': 'hai-ban-ve-dich-roi',
  'Né bóng tuyết nào': 'ne-bong-tuyet-nao', 'Bước sang bên nào': 'buoc-sang-ben-nao', 'Mở được quà rồi': 'mo-duoc-qua-roi',
  'Ôi, tuyết tung tóe': 'oi-tuyet-tung-toe', 'Nghỉ uống nước nhé': 'nghi-uong-nuoc-nhe',
  'Ô tô đồ chơi': 'qua-o-to', 'Rubik': 'qua-rubik', 'Bánh cupcake': 'qua-cupcake', 'Kẹo mút': 'qua-keo-mut',
  'Gấu bông': 'qua-gau-bong', 'Tên lửa đồ chơi': 'qua-ten-lua',
  'Siêu tốc': 'sieu-toc', 'Tránh mây giông nhé': 'tranh-may-giong', 'Bay qua cầu vồng nào': 'chang-cau-vong', 'Bay về phía hoàng hôn nào': 'chang-hoang-hon', 'Siêu nhân giỏi quá': 'sieu-nhan-gioi-qua'
}, clips = {};
// Nhạc nền từ file (xem shared/music/README.md). lap: độ dài đoạn lặp, to: âm lượng
const BAI = { menu: { lap: 59.99973, to: 1.2 }, chay: { lap: 50.08649, to: 2 }, tuong: { lap: 53.33333, to: 1.55 } }, DEM = 0.25;
let want = null, cur = null; // want: bài đang cần phát, cur: bài đang phát
const N = n => 440 * 2 ** ((n - 69) / 12);
export const audio = {
  muted: false,
  unlock() {
    try {
      if (!ac) {
        // Không dùng 'playback': qua adapter HDMI tiếng lên loa TV trễ ~2,5 giây và méo. 'play-and-record' cho tiếng ra loa iPad, hình vẫn lên TV (bài học 49)
        try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) {}
        // 48 kHz giống HDMI và loa iPad: cắm TV không phải đổi tần số giữa chừng (méo tiếng)
        const AC = window.AudioContext || window.webkitAudioContext; try { ac = new AC({ sampleRate: 48000 }); } catch (e) { ac = new AC(); }
        master = ac.createGain(); master.gain.value = audio.muted ? 0 : TO;
        // Chỉ chặn đỉnh, không nén: bộ nén mặc định nén rất mạnh làm tiếng phập phồng, méo trên loa TV
        const c = ac.createDynamicsCompressor(); c.threshold.value = -2; c.knee.value = 0; c.ratio.value = 20; c.attack.value = 0.002; c.release.value = 0.1;
        master.connect(c).connect(ac.destination);
        musicGain = ac.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
        loadClips(); for (const k of ['phao', 'votay', 'reo']) clips['_' + k] = VE[k]();
      }
      ac.resume();
    } catch (e) {}
  },
  setMuted(m) { audio.muted = m; if (master) master.gain.value = m ? 0 : TO; },
  sfx(k) { if (!ac || ac.state !== 'running') return; try { SFX[k]?.(ac.currentTime); } catch (e) {} },
  // bai: tên trong BAI; bỏ trống thì dùng giai điệu tự tạo
  music(on, fast = 0, bai = null) {
    want = on && bai && BAI[bai] && !BAI[bai].hong ? { bai, rate: [1, 1.03, 1.06][fast] || 1 } : null; playFile();
    if (want) on = false;
    tempo = [0.165, 0.15, 0.138][fast] || 0.165; clearInterval(timer); timer = null; if (on && ac) { nextT = ac.currentTime + 0.08; timer = setInterval(sched, 60); }
  },
  // Còn bao nhiêu giây tới phách nhạc kế tiếp (nhạc từ file). Không có nhạc thì trả 0
  toiPhach(bpm) { if (!cur || !ac || ac.state !== 'running') return 0; const b = 60 / bpm, p = cur.pos + (ac.currentTime - cur.t) * cur.rate; return (b - p % b) % b / cur.rate; },
  clips,
  // Độ trễ tiếng Safari báo (ms). outputLatency có thể chưa có trên Safari: khi đó là null
  tre() { if (!ac) return null; const ms = x => x == null || isNaN(x) ? null : Math.round(x * 1000); return { hz: ac.sampleRate, base: ms(ac.baseLatency), out: ms(ac.outputLatency) }; },
  say(t) { // đọc câu ghi sẵn cho bé chưa biết chữ; câu mới cắt câu cũ
    if (!CAU[t]) { console.warn('Chưa có giọng đọc:', t); return; } audio.doc([t]);
  },
  // Đọc nối nhiều câu hoặc từ đã nạp bằng nap(). Trả về tổng số giây
  doc(ds, nghi = .12) {
    const bs = ds.map(t => clips[CAU[t] || t]).filter(Boolean); if (!bs.length || !ac || ac.state !== 'running' || audio.muted) return ds.length * .8;
    for (const s of talk) try { s.stop(); } catch (e) {} talk = []; const now = ac.currentTime; let t = now + .01;
    for (const b of bs) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = 1.15; s.connect(g).connect(master); s.start(t); talk.push(s); t += b.duration + nghi; }
    const m = musicGain.gain; m.cancelScheduledValues(now); m.setTargetAtTime(0.09, now, 0.04); m.setTargetAtTime(0.22, t - nghi, 0.15); return t - nghi - now; // nhạc nhỏ lại khi đọc
  },
  // Nạp giọng riêng của một game. Nạp rồi thì thôi
  nap(ten, url) { return !ac || clips[ten] ? Promise.resolve() : taiTieng(url).then(b => { clips[ten] = b; }).catch(e => console.warn('Không tải được giọng', ten, e)); },
  bo(ten) { delete clips[ten];
  }
};
function playFile() {
  if (!ac) return; const b = want && BAI[want.bai];
  if (cur && (!want || cur.bai !== want.bai)) { // dừng, nhớ chỗ để lần sau phát tiếp
    BAI[cur.bai].pos = (cur.pos + (ac.currentTime - cur.t) * cur.rate) % BAI[cur.bai].lap;
    cur.g.gain.setTargetAtTime(0, ac.currentTime, 0.08); cur.s.stop(ac.currentTime + 0.4); cur = null;
  }
  if (!want || !b.buf) return;
  if (cur) { if (cur.rate !== want.rate) { cur.pos = (cur.pos + (ac.currentTime - cur.t) * cur.rate) % b.lap; cur.t = ac.currentTime; cur.rate = want.rate; cur.s.playbackRate.value = want.rate; } return; }
  const s = ac.createBufferSource(), g = ac.createGain(), pos = b.pos || 0; s.buffer = b.buf; s.loop = true; s.loopStart = DEM; s.loopEnd = DEM + b.lap; s.playbackRate.value = want.rate;
  g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(b.to, ac.currentTime + 0.3); s.connect(g).connect(musicGain); s.start(0, DEM + pos); cur = { bai: want.bai, s, g, t: ac.currentTime, pos, rate: want.rate };
}
const taiTieng = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))).then(a => new Promise((res, rej) => ac.decodeAudioData(a, res, rej)));
function loadClips() {
  for (const k in BAI) fetch(new URL(`./music/${k}.aac`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))
    .then(a => new Promise((res, rej) => ac.decodeAudioData(a, res, rej))).then(b => { BAI[k].buf = b; playFile(); })
    .catch(e => { console.warn('Không tải được nhạc', k, e); BAI[k].hong = true; if (want?.bai === k) audio.music(k !== 'menu'); }); // game: lùi về giai điệu tự tạo
  for (const k of Object.values(CAU)) fetch(GIONG_NHUNG[k] || new URL(`./voice/${k}.wav`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))
    .then(a => new Promise((res, rej) => ac.decodeAudioData(a, res, rej))).then(b => clips[k] = b).catch(e => console.warn('Không tải được giọng', k, e));
}
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
document.addEventListener('pointerdown', () => { if (ac && ac.state !== 'running') ac.resume(); });

function tone(f, t, d, { type = 'triangle', v = 0.25, to, out = master } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02);
}
let nbuf; function noise(t, d, v, hp = 800, out = master) {
  if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const a = nbuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nbuf; f.type = 'highpass'; f.frequency.value = hp;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + d);
}
// Tiếng dài tính sẵn một lần lúc mở, khi chơi chỉ phát lại nên không nặng
function ve(giay, f) { const sr = ac.sampleRate, b = ac.createBuffer(1, giay * sr | 0, sr), d = b.getChannelData(0); f(d, sr); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= 0.9 / pk; return b; }
const R = () => Math.random() * 2 - 1;
const VE = {
  phao: () => ve(1.5, (d, sr) => { // ùng, rồi lách tách
    let a = 0, p = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; p += 2 * Math.PI * (45 + 110 * Math.exp(-t * 14)) / sr; a += (R() - a) * (0.04 + 0.3 * Math.exp(-t * 22)); d[i] = Math.sin(p) * Math.exp(-t * 7) * 0.9 + a * Math.exp(-t * 5) * 1.5; }
    for (let k = 0; k < 46; k++) { const t0 = 0.16 + Math.random() ** 1.4 * 1.15, n = (0.004 + Math.random() * 0.012) * sr | 0, v = (0.5 + Math.random() * 0.5) * (1.35 - t0) * 0.55; let q = 0; for (let i = 0, s = t0 * sr | 0; i < n * 4 && s + i < d.length; i++) { const r = R(); d[s + i] += (r - q) * v * Math.exp(-i / n); q = r; } }
  }),
  votay: () => ve(2.2, (d, sr) => { // nhiều tiếng vỗ chồng nhau
    for (let k = 0; k < 190; k++) { const t0 = Math.random() * 2.05, env = Math.min(1, t0 * 5) * Math.min(1, (2.1 - t0) * 1.2), n = (0.005 + Math.random() * 0.006) * sr, v = (0.25 + Math.random() * 0.75) * env, f = 900 + Math.random() * 1500, w = 2 * Math.PI * f / sr; let y1 = 0, y2 = 0; const r = 0.93; for (let i = 0, s = t0 * sr | 0; i < n * 5 && s + i < d.length; i++) { const y = R() * Math.exp(-i / n) + 2 * r * Math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = y; d[s + i] += y * v * 0.2; } }
  }),
  reo: () => ve(1.9, (d, sr) => { // đám đông "ồ!": nhiễu lọc qua vài dải giọng người
    for (const [f, v] of [[520, 1], [900, 0.8], [1500, 0.4], [2500, 0.2]]) { let y1 = 0, y2 = 0; const r = 0.985; for (let i = 0; i < d.length; i++) { const t = i / sr, w = 2 * Math.PI * f * (1 + 0.12 * Math.sin(Math.min(1, t / 0.9) * Math.PI)) / sr, y = R() * 0.02 + 2 * r * Math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = y; d[i] += y * v * Math.min(1, t * 7) * Math.min(1, (1.9 - t) * 1.3) * (0.8 + 0.2 * Math.sin(t * 31)); } }
  })
};
function shot(k, t, v, rate = 1) { const b = clips['_' + k]; if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(master); s.start(t); }
const SFX = {
  tich: t => tone(520, t, .07, { v: .1 }),
  chon: t => { tone(660, t, .1); tone(990, t + .08, .18); },
  xu: t => { tone(988, t, .08, { type: 'square', v: .09 }); tone(1319, t + .06, .2, { type: 'square', v: .09 }); },
  tim: t => [72, 76, 79, 84].forEach((n, i) => tone(N(n), t + i * .06, .18)),
  nhay: t => tone(280, t, .24, { to: 760, v: .22 }),
  ngoi: t => tone(520, t, .2, { to: 200, v: .2 }),
  qua: t => { tone(784, t, .09, { v: .16 }); tone(1047, t + .07, .14, { v: .16 }); },
  vo: t => { noise(t, .28, .5, 250); tone(130, t, .34, { type: 'sine', to: 45, v: .6 }); [0, .07, .13, .2].forEach(d => noise(t + d, .05, .22, 900)); }, // tường xốp vỡ: bụp + lộp độp
  va: t => { tone(170, t, .3, { type: 'sawtooth', to: 55, v: .28 }); noise(t, .18, .25, 300); },
  vut: t => noise(t, .12, .07, 2500),
  vot: t => { const k = 1 + R() * .06; noise(t, .018, .5, 1500); tone(1180 * k, t, .05, { type: 'sine', to: 980 * k, v: .42 }); tone(2350 * k, t, .03, { type: 'sine', v: .2 }); tone(330, t, .06, { to: 190, v: .3 }); }, // cốc
  ban: t => { const k = 1 + R() * .05; noise(t, .01, .2, 2500); tone(1650 * k, t, .04, { type: 'sine', to: 1450 * k, v: .24 }); tone(620, t, .035, { v: .14 }); }, // tóc
  dap: t => { noise(t, .05, .9, 900); tone(1250, t, .06, { type: 'sine', to: 800, v: .5 }); tone(190, t, .3, { type: 'sine', to: 48, v: .7 }); noise(t + .03, .3, .16, 3500); }, // đập mạnh: chát + ùm + vút
  hut: t => tone(330, t, .26, { to: 196, v: .13 }),
  vang: t => [79, 84, 88, 91].forEach((n, i) => tone(N(n), t + i * .07, .22, { v: .18 })),
  reo: t => shot('reo', t, .5, .95 + Math.random() * .12),
  votay: t => shot('votay', t, .42, .95 + Math.random() * .1),
  phao: t => shot('phao', t, .62, .9 + Math.random() * .3),
  rit: t => tone(480, t, .42, { type: 'sine', to: 1900, v: .07 }), // pháo bay lên
  dem: t => tone(523, t, .18, { v: .3 }),
  di: t => { tone(784, t, .12, { v: .3 }); tone(1047, t + .1, .4, { v: .3 }); },
  cong: t => [67, 72, 76, 79, 84].forEach((n, i) => tone(N(n), t + i * .08, .3, { v: .22 })),
  het: t => [72, 72, 72, 76, 79, 76, 79, 84].forEach((n, i) => tone(N(n), t + i * .13, .34, { v: .26 }))
};
// Nhạc nền: giai điệu ngắn lặp 4 hợp âm
const MEL = [76,0,79,0,84,0,79,76, 74,0,77,0,81,0,77,74, 72,0,76,0,81,0,79,76, 74,76,77,79,0,74,0,0], BASS = [48, 50, 45, 43];
function sched() {
  if (!ac || ac.state !== 'running') return;
  if (nextT < ac.currentTime - 0.5) nextT = ac.currentTime + 0.05;
  while (nextT < ac.currentTime + 0.22) {
    const i = step % 32, b = BASS[i >> 3];
    if (MEL[i]) tone(N(MEL[i]), nextT, tempo * 1.7, { v: .3, out: musicGain });
    if (i % 4 === 0) tone(N(b), nextT, tempo * 3, { v: .5, out: musicGain });
    if (i % 4 === 2) { tone(N(b + 12), nextT, tempo, { v: .25, out: musicGain }); noise(nextT, .04, .18, 6000, musicGain); }
    nextT += tempo; step++;
  }
}
