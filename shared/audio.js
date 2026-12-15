// Âm thanh tự tạo bằng Web Audio, không cần file. Chỉ bật sau lần chạm đầu tiên.
let ac, master, musicGain, timer, step = 0, nextT = 0, tempo = 0.16, voice = null;
const N = n => 440 * 2 ** ((n - 69) / 12);
export const audio = {
  muted: false,
  unlock() {
    try {
      if (!ac) {
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = audio.muted ? 0 : 0.9;
        const c = ac.createDynamicsCompressor(); master.connect(c).connect(ac.destination);
        musicGain = ac.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
        pickVoice(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = pickVoice;
      }
      ac.resume();
    } catch (e) {}
  },
  setMuted(m) { audio.muted = m; if (master) master.gain.value = m ? 0 : 0.9; },
  sfx(k) { if (!ac || ac.state !== 'running') return; try { SFX[k]?.(ac.currentTime); } catch (e) {} },
  music(on, fast = 0) { tempo = [0.165, 0.15, 0.138][fast] || 0.165; clearInterval(timer); timer = null; if (on && ac) { nextT = ac.currentTime + 0.08; timer = setInterval(sched, 60); } },
  say(t) { // đọc tiếng Việt cho bé chưa biết chữ; máy không có giọng Việt thì bỏ qua
    if (!voice || audio.muted) return;
    try { const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = 'vi-VN'; u.rate = 1.1; u.pitch = 1.2; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  }
};
function pickVoice() { try { voice = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)) || null; } catch (e) {} }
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
const SFX = {
  tich: t => tone(520, t, .07, { v: .1 }),
  chon: t => { tone(660, t, .1); tone(990, t + .08, .18); },
  xu: t => { tone(988, t, .08, { type: 'square', v: .09 }); tone(1319, t + .06, .2, { type: 'square', v: .09 }); },
  tim: t => [72, 76, 79, 84].forEach((n, i) => tone(N(n), t + i * .06, .18)),
  nhay: t => tone(280, t, .24, { to: 760, v: .22 }),
  ngoi: t => tone(520, t, .2, { to: 200, v: .2 }),
  qua: t => { tone(784, t, .09, { v: .16 }); tone(1047, t + .07, .14, { v: .16 }); },
  va: t => { tone(170, t, .3, { type: 'sawtooth', to: 55, v: .28 }); noise(t, .18, .25, 300); },
  vut: t => noise(t, .12, .07, 2500),
  vot: t => { tone(900, t, .06, { to: 520, v: .3 }); noise(t, .03, .22, 2000); },
  ban: t => { tone(1250, t, .045, { to: 900, v: .16 }); noise(t, .02, .1, 3000); },
  dap: t => { tone(420, t, .22, { type: 'sawtooth', to: 110, v: .3 }); noise(t, .16, .4, 900); tone(1400, t, .08, { v: .25 }); },
  hut: t => tone(330, t, .26, { to: 196, v: .13 }),
  vang: t => [79, 84, 88, 91].forEach((n, i) => tone(N(n), t + i * .07, .22, { v: .18 })),
  reo: t => { for (let i = 0; i < 4; i++) noise(t + i * .16, .45, .1, 900 + i * 250); [76, 79, 84].forEach((n, i) => tone(N(n), t + i * .09, .35, { v: .2 })); },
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
