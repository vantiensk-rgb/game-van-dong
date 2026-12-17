// Gán P1/P2 theo vị trí đứng và nhận động tác: đổi làn, nhảy, ngồi.
// Mọi ngưỡng tính theo chiều dài thân (vai→hông) nên bé cao thấp, đứng xa gần đều dùng được.
import { theoKhoa, taoKhoa, vung } from './khoa-nguoi.js';
export const COLORS = ['#2ec4ff', '#ff8a2b'];
const MAC_DINH = { jump: 0.17, duck: 0.38, side: 0.42, grace: 0.18 }; // game truyền ngưỡng riêng theo mức chơi (xem MUC ở game 03)
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export function measure(p, aspect) {
  const s = mid(p[5], p[6]), h = mid(p[11], p[12]);
  const sw = Math.hypot((p[5].x - p[6].x) * aspect, p[5].y - p[6].y);
  return { x: s.x * aspect, cx: (s.x + h.x) / 2, sy: s.y, hy: h.y, torso: Math.max(0.04, Math.abs(h.y - s.y), sw * 0.9), ok: p[5].s > 0.4 && p[6].s > 0.4 };
}

class Player {
  constructor(i, cfg) { this.i = i; this.setLevel(cfg); this.pose = null; this.khoa = this.cho = null; this.daMat = false; this.lastSeen = -1e9; this.m = null; this.reset(); }
  setLevel(cfg) { this.cfg = { ...MAC_DINH, ...cfg }; }
  reset() { this.base = null; this.lane = 0; this.duck = false; this.jumpAt = -1e9; this.duckAt = -1e9; this.armed = true; this.oddSince = 0; this.samples = []; this.jumps = 0; this.ducks = 0; }
  seen(now, ms = 900) { return now - this.lastSeen < ms; }
  get tooClose() { return !!this.m && (this.m.torso > 0.42 || this.m.sy < 0.1); }
  get tooFar() { return !!this.m && this.m.torso < 0.07; }
  feed(p, aspect, now) {
    const m = measure(p, aspect), dt = Math.min(0.3, (now - this.lastSeen) / 1000);
    this.pose = p; this.m = m; this.lastSeen = now;
    this.samples.push({ t: now, m }); while (this.samples[0].t < now - 1500) this.samples.shift();
    const b = this.base; if (!b) return;
    const sUp = (b.sy - m.sy) / b.torso, hUp = (b.hy - m.hy) / b.torso, side = (m.x - b.x) / b.torso, c = this.cfg;
    // Nhảy: cả vai và hông cùng lên (giơ tay chỉ làm vai nhích, không tính)
    const up = Math.min(sUp, hUp + 0.04);
    if (this.armed && up > c.jump && now - this.jumpAt > 450) { this.jumpAt = now; this.armed = false; this.jumps++; }
    if (up < c.jump * 0.55) this.armed = true;
    // Ngồi hoặc cúi thấp
    const down = -sUp;
    if (!this.duck && down > c.duck) { this.duck = true; this.ducks++; } else if (this.duck && down < c.duck * 0.6) this.duck = false;
    if (this.duck) this.duckAt = now;
    // Làn: có khoảng trễ để không nhấp nháy
    const on = c.side, off = c.side * 0.62;
    if (this.lane === 0) { if (side < -on) this.lane = -1; else if (side > on) this.lane = 1; }
    else if (this.lane === -1) { if (side > on) this.lane = 1; else if (side > -off) this.lane = 0; }
    else { if (side < -on) this.lane = -1; else if (side < off) this.lane = 0; }
    // Mốc đứng tự cập nhật từ từ, để bé tiến lùi không làm sai
    if (Math.abs(sUp) < c.jump * 0.8) { b.sy += (m.sy - b.sy) * dt / 1.5; b.hy += (m.hy - b.hy) * dt / 1.5; b.torso += (m.torso - b.torso) * dt / 2.5; this.oddSince = now; }
    else if (now - this.oddSince > 3500) { b.sy = m.sy; b.hy = m.hy; b.torso = m.torso; this.duck = false; this.oddSince = now; }
  }
  still() { // đứng tương đối yên trong ~1 giây
    const s = this.samples; if (s.length < 6 || s.at(-1).t - s[0].t < 900) return false;
    const r = f => Math.max(...s.map(f)) - Math.min(...s.map(f)), T = this.m.torso;
    return r(q => q.m.sy) < T * 0.35 && r(q => q.m.x) < T * 0.6;
  }
  calibrate(now) {
    const s = this.samples; if (!s.length) return false;
    const med = f => { const a = s.map(f).sort((x, y) => x - y); return a[a.length >> 1]; };
    this.base = { x: med(q => q.m.x), sy: med(q => q.m.sy), hy: med(q => q.m.hy), torso: med(q => q.m.torso) };
    if (this.seen(now) || !this.khoa) this.khoa = taoKhoa(this.base); // từ đây chỉ theo đúng bé này
    this.lane = 0; this.duck = false; this.armed = true; this.jumpAt = this.duckAt = -1e9; this.oddSince = now; return true;
  }
}

// Ai gần camera hơn: cổ chân nằm thấp hơn trong hình. Không dùng riêng cỡ người, vì người lớn phía sau có thể to hơn bé
const gan = q => Math.min(1, Math.max(q.p[15].y, q.p[16].y)) + q.m.torso * .5;

export class Players {
  constructor(n, cfgs = []) { this.list = Array.from({ length: n }, (_, i) => new Player(i, cfgs[i])); }
  update(poses, aspect, now) {
    const L = this.list, ps = poses.map(p => ({ p, m: measure(p, aspect) })).filter(q => q.m.ok);
    if (L.every(a => a.khoa)) return theoKhoa(L, ps, aspect, now);
    vung.het = 0; if (!ps.length) return; // đang xếp chỗ: chưa khóa, cho AI thấy hết
    if (L.length === 1) {
      // Giữ đúng người đang chơi: gần vị trí cũ nhất, chưa có thì lấy người gần camera nhất
      const a = L[0]; ps.sort((u, v) => a.seen(now) ? Math.abs(u.m.cx - a.m.cx) - Math.abs(v.m.cx - a.m.cx) : gan(v) - gan(u));
      a.feed(ps[0].p, aspect, now); return;
    }
    if (ps.length >= 2) { // người bên trái là P1, bên phải là P2
      const two = ps.sort((u, v) => gan(v) - gan(u)).slice(0, 2).sort((u, v) => u.m.cx - v.m.cx);
      const bothLeft = two[1].m.cx < 0.42, bothRight = two[0].m.cx > 0.58;
      if (!bothLeft && !bothRight) { L[0].feed(two[0].p, aspect, now); L[1].feed(two[1].p, aspect, now); return; }
      ps.length = 0; ps.push(bothLeft ? two[0] : two[1]);
    }
    L[ps[0].m.cx < 0.5 ? 0 : 1].feed(ps[0].p, aspect, now); // một người: theo nửa màn hình đang đứng
  }
}
