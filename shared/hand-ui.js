// Bấm nút bằng tay: giơ tay, đưa bàn tay vào nút có [data-hand], giữ khoảng 1 giây.
// Vị trí con trỏ tính theo tay so với vai, nên đứng chỗ nào cũng với tới mọi nút.
import { pose } from './pose.js';
import { measure } from './players.js';
import { audio } from './audio.js';
const HOLD = 1100;
let stage, el, cur = { x: .5, y: .5 }, target = null, seenAt = -1e9, over = null, since = 0, coolUntil = 0;
let bat = true;
export const hand = {
  get enabled() { return bat; }, set enabled(v) { bat = !!v; pose.cham = bat; }, // đang chọn bằng tay thì AI chạy chậm lại
  init(stageEl) { stage = stageEl; el = document.createElement('div'); el.id = 'hand'; el.innerHTML = '<i></i><b>✋</b>'; stage.append(el); pose.on(onPose); requestAnimationFrame(tick); }
};
function onPose(list) {
  let best = null;
  for (const p of list) {
    const m = measure(p, pose.aspect); if (!m.ok) continue;
    for (const w of [9, 10]) {
      if (p[w].s < 0.4) continue;
      const dx = (p[w].x * pose.aspect - m.x) / m.torso, dy = (p[w].y - m.sy) / m.torso;
      if (dy > 0.62) continue; // tay đang buông
      const score = -dy + (over ? 0.1 : 0);
      if (!best || score > best.score) best = { score, x: 0.5 + dx / 2.7, y: 0.78 + dy * 0.52 };
    }
  }
  if (best) { target = { x: Math.min(.98, Math.max(.02, best.x)), y: Math.min(.97, Math.max(.04, best.y)) }; seenAt = performance.now(); }
}
function tick(now) {
  requestAnimationFrame(tick);
  const show = hand.enabled && target && now - seenAt < 400;
  el.classList.toggle('on', !!show);
  if (!show) { setOver(null, now); return; }
  cur.x += (target.x - cur.x) * 0.22; cur.y += (target.y - cur.y) * 0.22;
  const r = stage.getBoundingClientRect(), px = r.left + cur.x * r.width, py = r.top + cur.y * r.height;
  el.style.transform = `translate(${cur.x * r.width}px,${cur.y * r.height}px)`;
  const hit = document.elementFromPoint(px, py)?.closest('[data-hand]:not([disabled])') || null;
  if (hit !== over) setOver(now < coolUntil ? null : hit, now);
  const k = over ? Math.min(1, (now - since) / HOLD) : 0;
  el.style.setProperty('--k', k);
  if (k >= 1) { const b = over; setOver(null, now); coolUntil = now + 700; audio.sfx('chon'); b.click(); }
}
function setOver(n, now) { if (over === n) return; over?.classList.remove('hover'); over = n; since = now; over?.classList.add('hover'); if (n) audio.sfx('tich'); }
