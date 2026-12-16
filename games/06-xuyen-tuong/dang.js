// Dáng mẫu, hình dáng trên tường, đọc dáng của bé từ 17 điểm COCO và chấm điểm. Không vẽ gì ở đây, chạy được bằng Node để kiểm.
// Góc tính bằng độ từ phương thẳng xuống, dương là ra ngoài (trái của bé là bên trái màn hình vì hình đã lật gương).
const RAD = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), CHAN = [4, 2, 4, 2], XOM = [72, -4, 72, -4];
// a: [tay trái trên, dưới, tay phải trên, dưới] · l: [đùi trái, cẳng trái, đùi phải, cẳng phải]
// chan: cách chấm từng chân – dung (đứng thẳng), dang (dang rộng), tuDo (không ngồi là được), xom (ngồi), co (co lên), da (đá ngang)
const D = (ten, cau, a, l = CHAN, chan = ['dung', 'dung']) => ({ ten, cau, a, l, chan });
export const DANG = {
  thang: D('Đứng thẳng', 'Đứng thẳng', [14, 8, 14, 8]),
  ngang: D('Dang ngang tay', 'Dang hai tay ra', [90, 90, 90, 90]),
  y: D('Giơ hai tay', 'Giơ hai tay lên', [138, 146, 138, 146]),
  mot: D('Giơ một tay', 'Giơ một tay lên', [140, 150, 14, 8]),
  sao: D('Ngôi sao', 'Làm ngôi sao', [118, 118, 118, 118], [30, 30, 30, 30], ['dang', 'dang']),
  xom: D('Ngồi xổm', 'Ngồi xuống', [24, 14, 24, 14], XOM, ['xom', 'xom']),
  hong: D('Chống hông', 'Chống hông', [58, -42, 58, -42], [14, 10, 14, 10], ['tuDo', 'tuDo']),
  L: D('Một lên một ngang', 'Một tay lên, một tay ngang', [90, 90, 140, 150]),
  chan: D('Đứng một chân', 'Đứng một chân', [90, 90, 90, 90], [3, 2, 58, -34], ['dung', 'co']),
  luc: D('Lực sĩ', 'Gồng tay lên', [80, 165, 80, 165], [16, 12, 16, 12], ['tuDo', 'tuDo']),
  da: D('Đá chân sang bên', 'Đá chân sang bên', [90, 90, 90, 90], [2, 2, 52, 52], ['dung', 'da']),
  xomtay: D('Ngồi giơ tay', 'Ngồi xuống, giơ tay lên', [138, 148, 138, 148], XOM, ['xom', 'xom'])
};
export const LECH = ['mot', 'L', 'chan', 'da']; // dáng hai bên khác nhau, lật được trái phải
export const lat = p => ({ ...p, a: [...p.a.slice(2), ...p.a.slice(0, 2)], l: [...p.l.slice(2), ...p.l.slice(0, 2)], chan: [p.chan[1], p.chan[0]] });

// ---- khung xương mẫu: thân .72, vai rộng .54, tay .43+.42, chân .56+.54 ----
export const CO = { tay: [.43, .42], chan: [.56, .54], vai: .27, hong: .13, than: .72, dau: 1.14, goc: .1 };
export function fk(p) {
  const J = {}, d = (s, g, l, o) => [o[0] + s * Math.sin(g * RAD) * l, o[1] - Math.cos(g * RAD) * l];
  [-1, 1].forEach((s, i) => { const v = [s * CO.vai, CO.than], k = d(s, p.a[i * 2], CO.tay[0], v), c = d(s, p.a[i * 2 + 1], CO.tay[1], k), h = [s * CO.hong, 0], g = d(s, p.l[i * 2], CO.chan[0], h), m = d(s, p.l[i * 2 + 1], CO.chan[1], g); Object.assign(J, { ['v' + i]: v, ['k' + i]: k, ['c' + i]: c, ['h' + i]: h, ['g' + i]: g, ['m' + i]: m }); });
  J.co = [0, .8]; J.dau = [0, CO.dau]; const y0 = CO.goc - Math.min(J.m0[1], J.m1[1]); for (const k in J) J[k][1] += y0; return J;
}
export const CHI = [['v0', 'k0', 'c0'], ['v1', 'k1', 'c1'], ['h0', 'g0', 'm0'], ['h1', 'g1', 'm1']];

// ---- mức chơi ----
// toi: giây tường chạy tới · du/hong: lệch bao nhiêu độ thì được trọn điểm / 0 điểm · dat/kem: điểm trung bình và chi kém nhất để qua · tot: khớp rất tốt · som: tính cả dáng đúng trước đó bao lâu
export const MUC = {
  de: { ten: 'Dễ', toi: 6, so: [6, 6, 6], du: 28, hong: 54, dat: .55, kem: .3, tot: .8, som: .9, dang: ['thang', 'ngang', 'y', 'mot'], mau: true },
  tb: { ten: 'Trung bình', toi: 5, so: [7, 7, 6], du: 24, hong: 48, dat: .6, kem: .32, tot: .82, som: .65, dang: ['ngang', 'y', 'mot', 'sao', 'xom', 'hong', 'L'] },
  kho: { ten: 'Khó', toi: 4, so: [8, 7, 7], du: 20, hong: 42, dat: .64, kem: .38, tot: .85, som: .45, dang: ['mot', 'sao', 'xom', 'hong', 'L', 'chan', 'luc', 'da', 'xomtay'] }
};
export const DEM = 3, QUA = 1.15, NGHI = 10, TRE = .12; // TRE: chờ thêm sau khi tường chạm, bù độ trễ camera và AI
export const DIEM = { tot: 100, dat: 60, vo: 10, chuoi: 20 };
// Không cần chân: dáng chấm được khi camera chỉ thấy từ hông lên
const CAN_CHAN = ['sao', 'xom', 'chan', 'da', 'xomtay'];
// Xếp bài: danh sách {ten, p} cho từng bạn. Cùng mức thì cùng dáng, hai bạn đối xứng nhau: tay ngang, chân đá luôn hướng ra ngoài.
export function xepBai(mucs, so, khongChan = [], rnd = Math.random) {
  const chon = (k, boChan) => { const q = [], g = MUC[k].dang.filter(x => !(boChan && CAN_CHAN.includes(x))); let tui = []; const tong = so; while (q.length < tong) { if (!tui.length) { tui = [...g].sort(() => rnd() - .5); if (tui.at(-1) === q.at(-1) && tui.length > 1) tui.unshift(tui.pop()); } q.push(tui.pop()); } if (k === 'de') { const i = q.indexOf('ngang'); if (i > 0) { q[i] = q[0]; q[0] = 'ngang'; for (let j = 1; j < q.length - 1; j++) if (q[j] === q[j - 1]) [q[j], q[j + 1]] = [q[j + 1], q[j]]; } } return q; };
  const ten = []; mucs.forEach((k, i) => { ten[i] = i && mucs[0] === k && !!khongChan[0] === !!khongChan[i] ? ten[0] : chon(k, khongChan[i]); });
  const huong = Array.from({ length: so }, () => rnd() < .5);
  return ten.map((L, i) => L.map((t, j) => {
    const p = DANG[t], lech = LECH.includes(t); if (!lech) return { t, p };
    if (mucs.length === 1) return { t, p: huong[j] ? lat(p) : p };
    const ngoaiTrai = t === 'L' ? p : lat(p); return { t, p: i ? lat(ngoaiTrai) : ngoaiTrai }; // 2 bạn: phần vươn ra luôn ở phía ngoài
  }));
}

// ---- đọc dáng ----
const goc = (s, a, b, A) => Math.atan2(s * (b.x - a.x) * A, b.y - a.y) / RAD, dai = (a, b, A) => Math.hypot((b.x - a.x) * A, b.y - a.y), lech = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const diem = (x, du, hong) => clamp((hong - x) / (hong - du)); // x nhỏ là tốt
const cao = (x, hong, du) => clamp((x - hong) / (du - hong)); // x lớn là tốt
export class DoDang {
  constructor() { this.goc = null; this.cur = null; this.lich = []; this.mau = []; }
  // p: 17 điểm, A: tỉ lệ khung hình, now: mili giây
  feed(p, A, now) {
    const s = { x: (p[5].x + p[6].x) / 2, y: (p[5].y + p[6].y) / 2 }, h = { x: (p[11].x + p[12].x) / 2, y: (p[11].y + p[12].y) / 2 }, T = Math.max(.04, dai(s, h, A), dai(p[5], p[6], A) * .9), g = this.goc, To = g ? g.T : T;
    const chan = i => p[13 + i].s > .45 && p[15 + i].s > .45 && p[15 + i].y < 1.01;
    const tay = [0, 1].map(i => { const S = i ? 1 : -1, v = p[5 + i], k = p[7 + i], c = p[9 + i]; return { tren: goc(S, v, k, A), duoi: goc(S, k, c, A), ca: goc(S, v, c, A), xa: dai(v, c, A) / To, lt: dai(v, k, A) / To, ld: dai(k, c, A) / To, ro: Math.min(k.s, c.s) }; });
    const thayChan = chan(0) && chan(1), day = Math.max(p[15].y, p[16].y), cd = thayChan ? Math.max(.02, day - h.y) / To : 0; // khoảng hông tới bàn chân thấp nhất, tính theo thân
    const ch = [0, 1].map(i => { const S = i ? 1 : -1, H = p[11 + i], G = p[13 + i], M = p[15 + i]; return { ra: goc(S, H, M, A), dui: goc(S, H, G, A), x: S * (M.x - H.x) * A / To, nhac: (day - M.y) / To }; });
    const ha = g ? (h.y - g.hy) / To : 0;
    const gap = g && g.chan && thayChan ? 1 - cd / g.chan : g ? ha / 1.45 : 0; // 0 = đứng thẳng, càng lớn càng ngồi thấp
    this.cur = { t: now, T, hy: h.y, tay, ch, cd, gap, thayChan, nghieng: clamp(Math.atan2((s.x - h.x) * A, h.y - s.y) / RAD, -40, 40) };
    this.mau.push(this.cur); while (this.mau[0].t < now - 1500) this.mau.shift();
    return this.cur;
  }
  // Lấy mốc lúc đứng thẳng; gọi lại khi đếm 3-2-1 để theo bé tiến lùi (chỉ nhận thay đổi nhỏ)
  layMoc(mem = false) {
    const m = this.mau; if (!m.length) return; const med = f => { const a = m.map(f).sort((x, y) => x - y); return a[a.length >> 1]; }, thay = m.filter(q => q.thayChan).length > m.length * .6;
    const moi = { T: med(q => q.T), hy: med(q => q.hy), chan: thay ? med(q => q.cd * 1) : 0 };
    if (!mem || !this.goc) { const k = moi.T; if (this.goc) moi.chan *= this.goc.T / k; this.goc = moi; return; }
    const g = this.goc, c = m.at(-1); if (Math.abs(c.gap) > .14 || Math.abs(moi.T / g.T - 1) > .2) return;
    const chanAnh = moi.chan * g.T; g.T += (moi.T - g.T) * .35; g.hy += (moi.hy - g.hy) * .35; if (moi.chan) g.chan = g.chan ? g.chan + (chanAnh / g.T - g.chan) * .35 : chanAnh / g.T;
  }
  // Chấm 4 chi theo dáng mẫu, mỗi chi 0..1: [tay trái, tay phải, chân trái, chân phải]
  cham(p, M, q = this.cur) {
    if (!q) return [0, 0, 0, 0]; const o = [0, 0, 0, 0];
    for (const i of [0, 1]) {
      const t = q.tay[i], a = p.a[i * 2], b = p.a[i * 2 + 1];
      if (lech(a, b) < 25) { // tay thẳng: nhìn hướng vai → cổ tay, khuỷu hơi cong không sao
        const huong = diem(lech(t.ca, (a + b) / 2), M.du, M.hong), tren = diem(lech(t.tren, a), M.du * 1.15, M.hong * 1.1), thang = a > 45 ? diem(lech(t.tren, t.duoi), 45, 85) : diem(lech(t.tren, t.duoi), 60, 90); o[i] = (huong * .6 + tren * .4) * thang;
      } else if (b < 0) { // chống hông: khuỷu ra ngoài, cổ tay về sát hông
        o[i] = cao(t.tren, 12, 32) * diem(t.tren, 85, 115) * cao(t.tren - t.duoi, 20, 60);
      } else o[i] = Math.min(diem(lech(t.tren, a), M.du * 1.5, M.hong * 1.2), diem(lech(t.duoi, b), M.du * 1.5, M.hong * 1.25)); // gồng tay
      if (t.ro < .25) o[i] *= .6;
    }
    for (const i of [0, 1]) {
      const c = q.ch[i], k = p.chan[i], dung = diem(q.gap, .18, .34);
      o[2 + i] = !q.thayChan ? (k === 'xom' ? cao(q.gap, .1, .24) : k === 'dung' || k === 'tuDo' ? dung : .5)
        : k === 'xom' ? cao(q.gap, .12, .27) : k === 'tuDo' ? dung : k === 'dung' ? dung * diem(Math.abs(c.ra), M.du * .75, M.hong * .8) * diem(c.nhac, .14, .34)
        : k === 'dang' ? dung * cao(c.ra, 5, 14) : k === 'co' ? cao(c.nhac, .06, .22) * diem(c.ra, 30, 50) : cao(c.ra, 22, 38) * cao(c.nhac, .02, .12);
    }
    return o;
  }
}
// Gộp 4 chi thành kết quả: 'tot' | 'dat' | 'vo'
export function ketQua(o, M) { const tb = (o[0] + o[1]) * .3 + (o[2] + o[3]) * .2, kem = Math.min(...o); return { tb, kem, kq: tb >= M.tot && kem >= .6 ? 'tot' : tb >= M.dat && kem >= M.kem ? 'dat' : 'vo' }; }

// ---- người giả: dựng 17 điểm camera từ dáng mẫu (dùng để thử) ----
// cx, dat: vị trí trên ảnh · T: chiều dài thân trên ảnh · A: tỉ lệ khung
export function diemGia(p, cx, A, T = .2, dat = .93) {
  const J = fk(p), k = T / CO.than, P = n => ({ x: cx + J[n][0] * k / A, y: dat - (J[n][1] - CO.goc) * k, s: 1 }), d = P('dau'), D = (x, y) => ({ x: d.x + x * k / A, y: d.y + y * k, s: 1 });
  return [D(0, .02), D(-.07, -.04), D(.07, -.04), D(-.16, 0), D(.16, 0), P('v0'), P('v1'), P('k0'), P('k1'), P('c0'), P('c1'), P('h0'), P('h1'), P('g0'), P('g1'), P('m0'), P('m1')];
}

// ---- hình dáng trên tường: khoảng cách tới người mẫu, rồi dò đường viền ----
const doan = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k); };
function trongThan(x, y, P) { let r = false, m = 9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; m = Math.min(m, doan(x, y, a, b)); } return r ? -m : m; }
export function khoangCach(J, x, y) {
  let d = Math.hypot(x - J.dau[0], y - J.dau[1]) - .25; d = Math.min(d, doan(x, y, J.co, J.dau) - .08, trongThan(x, y, [J.v0, J.v1, J.h1, J.h0]) - .1);
  CHI.forEach((c, i) => { const r = i < 2 ? .095 : .125; d = Math.min(d, doan(x, y, J[c[0]], J[c[1]]) - r, doan(x, y, J[c[1]], J[c[2]]) - r); }); return d;
}
// Đường viền cách người mẫu `no`, bỏ các mảnh rời bên trong (giữa tay và hông), giữ phía trên mặt sàn `san`
export function vien(J, no, san, o = .045) {
  const X0 = -1.7, W = Math.ceil(3.4 / o), H = Math.ceil(3.1 / o), F = new Float32Array((W + 1) * (H + 1)), at = (i, j) => F[j * (W + 1) + i];
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const x = X0 + i * o, y = j * o - .02; F[j * (W + 1) + i] = Math.max(khoangCach(J, x, y) - no, san - y) || 1e-6; }
  const noi = new Map(), key = (i, j, n) => (j * (W + 1) + i) * 2 + n, diemO = (i, j, n) => { const a = at(i, j), b = n ? at(i, j + 1) : at(i + 1, j), k = a / (a - b); return [X0 + (i + (n ? 0 : k)) * o, (j + (n ? k : 0)) * o - .02]; }, vt = new Map();
  const di = (a, b) => { noi.set(a[0], b[0]); vt.set(a[0], a); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const c = (at(i, j) < 0) | (at(i + 1, j) < 0) << 1 | (at(i + 1, j + 1) < 0) << 2 | (at(i, j + 1) < 0) << 3; if (!c || c === 15) continue;
    const E = [[key(i, j, 0), i, j, 0], [key(i + 1, j, 1), i + 1, j, 1], [key(i, j + 1, 0), i, j + 1, 0], [key(i, j, 1), i, j, 1]]; // dưới, phải, trên, trái
    const S = { 1: [[0, 3]], 2: [[1, 0]], 3: [[1, 3]], 4: [[2, 1]], 5: [[0, 3], [2, 1]], 6: [[2, 0]], 7: [[2, 3]], 8: [[3, 2]], 9: [[0, 2]], 10: [[1, 0], [3, 2]], 11: [[1, 2]], 12: [[3, 1]], 13: [[0, 1]], 14: [[3, 0]] }[c];
    for (const [a, b] of S) di(E[a], E[b]);
  }
  let tot = [], lon = 0; while (noi.size) { const dau = noi.keys().next().value, L = []; let k = dau; while (noi.has(k)) { const n = noi.get(k), e = vt.get(k); L.push(diemO(e[1], e[2], e[3])); noi.delete(k); k = n; } let s = 0; for (let i = 0, j = L.length - 1; i < L.length; j = i++) s += L[j][0] * L[i][1] - L[i][0] * L[j][1]; if (Math.abs(s) > lon) { lon = Math.abs(s); tot = s < 0 ? L.reverse() : L; } }
  return tot; // ngược chiều kim đồng hồ
}
