// Mức chơi, chu kỳ đèn, nhận bước chạy và độ động đậy của game Đèn xanh đèn đỏ.
// File thuần logic, không đụng màn hình: chạy và kiểm được bằng Node. Chỉnh độ khó ở MUC.
//
// Mẫu tư thế (mau) do mauTuPose() tạo: mọi tọa độ tính theo chiều dài thân (vai→hông),
// gốc ở giữa hai hông, x nhân tỉ lệ khung camera. Bé cao thấp, đứng xa gần dùng chung ngưỡng.

export const TONG = 80;   // giây một lượt
export const DICH = 45;   // mét từ vạch xuất phát tới rương sao

export const MUC = {
  // xanh/do: khoảng giây của đèn xanh/đỏ (ngẫu nhiên trong khoảng, ngắn dần về cuối lượt)
  // vang: giây đèn vàng báo trước (chỉ Dễ) · ham: giây hãm phanh sau khi đèn đỏ mới bắt đầu chấm đứng im
  // nguong: độ xê dịch (theo thân) vượt quá là tính động đậy · buoc: mét tiến mỗi bước chạy
  // nangGoi: gối nâng cao hơn mốc này (theo thân, âm = dưới hông) thì tính một bước
  // dong: Dễ tính cả cử động mạnh (nhún/vung tay) thành bước, theo năng lượng chuyển động thân/giây
  de:   { ten: 'Dễ',         xanh: [4.5, 6.0], vang: 1.0, do: [2.2, 3.0], ham: 0.80, nguong: 0.20, buoc: 0.62, nangGoi: -0.38, dong: 1.1 },
  tb:   { ten: 'Trung bình', xanh: [3.5, 5.0], vang: 0,   do: [2.5, 3.5], ham: 0.70, nguong: 0.14, buoc: 0.60, nangGoi: -0.42, dong: 0 },
  kho:  { ten: 'Khó',        xanh: [2.6, 4.0], vang: 0,   do: [2.8, 4.0], ham: 0.35, nguong: 0.08, buoc: 0.58, nangGoi: -0.45, dong: 0 }
};
export const THU_TU = ['de', 'tb', 'kho'];
// Hai bé khác mức: đèn chung theo bạn mức thấp hơn (đèn xanh dài hơn, có đèn vàng nếu một bạn Dễ),
// còn hãm phanh/ngưỡng/bước tính riêng từng bé. Giống bài học 21 của game Chạy.
export const mucChung = ages => MUC[ages.slice().sort((a, b) => THU_TU.indexOf(a) - THU_TU.indexOf(b))[0]];

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// Về cuối lượt đèn chuyển nhanh hơn: thời lượng nhân 1 → 0,75
export const nhanhDan = t => 1 - 0.25 * clamp(t / TONG, 0, 1);

// Chu kỳ đèn: xanh → (vàng) → đỏ → xanh… buoc(dt, t) trả về đèn mới khi vừa chuyển, không thì null.
export class Den {
  constructor(M, rng = Math.random) { this.M = M; this.rng = rng; this.den = 'xanh'; this.con = this.keo('xanh', 0); this.soDo = 0; }
  keo(den, t) {
    const M = this.M;
    if (den === 'vang') return M.vang;
    const [a, b] = den === 'xanh' ? M.xanh : M.do;
    return (a + this.rng() * (b - a)) * nhanhDan(t);
  }
  buoc(dt, t) {
    this.con -= dt;
    if (this.con > 0) return null;
    const truoc = this.den;
    this.den = truoc === 'xanh' ? (this.M.vang > 0 ? 'vang' : 'do') : truoc === 'vang' ? 'do' : 'xanh';
    if (this.den === 'do') this.soDo++;
    this.con = this.keo(this.den, t);
    return this.den;
  }
}

// Mẫu tư thế từ 17 điểm COCO + số đo thân của shared/players.js (m: x, sy, hy, torso, cx).
// diem: {0 mũi, 5/6 vai, 9/10 cổ tay, 11/12 hông} theo thân; goiCao: độ cao gối so với hông theo thân
// (đứng thẳng khoảng -0,85; nâng gối lên gần ngang hông khoảng -0,1). thayChan: thấy rõ gối + cổ chân.
export function mauTuPose(p, aspect, m) {
  if (!p || !m) return null;
  const hx = (p[11].x + p[12].x) / 2, hy = (p[11].y + p[12].y) / 2, T = m.torso;
  const diem = {};
  for (const k of [0, 5, 6, 9, 10, 11, 12]) diem[k] = [(p[k].x - hx) * aspect / T, (p[k].y - hy) / T];
  const goiCao = [13, 14].map(k => (hy - p[k].y) / T);
  const thayChan = [13, 14, 15, 16].every(k => p[k].s > 0.35 && p[k].y < 0.985);
  return { diem, goiCao, thayChan };
}

// Nhận bước chạy tại chỗ: mỗi chân nâng gối qua mốc rồi hạ xuống mới tính bước tiếp theo của chân đó.
// Mức Dễ (M.dong > 0): nhún/vung tay mạnh cũng tính bước, cách nhau tối thiểu 0,38 giây.
export class NhanBuoc {
  constructor() { this.reset(); }
  reset() { this.san = [true, true]; this.truoc = null; this.lucTruoc = -1e9; this.buocDongLuc = -1e9; this.toc = 0; }
  // Trả về số bước vừa tính (0, 1 hoặc 2). t: giây trong lượt (hoặc đồng hồ chung của game).
  feed(mau, t, M) {
    if (!mau) return 0;
    let buoc = 0;
    for (let k = 0; k < 2; k++) {
      const cao = mau.goiCao[k];
      if (this.san[k] && cao > M.nangGoi) { this.san[k] = false; buoc++; }
      else if (!this.san[k] && cao < M.nangGoi - 0.28) this.san[k] = true;
    }
    // Năng lượng chuyển động của tay + đầu (theo thân/giây): cho mức Dễ và để hiện m/s
    if (this.truoc && t > this.lucTruoc) {
      const dt = t - this.lucTruoc;
      let e = 0;
      for (const k of [0, 9, 10]) {
        const a = this.truoc.diem[k], b = mau.diem[k];
        e += Math.hypot(b[0] - a[0], b[1] - a[1]) / dt;
      }
      this.toc = this.toc * 0.6 + (e / 3) * 0.4;
      if (M.dong > 0 && !buoc && e / 3 > M.dong && t - this.buocDongLuc > 0.38) { buoc = 1; this.buocDongLuc = t; }
    }
    this.truoc = mau; this.lucTruoc = t;
    return buoc;
  }
}

// Độ động đậy so với mốc đóng băng (mau lúc bắt đầu chấm, sau thời gian hãm): xê dịch lớn nhất
// của mũi/vai/cổ tay/hông theo thân, cổ tay nhẹ cân hơn vì tay buông hay lắc. Trừ hao rung tự
// nhiên nằm ở ngưỡng từng mức (M.nguong), không trừ ở đây để kiểm thử rõ ràng.
const TRONG_SO = { 0: 1, 5: 0.9, 6: 0.9, 9: 0.75, 10: 0.75, 11: 1, 12: 1 };
export function doDongDay(moc, mau) {
  if (!moc || !mau) return 0;
  let lon = 0;
  for (const k in TRONG_SO) {
    const a = moc.diem[k], b = mau.diem[k];
    lon = Math.max(lon, Math.hypot(b[0] - a[0], b[1] - a[1]) * TRONG_SO[k]);
  }
  return lon;
}

// Điểm đội: mỗi mét tiến +10, mỗi lần đứng im giỏi +150 và sao tượng đá, chuỗi đứng im giỏi
// liên tiếp từ 3 lần thêm +50 mỗi lần. Động đậy ở Trung bình/Khó: lùi 1,2 m, mất chuỗi, không trừ điểm.
export const LUI = 0.6;
export function diemDungIm(chuoi) { return 150 + (chuoi >= 3 ? 50 : 0); }
export function saoCuoi(diem, veDich, n) {
  const moc = n === 1 ? [650, 950, 1250] : [1100, 1600, 2100];
  return veDich ? 3 : diem >= moc[2] ? 3 : diem >= moc[1] ? 2 : 1;
}
export const conLai = xa => Math.max(0, DICH - xa);
export const tienDo = xa => clamp(xa / DICH, 0, 1);
