// Nhận cú vung tay. Tốc độ cổ tay so với vai, tính bằng "thân người mỗi giây"
// nên bé cao thấp, đứng xa gần đều dùng chung một ngưỡng.
export class SwingTracker {
  // thr: tốc độ tối thiểu để tính là vung. on({ hand, speed, vx, vy }): gọi ngay khi bắt đầu vung
  constructor(thr, on) { this.thr = thr; this.on = on; this.h = [0, 1].map(() => ({ q: [], x: 0, y: 1, up: false, speed: 0, live: null, end: -1e9, seen: -1e9 })); this.hand = 1; }
  feed(p, m, aspect, now) {
    for (let i = 0; i < 2; i++) { // 0 = tay trái, 1 = tay phải (hình đã lật gương nên trùng trái phải trên màn hình)
      const w = p[9 + i], h = this.h[i]; if (w.s < 0.25) { h.up = false; continue; }
      const x = (w.x * aspect - m.x) / m.torso, y = (w.y - m.sy) / m.torso;
      if (now - h.seen > 350) h.q.length = 0;
      h.seen = now; h.x = x; h.y = y; h.up = y < 0.6;
      h.q.push({ t: now, x, y }); while (h.q[0].t < now - 230) h.q.shift();
      let a = null; for (const s of h.q) if (now - s.t >= 40 && now - s.t <= 130) { a = s; break; }
      if (!a && h.q.length > 1) a = h.q[h.q.length - 2];
      if (!a) continue;
      const dt = Math.max(0.03, (now - a.t) / 1000), vx = (x - a.x) / dt, vy = (y - a.y) / dt; h.speed = Math.hypot(vx, vy);
      if (h.live) { if (h.speed > h.live.speed) { h.live.speed = h.speed; h.live.vx = vx; h.live.vy = vy; } if (h.speed < this.thr * 0.5) { h.live = null; h.end = now; } }
      else if (h.speed > this.thr && now - h.end > 120) { h.live = { hand: i, speed: h.speed, vx, vy }; this.hand = i; this.on(h.live); }
    }
    const [l, r] = this.h; if (!l.live && !r.live && l.up !== r.up) this.hand = l.up ? 0 : 1; // tay nào giơ lên thì vợt theo tay đó
  }
  get cur() { return this.h[this.hand]; }
}
