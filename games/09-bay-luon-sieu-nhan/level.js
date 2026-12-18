// Mức chơi, cách đọc động tác và cách xếp vòng. Chỉnh độ khó ở MUC.
export const MUC = {
  // v: tốc độ bay 3 chặng (đơn vị cảnh/giây) · gap: số giây giữa hai vòng · R: cỡ vòng · trung: được lệch tới đâu (theo bán kính vòng)
  // hut: vòng tự hút nhân vật · haiTang: chỉ 2 độ cao (bay thấp / giơ tay bay cao) · giong: khả năng có mây giông mỗi chặng · lac: vòng lắc ngang
  // goc: nghiêng vai bao nhiêu độ là lượn hết cỡ · buoc: bước ngang bao nhiêu (theo chiều dài thân) là lượn hết cỡ · tang: số vòng liên tiếp để lên 1 nấc tốc độ
  de: { ten: 'Dễ', v: [7, 7.5, 8], gap: [2.7, 2.5, 2.3], R: 1.35, trung: 1.05, hut: .4, haiTang: true, giong: [0, 0, 0], lac: [0, 0, 0], goc: 12, buoc: .7, tang: 3, nhan: [1, 1.1, 1.2] },
  tb: { ten: 'Trung bình', v: [8.5, 9.5, 10.5], gap: [2.3, 2.1, 1.9], R: 1.12, trung: .95, hut: .12, haiTang: false, giong: [0, .3, .35], lac: [0, 0, 0], goc: 16, buoc: .9, tang: 3, nhan: [1, 1.15, 1.3] },
  kho: { ten: 'Khó', v: [10, 11.5, 13], gap: [1.9, 1.7, 1.5], R: .92, trung: .88, hut: 0, haiTang: false, giong: [0, .35, .45], lac: [0, .3, .6], goc: 18, buoc: 1, tang: 3, nhan: [1, 1.15, 1.3] }
};
export const SO_CHANG = 3, CHANG_S = 25, NGHI_S = 3, TONG = SO_CHANG * CHANG_S + (SO_CHANG - 1) * NGHI_S, XA = 42; // XA: vòng hiện ra ở cách bao xa
// Thời gian t (giây chơi) thuộc chặng nào, có đang nghỉ giữa chặng không
export function chang(t) { const k = Math.min(SO_CHANG - 1, Math.floor(t / (CHANG_S + NGHI_S))), e = t - k * (CHANG_S + NGHI_S); return { k, nghi: e >= CHANG_S && k < SO_CHANG - 1, e, het: k * (CHANG_S + NGHI_S) + CHANG_S }; }

// Vùng bay của từng bạn: tâm x, nửa bề ngang. Độ cao: giữa, lên được, xuống được
export const vung = (n, i) => n === 1 ? { cx: 0, xm: 3 } : { cx: i ? 2.3 : -2.3, xm: 1.7 };
export const Y = { giua: .25, len: 1.35, xuong: 1.15, thap: 0, cao: 1.35 };

const clamp = (x, a = -1, b = 1) => Math.min(b, Math.max(a, x)), med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] ?? 0; };
// Đọc động tác: nghiêng vai + bước ngang → lượn (L từ -1 trái tới 1 phải, theo màn hình); cổ tay so với vai → bay lên xuống (A từ -1 tới 1)
export class DieuKhien {
  constructor() { this.L = 0; this.A = 0; this.cao = false; this.goc = []; this.goc0 = 0; this.x0 = null; this.dang = 0; this.thay = 0; }
  // Có đang dang hai tay ngang như cánh không (dùng để cất cánh)
  dangCanh(p, m, aspect) {
    if (p[9].s < .3 || p[10].s < .3) return false;
    const [a, b] = p[9].x < p[10].x ? [p[9], p[10]] : [p[10], p[9]], dx = w => (w.x * aspect - m.x) / m.torso, dy = w => (m.sy - w.y) / m.torso;
    return dx(a) < -.95 && dx(b) > .95 && Math.abs(dy(a)) < .55 && Math.abs(dy(b)) < .55;
  }
  gocVai(p, aspect) { const [a, b] = p[5].x < p[6].x ? [p[5], p[6]] : [p[6], p[5]]; return Math.atan2(a.y - b.y, (b.x - a.x) * aspect) * 180 / Math.PI; } // dương: vai bên trái màn hình thấp hơn
  mau(p, aspect) { this.goc.push(this.gocVai(p, aspect)); if (this.goc.length > 30) this.goc.shift(); }
  layMoc(base) { this.goc0 = med(this.goc); this.x0 = base?.x ?? null; this.L = this.A = 0; this.cao = false; }
  feed(p, m, aspect, M) {
    const g = this.gocVai(p, aspect) - this.goc0, sh = this.x0 == null ? 0 : (m.x - this.x0) / m.torso;
    let L = clamp(-g / M.goc + sh / M.buoc); if (Math.abs(L) < .08) L = 0; this.L += (L - this.L) * .45;
    const ws = [9, 10].filter(k => p[k].s > .3); this.thay = ws.length;
    if (ws.length) {
      const dy = ws.reduce((s, k) => s + (m.sy - p[k].y) / m.torso, 0) / ws.length; let A = clamp(dy / .6); if (Math.abs(A) < .12) A = 0; this.A += (A - this.A) * .45; this.dy = dy;
      if (!this.cao && dy > .38) this.cao = true; else if (this.cao && dy < .2) this.cao = false; // mức Dễ: giơ tay rõ mới bay cao, có khoảng trễ
    }
  }
}

const rnd = (a, b) => a + Math.random() * (b - a);
// Vòng kế tiếp cho một bạn. R: lượt của bạn đó (giữ vòng trước), M: mức, k: chặng
export function vongMoi(R, M, k, so) {
  const { xm } = R.vung, xr = xm * .85, dau = so < 3; let x, y;
  if (M.haiTang) { x = dau ? 0 : clamp(R.px + rnd(-1.6, 1.6), -xr, xr); y = !dau && Math.random() < .35 ? Y.cao : Y.thap; }
  else {
    const bx = M === MUC.kho ? 2.6 : 2, by = M === MUC.kho ? 1.6 : 1.2;
    x = dau ? rnd(-.5, .5) : clamp(R.px + rnd(-bx, bx), -xr, xr); y = dau ? Y.giua : clamp(R.py + rnd(-by, by), Y.giua - Y.xuong * .8, Y.giua + Y.len * .9); y += (Y.giua - y) * .3; // kéo về giữa: đỡ mỏi tay
    if (Math.abs(x - R.px) < .4 && Math.abs(y - R.py) < .3) x = clamp(x + (x > 0 ? -1 : 1) * .9, -xr, xr); // cho bé phải động đậy
  }
  return { x, y, lac: Math.random() < M.lac[k] ? rnd(.4, .7) * (Math.random() < .5 ? -1 : 1) : 0 };
}
