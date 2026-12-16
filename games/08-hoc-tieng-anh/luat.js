// Luật chơi, chọn câu hỏi và tiến độ. Không đụng tới màn hình nên kiểm thử riêng được.
// so: số đáp án, giu: giây giữ tay trên đáp án, chu: giây giữ trên chữ cái, hinh: có hiện hình,
// mo: hiện chữ mờ trong ô, san: số chữ cho sẵn, thua: số chữ thừa
export const MUC = {
  de: { ten: 'Dễ', so: 2, giu: .9, chu: .65, hinh: true, mo: true, san: 0, thua: 0 },
  tb: { ten: 'Trung bình', so: 3, giu: .8, chu: .6, hinh: true, mo: false, san: 1, thua: 0 },
  kho: { ten: 'Khó', so: 4, giu: .7, chu: .5, hinh: false, mo: false, san: 0, thua: 1 }
};
export const KIEU = { chon: 'Chọn đáp án', xep: 'Xếp chữ' };
export const LUOT = 90, DAI_NHAT = 6, THUOC = 2, CAN = 4, NHAC = 7; // giây mỗi lượt; từ dài nhất cho Xếp chữ; đúng ở mấy lượt là thuộc; cần mấy từ thuộc để mở nhóm; mấy giây thì đọc lại
export const NHAY = 2.6; // sau khi đúng: thời gian đọc từ và cho bé nhảy
const tron = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- tiến độ: { mo: số nhóm đã mở, dung: { từ: số lượt đã đúng ngay lần đầu } } ----
export const tienDo = (cd, td) => ({ mo: Math.min(cd.nhom.length, Math.max(1, td?.mo || 1)), dung: { ...(td?.dung || {}) } });
export const soThuoc = (cd, td) => cd.nhom.flat().filter(t => (td.dung[t.en] || 0) >= THUOC).length;
// dungNgay: tập từ đúng ngay lần đầu ở lượt này (mỗi lượt chỉ tính 1). Trả về tiến độ mới và có mở nhóm không
export function ghiTienDo(cd, td, dungNgay) {
  const n = tienDo(cd, td); for (const en of new Set(dungNgay)) n.dung[en] = (n.dung[en] || 0) + 1;
  const g = cd.nhom[n.mo - 1], du = g.filter(t => (n.dung[t.en] || 0) >= THUOC).length >= Math.min(CAN, g.length), moi = du && n.mo < cd.nhom.length; if (moi) n.mo++;
  return { td: n, moi };
}

// ---- bộ câu hỏi của một bé trong một lượt ----
export class BoCau {
  constructor(cd, td, kieu, r = Math.random) {
    this.cd = cd; this.r = r; this.kieu = kieu; this.td = td; const hop = t => kieu === 'chon' || t.en.length <= DAI_NHAT, nh = cd.nhom.slice(0, td.mo).map(g => g.filter(hop));
    while (nh.length > 1 && !nh.at(-1).length) nh.pop(); // nhóm toàn từ dài (nhóm 8) không có bài xếp chữ
    this.moi = nh.at(-1); this.cu = nh.slice(0, -1).flat(); this.dem = {}; this.sai = {}; this.gan = [];
  }
  tiep() { // nhóm mới ra trước, xen từ cũ; từ sai hay gặp lại, từ vừa hỏi thì chờ
    const { r, dem } = this, chua = this.moi.filter(t => !dem[t.en]), ds = [...this.moi, ...this.cu], cho = ds.length > 3 ? this.gan.slice(-2) : this.gan.slice(-1);
    let t; if (chua.length && (!this.cu.length || r() < .7)) t = chua[r() * chua.length | 0];
    else { const w = ds.map(q => cho.includes(q.en) ? 0 : (this.moi.includes(q) ? 2.2 : 1) * (this.sai[q.en] ? 3 : 1) / (1 + 1.6 * (dem[q.en] || 0)) / (1 + .4 * (this.td.dung[q.en] || 0))); let x = r() * w.reduce((a, b) => a + b, 0); t = ds[w.findIndex(v => (x -= v) < 0)] || ds[0]; }
    dem[t.en] = (dem[t.en] || 0) + 1; this.gan.push(t.en); return t;
  }
  dapAn(t, M) { // đáp án sai cùng chủ đề; mức Khó lấy từ trông gần giống
    const cung = this.cd.nhom.slice(0, this.td.mo).flat().filter(q => q !== t), kho = M.so >= 4, ds = tron(kho ? this.cd.nhom.flat().filter(q => q !== t) : cung, this.r);
    if (kho) ds.sort((a, b) => giong(b.en, t.en) - giong(a.en, t.en)); return tron([t, ...ds.slice(0, M.so - 1)], this.r);
  }
  chuCai(t, M) { // các chữ phải chạm, đã xáo trộn, không để trùng đúng thứ tự
    const tu = t.en.toUpperCase(), can = [...tu.slice(M.san)], them = []; while (them.length < M.thua) { const c = 'ABCDEFGHIKLMNOPRSTUY'[this.r() * 20 | 0]; if (!tu.includes(c)) them.push(c); }
    let a; for (let k = 0; k < 20; k++) { a = tron([...can, ...them], this.r); if (a.slice(0, can.length).join('') !== can.join('')) break; } return a;
  }
}
const giong = (a, b) => (a[0] === b[0] ? 2 : 0) + (a.length === b.length ? 1 : 0) + (a.at(-1) === b.at(-1) ? .5 : 0);
export const saoLuot = (ngay, tong) => !tong ? 1 : ngay / tong >= .75 ? 3 : ngay / tong >= .45 ? 2 : 1;
