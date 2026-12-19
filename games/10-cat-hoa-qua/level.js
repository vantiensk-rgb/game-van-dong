// Mức chơi, vật lý quả bay, luật cắt/combo/điểm của game Cắt hoa quả.
// File thuần logic, không đụng màn hình: chạy và kiểm được bằng Node. Chỉnh độ khó ở MUC.
//
// Hệ tọa độ chơi: x từ 0 tới RONG (trái → phải, RONG = 16/9), y từ 0 (dưới) tới 1 (trên).
// Mỗi bé một vùng: 1 người cả khung, 2 người mỗi bé một nửa. Tốc độ tay tính bằng "thân người/giây".

export const RONG = 16 / 9, TONG = 75, SO_DOT = 3, DOT_S = TONG / SO_DOT, TRONG_LUC = 1.35;
export const QUA = ['hau', 'cam', 'thom', 'chuoi', 'dua', 'tao']; // dưa hấu, cam, thơm, chuối, dừa, táo
export const MUC = {
  // toc: tốc độ tay tối thiểu để cắt (thân/giây); Dễ gần như chạm là vỡ
  // co: nhân cỡ quả · gap: giây giữa hai lần tung quả (3 đợt) · cum: số quả mỗi lần tung (3 đợt)
  // bay: vận tốc tung lên ban đầu (3 đợt) · ot: khả năng một quả là ớt cay · max: số quả tối đa cùng lúc của một bé
  de:   { ten: 'Dễ',         toc: 0.35, co: 1.28, gap: [1.55, 1.40, 1.25], cum: [1, 1, 2], bay: [1.34, 1.40, 1.46], ot: 0,    max: 4 },
  tb:   { ten: 'Trung bình', toc: 1.60, co: 1.10, gap: [1.28, 1.12, 0.98], cum: [1, 2, 2], bay: [1.42, 1.50, 1.58], ot: 0.10, max: 5 },
  kho:  { ten: 'Khó',        toc: 2.40, co: 1.00, gap: [1.08, 0.92, 0.80], cum: [2, 2, 3], bay: [1.46, 1.54, 1.62], ot: 0.14, max: 6 }
};
export const dot = t => Math.min(SO_DOT - 1, Math.floor(Math.max(0, t) / DOT_S));
export const vung = (n, i) => n === 1 ? { x0: 0, w: RONG } : { x0: i ? RONG / 2 : 0, w: RONG / 2 };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Cỡ quả theo loại (bán kính, đơn vị chiều cao khung). Dưa hấu to nhất, ớt nhỏ hơn để bé tránh được.
export const CO_QUA = { hau: 0.118, cam: 0.092, thom: 0.104, chuoi: 0.096, dua: 0.098, tao: 0.090, ot: 0.078 };

// Một lần tung quả cho một bé. rng: hàm trả 0..1 (truyền vào để kiểm thử được).
// Trả về danh sách quả mới {loai, x, y, vx, vy, r, quay} trong tọa độ chơi.
export function tungQua(M, k, v, rng = Math.random) {
  const so = M.cum[k], ra = [];
  for (let j = 0; j < so; j++) {
    const ot = M.ot > 0 && rng() < M.ot;
    const loai = ot ? 'ot' : QUA[Math.floor(rng() * QUA.length) % QUA.length];
    const le = 0.16; // chừa mép vùng, quả không bay sát vạch chia hai bé
    const x = v.x0 + v.w * (le + rng() * (1 - 2 * le));
    const tam = v.x0 + v.w / 2;
    ra.push({
      loai, ot, x, y: -0.10,
      vx: (tam - x) * (0.10 + rng() * 0.22) + (rng() - 0.5) * 0.10, // hơi hướng vào giữa vùng của bé
      vy: M.bay[k] * (0.94 + rng() * 0.12),
      r: CO_QUA[loai] * M.co,
      quay: (rng() - 0.5) * 3.2, goc: rng() * Math.PI * 2
    });
  }
  return ra;
}

// Quả bay theo parabol. Trả về false khi quả đã rơi khỏi khung (trượt, không trừ điểm).
export function buocQua(q, dt) {
  q.vy -= TRONG_LUC * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.goc += q.quay * dt;
  return q.y > -0.16 || q.vy > 0;
}

// Đoạn vệt tay a→b có quét qua quả (tâm c, bán kính r) không, và tay có đủ nhanh không.
// Dễ (toc thấp) thì chạm nhẹ cũng cắt; Trung bình/Khó phải vung rõ.
export function catDuoc(a, b, c, r, toc, nguong) {
  if (toc < nguong) return false;
  const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
  const u = L2 ? clamp(((c.x - a.x) * dx + (c.y - a.y) * dy) / L2, 0, 1) : 0;
  const px = a.x + dx * u - c.x, py = a.y + dy * u - c.y;
  return px * px + py * py <= r * r;
}

// Combo đội: cắt quả trong vòng 1 giây sau quả trước (hoặc cùng một đường vung) thì chuỗi tăng.
// Điểm một quả theo chuỗi hiện tại. Cắt trúng ớt: chuỗi về 0, không trừ điểm, không thua.
export const COMBO_CUA = 1.0;
export function diemQua(chuoi) { return 100 + (chuoi >= 3 ? 50 : 0) + (chuoi >= 6 ? 100 : 0); }
export class Combo {
  constructor() { this.chuoi = 0; this.cao = 0; this.luc = -1e9; }
  cat(t) { // trả về {chuoi, diem, moc} — moc: vừa chạm mốc combo 3/6/9... để đọc tiếng
    this.chuoi = t - this.luc <= COMBO_CUA ? this.chuoi + 1 : 1;
    this.luc = t; this.cao = Math.max(this.cao, this.chuoi);
    return { chuoi: this.chuoi, diem: diemQua(this.chuoi), moc: this.chuoi >= 3 && this.chuoi % 3 === 0 };
  }
  ot() { this.chuoi = 0; this.luc = -1e9; }
  hetHan(t) { if (this.chuoi && t - this.luc > COMBO_CUA) this.chuoi = 0; return this.chuoi; }
}

// Sao cuối lượt theo điểm đội (1 người ngưỡng thấp hơn). Chỉ để khen, không có thua.
export function sao(diem, n) {
  const moc = n === 1 ? [2000, 4000, 6000] : [3500, 6500, 9500];
  return diem >= moc[2] ? 3 : diem >= moc[1] ? 2 : diem >= moc[0] ? 1 : 1;
}
