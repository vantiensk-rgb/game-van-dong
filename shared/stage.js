// Khung hình. "tv": khung 16:9 nằm giữa MÀN HÌNH iPad, để TV phóng to ~133% là phủ kín.
// "full": dùng hết màn hình iPad (TV có viền đen hai bên).
import { store } from './store.js';
let el; const subs = new Set();
export const stage = {
  mode: store.get('khung', 'tv'), w: 0, h: 0,
  init(e) { el = e; addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 300)); layout(); },
  setMode(m) { stage.mode = m; store.set('khung', m); layout(); },
  on(f) { subs.add(f); return () => subs.delete(f); }
};
function layout() {
  const W = innerWidth, H = innerHeight; let w = W, h = H, top = 0;
  if (stage.mode === 'tv') {
    w = Math.min(W, H * 16 / 9); h = w * 9 / 16;
    // Thanh Safari nằm phía trên làm lệch tâm: bù lại để khung nằm đúng giữa màn hình thật
    const touch = navigator.maxTouchPoints > 1, sh = W > H ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
    const bar = touch ? Math.max(0, sh - H) : 0;
    top = Math.max(0, Math.min(H - h, (H + bar - h) / 2 - bar));
  }
  Object.assign(el.style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: top + 'px' });
  stage.w = w; stage.h = h;
  document.body.classList.toggle('doc', H > W);
  for (const f of subs) f();
}
