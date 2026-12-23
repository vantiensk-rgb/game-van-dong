// Mức chơi, đổi làn, sinh bóng/sao/rương và bốc quà của game Né bóng tuyết.
// File thuần logic, không đụng màn hình: chạy và kiểm được bằng Node. Chỉnh độ khó ở MUC.

export const TONG = 75;              // giây một lượt
export const DIEM = { ne: 20, sao: 50, ruong: 100, combo5: 50 };

export const MUC = {
  // di: giây bóng/sao/rương lăn từ xa tới chỗ bé · cach: khoảng giây giữa 2 bóng của cùng một bé
  // canh: bóng tới tỉ lệ đường này thì làn nguy hiểm mới sáng (Dễ sáng ngay từ lúc bóng xuất hiện)
  // sao/ruong: khoảng giây giữa 2 ngôi sao / 2 rương của cùng một bé
  // ham: giây chờ thêm sau khi vật tới rồi mới chấm, cho bé kịp bước (AI + camera có độ trễ)
  de:   { ten: 'Dễ',         di: 4.4, cach: [2.7, 3.5], canh: 0,    sao: [6.5, 9.5],  ruong: [13, 18], ham: 0.24 },
  tb:   { ten: 'Trung bình', di: 3.5, cach: [2.1, 2.8], canh: 0.38, sao: [7.5, 11],   ruong: [15, 20], ham: 0.17 },
  kho:  { ten: 'Khó',        di: 2.8, cach: [1.6, 2.2], canh: 0.64, sao: [8.5, 12.5], ruong: [17, 23], ham: 0.12 }
};
export const THU_TU = ['de', 'tb', 'kho'];
// 3 đợt 25 giây: bóng nhanh dần nhẹ, sinh dày hơn một chút
export function dot(t) {
  return t < 25 ? { so: 1, toc: 1, day: 1 } : t < 50 ? { so: 2, toc: 1.13, day: 0.92 } : { so: 3, toc: 1.27, day: 0.84 };
}
export const thoiGianDi = (M, t) => M.di / dot(t).toc;

// ---- Tiến trình VẼ vật tới chân bé (chỉ hình ảnh, không đổi thời điểm chấm) ----
// p là tiến trình logic: p = 1 lúc vật tới chỗ bé, chấm lúc p ứng với toi + ham.
// Hình vẽ chỉ đi tới P_CHAM (ngay phía trước chân bé) rồi DỪNG ở đó suốt lúc chờ ham,
// cho bé kịp bước mà bóng/sao/rương không lăn đè qua thân. Chấm xong, vật né/trượt mới
// lăn tiếp ra khỏi khung dưới: tăng tốc dần (gần máy quay thì trôi nhanh hơn) tới P_RA.
// Vật chạm/hứng được thì game giữ nguyên ở P_CHAM để vỡ/mở tại điểm chạm, không gọi nhánh sau.
export const P_CHAM = 0.97, P_RA = 1.5;
export function pVe(p, sauCham = null, di = 1) {
  if (sauCham == null || sauCham <= 0) return Math.min(Math.max(p, 0), 1) * P_CHAM;
  const tau = 0.1, quang = sauCham - tau * (1 - Math.exp(-sauCham / tau)); // rời điểm chạm êm, không giật
  return Math.min(P_RA, P_CHAM + 1.9 * quang / Math.max(di, 0.1));
}

// ---- Đổi làn theo vị trí hông ----
// side: độ lệch ngang của bé so với chỗ đứng giữa, tính theo chiều dài thân (dương = sang phải màn hình).
// Vào làn bên khi |side| > VAO, về giữa khi |side| < RA (khoảng trễ chống rung làn), nhảy thẳng
// từ làn trái sang làn phải khi side vượt ngưỡng phía kia.
export const VAO = 0.42, RA = 0.25;
export class NhanLan {
  constructor() { this.reset(); }
  reset() { this.lan = 0; this.x = 0; this.doi = 0; }
  // Trả về làn hiện tại -1/0/1. x là vị trí mượt để vẽ nhân vật trượt giữa các làn.
  feed(side, dt) {
    const truoc = this.lan;
    if (side > VAO) this.lan = 1;
    else if (side < -VAO) this.lan = -1;
    else if (this.lan !== 0 && Math.abs(side) < RA) this.lan = 0;
    if (this.lan !== truoc) this.doi++;
    const k = 1 - Math.exp(-9 * Math.max(0, dt));
    this.x += (this.lan - this.x) * k;
    return this.lan;
  }
}
// side từ số đo của shared/players.js: m.x là vị trí ngang (đã nhân tỉ lệ khung), gocX là chỗ đứng
// giữa của bé lúc đếm ngược (base.x), than là chiều dài thân. Không có mốc thì trả 0.
export const sideTuDo = (m, gocX, than) => (!m || gocX == null || !than) ? 0 : (m.x - gocX) / than;

// ---- Sinh vật: luôn né được ----
// vat: danh sách vật đang tới của MỘT bé, mỗi vật { loai: 'bong'|'sao'|'ruong', lan, toi } với
// toi là giây vật tới chỗ bé. Hai vật coi như tới cùng lúc nếu lệch nhau dưới CUNG_LUC giây.
export const CUNG_LUC = 0.6;
const lanBan = (vat, toi, loai) => new Set(vat.filter(v => v.loai === loai && Math.abs(v.toi - toi) < CUNG_LUC).map(v => v.lan));
// Chọn làn cho bóng mới: không bao giờ cả 3 làn cùng có bóng tới một lúc (luôn còn làn an toàn),
// và không đặt bóng trùng làn-thời điểm với sao/rương (bé không bị buộc chọn mất combo để hứng quà).
// Trả về làn -1/0/1, hoặc null nếu lúc này không đặt được (game hoãn sinh bóng).
export function chonLanBong(vat, toi, rng = Math.random) {
  const bong = lanBan(vat, toi, 'bong'), qua = new Set([...lanBan(vat, toi, 'sao'), ...lanBan(vat, toi, 'ruong')]);
  if (bong.size >= 2) return null;                       // đã 2 làn có bóng: thêm nữa là hết đường né
  const duoc = [-1, 0, 1].filter(l => !bong.has(l) && !qua.has(l));
  return duoc.length ? duoc[Math.floor(rng() * duoc.length)] : null;
}
// Chọn làn cho sao/rương: tránh làn sắp có bóng tới cùng lúc; không trùng làn với vật hứng khác.
export function chonLanVat(vat, toi, rng = Math.random) {
  const bong = lanBan(vat, toi, 'bong'), qua = new Set([...lanBan(vat, toi, 'sao'), ...lanBan(vat, toi, 'ruong')]);
  const duoc = [-1, 0, 1].filter(l => !bong.has(l) && !qua.has(l));
  return duoc.length ? duoc[Math.floor(rng() * duoc.length)] : null;
}
// Lịch sinh vật cho một bé theo mức chơi. buoc(t, vat) trả về danh sách vật cần sinh lúc t
// ({loai, lan, toi}); game giữ danh sách vật đang tới và truyền vào để chọn làn an toàn.
export class SinhVat {
  constructor(M, rng = Math.random) {
    this.M = M; this.rng = rng;
    this.keBong = 1.2; this.keSao = 3.5 + rng() * 2.5; this.keRuong = 6.5 + rng() * 3.5; // rương đầu tới sớm cho bé thấy quà bất ngờ
  }
  khoang([a, b]) { return a + this.rng() * (b - a); }
  buoc(t, vat) {
    const ra = [], dang = [...vat], di = thoiGianDi(this.M, t), toi = t + di;
    const them = (loai, lan) => { const v = { loai, lan, toi }; ra.push(v); dang.push(v); };
    if (t >= this.keBong) {
      const lan = chonLanBong(dang, toi, this.rng);
      if (lan == null) this.keBong = t + 0.45;           // hoãn một chút rồi thử lại, không ép bóng
      else { them('bong', lan); this.keBong = t + this.khoang(this.M.cach) * dot(t).day; }
    }
    if (t >= this.keSao) {
      const lan = chonLanVat(dang, toi, this.rng);
      if (lan == null) this.keSao = t + 0.8;
      else { them('sao', lan); this.keSao = t + this.khoang(this.M.sao); }
    }
    if (t >= this.keRuong) {
      const lan = chonLanVat(dang, toi, this.rng);
      if (lan == null) this.keRuong = t + 1.1;
      else { them('ruong', lan); this.keRuong = t + this.khoang(this.M.ruong); }
    }
    return ra;
  }
}

// ---- Rương quà bí mật: bốc không lặp cho tới khi đủ 6 món ----
export const QUA = [
  { id: 'o-to', ten: 'Ô tô!', cau: 'Ô tô đồ chơi' },
  { id: 'rubik', ten: 'Rubik!', cau: 'Rubik' },
  { id: 'cupcake', ten: 'Cupcake!', cau: 'Bánh cupcake' },
  { id: 'keo-mut', ten: 'Kẹo mút!', cau: 'Kẹo mút' },
  { id: 'gau-bong', ten: 'Gấu bông!', cau: 'Gấu bông' },
  { id: 'ten-lua', ten: 'Tên lửa!', cau: 'Tên lửa đồ chơi' }
];
export class BocQua {
  constructor(rng = Math.random) { this.rng = rng; this.daMo = []; this.xao(); }
  xao() {
    this.con = QUA.map(q => q.id);
    for (let i = this.con.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [this.con[i], this.con[j]] = [this.con[j], this.con[i]]; }
  }
  // Mở một rương: trả về món quà. Hết 6 món thì xáo bộ mới (bộ sưu tập giữ nguyên các món đã có).
  mo() {
    if (!this.con.length) this.xao();
    const id = this.con.pop();
    if (!this.daMo.includes(id)) this.daMo.push(id);
    return QUA.find(q => q.id === id);
  }
}

// ---- Điểm và combo của một bé ----
// Né bóng: +20, combo tăng; combo chạm mốc 5/10/15… thưởng thêm +50. Hứng sao +50, mở rương +100
// (không tính vào combo né). Chạm bóng: mất combo, không trừ điểm.
export class DiemBe {
  constructor() { this.reset(); }
  reset() { this.combo = 0; this.cao = 0; this.ne = 0; this.cham = 0; this.sao = 0; this.ruong = 0; }
  neDuoc() {
    this.ne++; this.combo++; this.cao = Math.max(this.cao, this.combo);
    return DIEM.ne + (this.combo % 5 === 0 ? DIEM.combo5 : 0);
  }
  chamBong() { this.cham++; this.combo = 0; return 0; }
  hungSao() { this.sao++; return DIEM.sao; }
  moRuong() { this.ruong++; return DIEM.ruong; }
}
export function saoCuoi(diem, n) {
  const moc = n === 1 ? [700, 1150, 1600] : [1300, 2100, 2900];
  return diem >= moc[2] ? 3 : diem >= moc[1] ? 2 : 1;
}
