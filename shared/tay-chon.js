// Con trỏ bàn tay riêng cho từng bé trong lúc chơi: đưa tay vào ô, giữ yên một lúc là chọn. (Menu dùng hand-ui.js)
// Vị trí tính theo tay so với vai như hand-ui.js, trải trong vùng của bé (cả khung hoặc nửa khung).
import { measure } from './players.js';
export class TayChon {
  // vung: {x, w} theo phần của khung (0–1). el: thẻ con trỏ, có <i> là vòng chạy
  constructor(el, vung) { this.el = el; this.v = vung; this.o = []; this.cur = { x: .5, y: .8 }; this.dich = null; this.luc = -1e9; this.tay = 0; this.tren = null; this.tu = 0; this.roi = 0; this.khoa = null; this.hien = false; }
  feed(p, aspect, now) {
    const m = measure(p, aspect); if (!m.ok) return; let best = null;
    for (const w of [9, 10]) {
      if (p[w].s < .4) continue; const dx = (p[w].x * aspect - m.x) / m.torso, dy = (p[w].y - m.sy) / m.torso; if (dy > .62) continue; // tay đang buông
      const d = -dy + (this.tay === w ? .18 : 0); if (!best || d > best.d) best = { d, w, x: .5 + dx / 2.7, y: .78 + dy * .52 };
    }
    if (best) { this.tay = best.w; this.dich = { x: Math.min(.98, Math.max(.02, best.x)), y: Math.min(.97, Math.max(.04, best.y)) }; this.luc = now; }
  }
  // ds: [{x, y, w, h, giu, el, chon()}], x y w h theo phần của vùng. Ô nằm sẵn dưới tay lúc hiện ra bị khóa tới khi tay rời đi hoặc hết 1,2 giây
  dat(ds, now) { this.bo(); this.o = ds; this.khoa = ds.find(o => this.trong(o)) || null; this.het = now + 1200; }
  bo() { this.tren?.el.classList.remove('giu'); this.el.classList.remove('giu'); this.tren = null; this.o = []; this.vong(0); }
  trong(o, n = 1.12) { return Math.abs(this.cur.x - o.x) < o.w / 2 * n && Math.abs(this.cur.y - o.y) < o.h / 2 * n; }
  vong(k) { if (k !== this.k) { this.k = k; this.el.style.setProperty('--k', k.toFixed(3)); } }
  tick(now, dt, W, H) {
    const thay = this.dich && now - this.luc < 400; if (thay !== this.hien) { this.hien = thay; this.el.classList.toggle('on', !!thay); }
    if (!thay) { if (this.tren) { this.tren.el.classList.remove('giu'); this.tren = null; } this.vong(0); return; }
    const q = 1 - Math.exp(-15 * dt); this.cur.x += (this.dich.x - this.cur.x) * q; this.cur.y += (this.dich.y - this.cur.y) * q;
    this.el.style.transform = `translate(${((this.v.x + this.cur.x * this.v.w) * W).toFixed(1)}px,${(this.cur.y * H).toFixed(1)}px)`;
    let o = this.tren && !this.tren.tat && this.trong(this.tren, 1.25) ? this.tren : null; // rung nhẹ vẫn tính là còn trên ô
    if (!o) for (const c of this.o) if (!c.tat && this.trong(c)) { const d = Math.hypot(c.x - this.cur.x, c.y - this.cur.y); if (!o || d < o.d) { c.d = d; o = c; } }
    if (this.khoa) { if (now > this.het || !this.trong(this.khoa, 1.25)) this.khoa = null; else if (o === this.khoa) o = null; }
    if (o !== this.tren) { if (!o && now - (this.roi ||= now) < 160) return; this.tren?.el.classList.remove('giu'); this.tren = o; this.tu = now; o?.el.classList.add('giu'); this.el.classList.toggle('giu', !!o); } // .giu trên con trỏ: vẽ mờ tay để không che chữ
    this.roi = 0; const k = o ? Math.min(1, (now - this.tu) / (o.giu * 1000)) : 0; this.vong(k); if (k >= 1) { o.el.classList.remove('giu'); this.tren = null; this.khoa = o; this.het = now + 1e9; this.vong(0); this.el.classList.remove('giu'); o.chon(); }
  }
}
