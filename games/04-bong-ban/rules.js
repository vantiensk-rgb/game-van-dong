// Số liệu chỉnh độ khó. Thời gian tính bằng giây.
export const TOTAL = 75;
export const MUC = {
  // vung: tốc độ tay tối thiểu (thân/giây) · manh: tốc độ để đập bóng vàng · som/muon: được vung sớm, muộn bao lâu
  // bay: thời gian bóng bay tới lúc đầu → lúc cuối · rong: bóng lệch xa giữa phần sân tối đa · gio: chỉ cần giơ tay cũng đánh được · huong: hướng vung quyết định hướng bóng
  de: { ten: 'Dễ', vung: 1.2, manh: 0, som: 1, muon: .7, bay: [2.2, 1.95], rong: .25, gio: true },
  tb: { ten: 'Trung bình', vung: 1.5, manh: 0, som: .8, muon: .55, bay: [1.85, 1.55], rong: .35, gio: true },
  kho: { ten: 'Khó', vung: 2.4, manh: 4.2, som: .5, muon: .36, bay: [1.5, 1.1], rong: .75, gio: false, huong: true }
};
export const BAY_DI = .95;       // bóng bay sang bên kia
export const BAY_VANG = 2.15;     // bóng vàng bay bổng, chậm
export const VANG_MOI = 6;        // cứ khoảng 6 quả trúng thì có 1 bóng vàng
export const DIEM = { danh: 10, vang: 50, vangNhe: 20, thang: 20, chuoi: 20 }; // chuoi: thưởng mỗi 5 quả liên tiếp
export const CHAM = 5.9, DUNG = 6.5; // chỗ vợt chạm bóng và chỗ đứng, tính từ lưới
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Đường bóng: A (vợt) → N (nảy trên bàn) → D (chỗ vợt bên kia)
export const NAY = .58;
export function path(s, t, out, h) { // s: cú đánh, t: giờ hiện tại; trả về phần đã bay (0..1, quá 1 là bóng đã qua người)
  const u = (t - s.t0) / s.T, { A, N, D } = s, f = NAY;
  if (u < f) { const k = u / f; out.lerpVectors(A, N, k); out.y += 4 * k * (1 - k) * h[0]; }
  else if (u <= 1) { const k = (u - f) / (1 - f); out.lerpVectors(N, D, k); out.y += 4 * k * (1 - k) * h[1]; }
  else { const d = t - s.t0 - s.T, v = 1 / (s.T * (1 - f)); out.copy(D); out.x += (D.x - N.x) * v * d * .8; out.z += (D.z - N.z) * v * d * .8; out.y = Math.max(.2, D.y + .4 * d - 5 * d * d); }
  return u;
}
export const flight = (t, muc, tt) => { const k = clamp(t / TOTAL, 0, 1), [a, b] = MUC[muc].bay; return (a + (b - a) * k) * (tt ? 1.15 : 1); };
export const aimX = (i, n, muc) => { const r = MUC[muc].rong; return n === 1 ? rnd(-r, r) * 1.9 : (i ? 1 : -1) * 1.15 + rnd(-r, r) * .85; };
