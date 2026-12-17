// Khóa vào đúng bé đang chơi (bật từ lúc đếm ngược): chỉ theo người ở gần chỗ cũ, cùng cỡ, cùng độ cao vai; người lạ thì bỏ qua.
// Tọa độ: x nhân tỷ lệ khung hình, mọi khoảng cách tính theo chiều dài thân (T) của bé.
const GAN = 700, LAU = 8000; // ms mất dấu: dưới GAN chỉ tìm quanh chỗ cũ; trên LAU thì cho bé đứng gần camera hơn lúc đầu
export const dem = { la: 0, mat: 0, lai: 0, nhanLai() { this.la = this.mat = this.lai = 0; } }; // cho đoạn "Lấy kết quả"
export const vung = { cot: null, den: [], het: 0, la: [], laLuc: -1e9, laNho: -1e9 }; // phần hình AI được thấy; quá hạn thì thấy hết

const cy = m => (m.sy + m.hy) / 2;
export const taoKhoa = b => ({ T: b.torso, sy: b.sy, T0: b.torso, sy0: b.sy });
const trongNua = (a, m, n, du = .08) => n === 1 || (a.i ? m.cx > .5 - du : m.cx < .5 + du); // 2 bạn: mỗi bạn một nửa, cho lấn qua giữa một ít
function so(a, m) { const K = a.khoa, T = K.T; return { k: m.torso / T, dx: Math.abs(m.x - a.m.x) / T, dy: Math.abs(cy(m) - cy(a.m)) / T, len: (K.sy - m.sy) / T }; }
// Người lớn đứng phía sau có thể to bằng bé trong hình, nhưng vai luôn cao hơn hẳn: chặn bằng "len"
function giaGan(a, m, mat, n) {
  if (!trongNua(a, m, n, .14)) return Infinity;
  const s = so(a, m), r = Math.min(1.4, .9 + mat / 400), cao = Math.min(.85, Math.max(.45, (a.khoa.sy - a.m.sy) / a.khoa.T + .3)); // cao: bé nhảy thì vai lên từ từ, đổi sang người lớn thì vọt lên ngay
  return s.dx < r && s.dy < r && s.k > .5 && s.k < 1.75 && s.len < cao ? Math.hypot(s.dx, s.dy) + 1.5 * Math.abs(Math.log(s.k)) : Infinity;
}
function quayLai(a, m, mat, n) {
  if (!trongNua(a, m, n)) return false; const s = so(a, m);
  return s.len < .5 && s.k > (mat > 3000 ? .42 : .62) && (mat > LAU ? s.k < 2.5 : s.k < 1.6 && s.len > -1.3); // vai cao hơn hẳn là người lớn: không bao giờ nhận thay
}

export function theoKhoa(L, ps, aspect, now) {
  const nguoc = ps.some(q => q.m.hy <= q.m.sy); ps = ps.filter(q => q.m.hy > q.m.sy); // bộ xương lộn ngược (hông cao hơn vai) là AI đoán sai
  const n = L.length, mat = L.map(a => now - a.lastSeen), chon = L.map(() => null), gia = L.map((a, i) => ps.map(q => mat[i] < GAN ? giaGan(a, q.m, mat[i], n) : Infinity));
  // ghép sao cho tổng độ lệch nhỏ nhất, hai bé không nhận cùng một người
  let tot = Infinity; const thu = (i, t, c) => { if (i === n) { if (t < tot) { tot = t; c.forEach((q, j) => chon[j] = q); } return; } thu(i + 1, t + 9, [...c, null]); ps.forEach((q, j) => gia[i][j] < Infinity && !c.includes(q) && thu(i + 1, t + gia[i][j], [...c, q])); }; thu(0, 0, []);
  L.forEach((a, i) => { // vai cao hơn hẳn quá 0,6 giây thì không phải bé đang nhảy, mà là bám nhầm người lớn: bỏ ra
    if (!chon[i] || so(a, chon[i].m).len < .42) a.caoTu = 0; else if (!a.caoTu) a.caoTu = now; else if (now - a.caoTu > 600) { chon[i] = null; a.caoTu = 0; mat[i] = GAN; a.lastSeen = now - GAN; }
  });
  const dung = new Set(chon);
  L.forEach((a, i) => {
    if (chon[i]) { a.cho = null; return; } if (mat[i] < GAN) return; if (!a.daMat) { a.daMat = true; dem.mat++; }
    let q = null, nho = Infinity; for (const x of ps) if (!dung.has(x) && quayLai(a, x.m, mat[i], n)) { const s = so(a, x.m), g = Math.hypot(s.dx, s.dy) + 2 * Math.abs(Math.log(s.k)); if (g < nho) { nho = g; q = x; } }
    if (!q) { if (a.cho && now - a.cho.luc > 400) a.cho = null; return; }
    const c = a.cho, T = q.m.torso; // phải đứng yên một chỗ mới nhận, người đi ngang thì không
    if (!c || now - c.luc > 400 || Math.hypot(q.m.x - c.x, cy(q.m) - c.y) > T * .8) a.cho = { x: q.m.x, y: cy(q.m), tu: now, luc: now, q };
    else { c.luc = now; c.q = q; if (now - c.tu > (mat[i] > LAU ? 1200 : 600)) { chon[i] = q; dung.add(q); a.cho = null; a.samples = []; dem.lai++; if (mat[i] > LAU) { a.khoa = taoKhoa(q.m); if (a.base) a.base = { x: q.m.x, sy: q.m.sy, hy: q.m.hy, torso: q.m.torso }; } } }
  });
  L.forEach((a, i) => { const q = chon[i]; if (!q) return; a.daMat = false;
    const K = a.khoa, m = q.m, k = m.torso / K.T, d = Math.min(.3, mat[i] / 1000) / 3; if (k > .75 && k < 1.33 && Math.abs(K.sy - m.sy) / K.T < .4) { const kep = (x, g, r) => Math.max(g - r, Math.min(g + r, x)); K.T = kep(K.T + (m.torso - K.T) * d, K.T0, K.T0 * .35); K.sy = kep(K.sy + (m.sy - K.sy) * d, K.sy0, K.T0 * .3); } // bé tiến lùi từ từ; có chặn để không trôi dần sang người khác
    a.feed(q.p, aspect, now);
  });

  // ---- vùng AI được thấy ----
  const la = ps.filter(q => !dung.has(q) && q.m.hy - q.m.sy > q.m.torso * .5 && !L.some(a => Math.hypot(q.m.x - a.m.x, cy(q.m) - cy(a.m)) < a.khoa.T * .8 && so(a, q.m).len < .5)); if (la.length) dem.la++; // ngay chỗ bé thì không phải người lạ, chỉ là AI đo lệch hoặc thấy một bé thành hai
  if (la.length) vung.laLuc = now; const coLa = now - vung.laLuc < 10000;
  vung.cot = L.map((a, i) => {
    // Vừa thấy người lạ: ôm sát bé và che phần cao hơn đầu bé (mặt người lớn phía sau nằm ở đó), nếu không AI cứ nhảy sang người lớn.
    // Tay giơ hoặc nhảy thì khung nới theo. Không có người lạ thì không che phía trên.
    const T = Math.max(a.khoa.T, a.m.torso), ks = a.pose.filter(p => p.s > .4), tim = !chon[i] && mat[i] > 120;
    const tren = !coLa ? 0 : tim ? Math.max(0, a.khoa.sy - a.khoa.T * 1.05) : Math.max(0, Math.min(Math.min(a.khoa.sy, a.m.sy) - T * 1.3, ...ks.map(p => p.y - T * .45)));
    if (!chon[i] && mat[i] > GAN) return n === 1 ? [0, 1, tren] : i ? [.42, 1, tren] : [0, .58, tren]; // mất dấu lâu: tìm rộng ra hai bên
    const r = (coLa ? 1.3 : 1.9) * T / aspect, g = T * .5 / aspect, c = a.m.x / aspect;
    return [Math.max(0, Math.min(c - r, ...ks.map(p => p.x - g))), Math.min(1, Math.max(c + r, ...ks.map(p => p.x + g))), tren];
  });
  // Người lạ giữ mất chỗ của AI thì nó không tìm bé nữa: lúc mất dấu bé, bôi đen người lạ (nhớ cả chỗ vừa đứng), chừa thân của bé, thỉnh thoảng mở ra để xem lại
  const ngoai = la.filter(q => !L.some(a => a.cho?.q === q));
  if (ngoai.length) { vung.la = ngoai.map(q => { const xs = q.p.map(p => p.x), ys = q.p.map(p => p.y), g = q.m.torso * .4; return [Math.min(...xs) - g / aspect, Math.min(...ys) - g, Math.max(...xs) + g / aspect, Math.max(...ys) + g]; }); vung.laNho = now; }
  const tim = L.some((a, i) => !chon[i] && mat[i] > 120) && now - vung.laNho < 3000 && now % 600 < 430;
  vung.den = tim ? vung.la.map(b => L.reduce((o, a, i) => {
    if (!o) return o; const q = a.cho ? a.cho.x : a.m.x, r = a.khoa.T * .5, x0 = (q - r) / aspect, x1 = (q + r) / aspect; if (o[2] < x0 || o[0] > x1) return o; // không chạm thân bé
    const trai = x0 - o[0], phai = o[2] - x1; if (Math.max(trai, phai) > r * .5 / aspect) return trai > phai ? [o[0], o[1], x0, o[3]] : [x1, o[1], o[2], o[3]];
    const y = a.khoa.sy - a.khoa.T * .95; return y > o[1] ? [o[0], o[1], o[2], y] : null; // đứng ngay sau lưng bé: chỉ che phần trên đầu bé
  }, b)).filter(Boolean) : [];
  if (nguoc && L.some((a, i) => !chon[i] && mat[i] > 150) && now % 600 < 120) vung.den = [[0, 0, 1, 1]]; // AI đang đọc bé bị lộn ngược: chớp tắt hết một hai khung để nó tìm lại từ đầu
  vung.het = now + 600;
}
// Đổi sang hình gốc của camera (chưa lật gương). null = cho AI thấy hết
export function vungChe(now) {
  if (now > vung.het || !vung.cot) return null;
  const tr = [], s = vung.cot.map(([a, b, t]) => [1 - b, 1 - a, t]), moc = [0, 1, ...s.flatMap(c => [c[0], c[1]])].sort((u, v) => u - v);
  for (let i = 1; i < moc.length; i++) { const x = moc[i - 1], y = moc[i]; if (y - x < .002) continue; const t = Math.min(1, ...s.filter(c => c[0] <= x + 1e-6 && c[1] >= y - 1e-6).map(c => c[2])); if (t > 0) tr.push([x, 0, y, t]); } // từng dải dọc: che từ trên xuống tới mức t
  for (const [a, b, c, d] of vung.den) tr.push([1 - c, b, 1 - a, d]);
  return tr.length ? tr : null;
}
