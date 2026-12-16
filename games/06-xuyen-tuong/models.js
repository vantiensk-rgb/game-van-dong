// Người chơi bằng ống và cầu, bức tường có lỗ, sân khấu. Khối ít cạnh để iPad vẽ nhẹ.
import * as THREE from 'three';
import { merge, Batch } from '../../shared/kit3d.js';
import { R0, khanDai } from '../../shared/khan-dai.js';
import { fk, vien, CO, CHI } from './dang.js';
const Sp = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h), Cy = (a, b, h, n = 14, o = false) => new THREE.CylinderGeometry(a, b, h, n, 1, o), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), X = Math.PI / 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const MAU = [0x2ec4ff, 0xff8a2b], TEN = ['Xanh', 'Cam'], DA = 0xffd9bd, AO = 0xf4f5ff;
export const TW = 8.6, TH = 3.5, DAY = .5, NUA = TW / 4; // tường rộng, cao, dày
export const MAU_TUONG = [0xf02b1d, 0x8a35e8, 0xc9dc3a], VANG = 0xffc021;

// ---- người: thân và đầu 1 khối, tay chân vẽ theo lô ----
const than = c => merge([[Cy(.3, .2, .5, 18), AO, [0, .46, 0], [0, 0, 0], [1, 1, .62]], [Sp(.31, 18, 10), AO, [0, .7, 0], [0, 0, 0], [1, .42, .62]], [Cy(.2, .24, .24, 18), AO, [0, .1, 0], [0, 0, 0], [1, 1, .66]], [Sp(.24, 16, 10), c, [0, -.01, 0], [0, 0, 0], [1, .6, .7]], [Cy(.215, .225, .07, 18), c, [0, .1, 0], [0, 0, 0], [1.02, 1, .72]], [Cy(.08, .09, .2, 10), DA, [0, .85, 0]],
  [Sp(.235, 18, 14), DA, [0, 1.13, -.02]], [new THREE.SphereGeometry(.26, 22, 11, 0, Math.PI * 2, 0, 1.75), c, [0, 1.15, .025], [.35, 0, 0]], [new THREE.TorusGeometry(.256, .022, 6, 24), 0xffffff, [0, 1.16, .02], [X + .35, 0, 0]],
  ...[-1, 1].map(s => [Sp(.03, 8, 6), 0x2a2257, [s * .085, 1.1, -.238], [0, 0, 0], [1, 1.3, .6]]), [new THREE.TorusGeometry(.06, .013, 5, 10, Math.PI), 0xb3475a, [0, 1.05, -.24], [0, 0, Math.PI]]]);
const TRONG = { v0: 1, v1: 1, k0: 1, k1: 1, c0: 1, c1: 1, h0: 1, h1: 1, g0: 1, g1: 1, m0: 1, m1: 1 };
const C = h => new THREE.Color(h), XANH = C(0x22d56c), XANH2 = C(0x86f5b2), cDA = C(DA), cAO = C(AO), VIEN = C(0xb6ffd6);
export class Nguoi {
  constructor(scene, i, mat) { this.i = i; this.mau = C(MAU[i]); this.mesh = new THREE.Mesh(than(MAU[i]), mat); this.root = new THREE.Group(); this.root.add(this.mesh); scene.add(this.root); this.J = {}; for (const k in TRONG) this.J[k] = V(0, 1, 0); this.hong = 1.2; this.ng = 0; this.W = {}; for (const k in TRONG) this.W[k] = V(); this.moi = true; }
  // Đặt các khớp theo dáng mẫu
  theoMau(p, q) { const J = fk(p); this.hong += (J.h0[1] - this.hong) * q; this.ng += (0 - this.ng) * q; for (const k in TRONG) { const a = this.J[k]; a.x += (J[k][0] - a.x) * q; a.y += (J[k][1] - a.y) * q; a.z += (0 - a.z) * q; } }
  // Đặt các khớp theo bé thật. c: DoDang.cur
  theoBe(c, q) {
    const J = this.J, to = (k, x, y, z) => { const a = J[k]; a.x += (x - a.x) * q; a.y += (y - a.y) * q; a.z += (z - a.z) * q; }, gap = Math.min(.66, Math.max(0, c.gap < .07 ? 0 : c.gap)), LC = CO.chan[0] + CO.chan[1], hy = CO.goc + LC * (1 - gap) - .005, r = c.nghieng * Math.PI / 180, co = Math.cos(r), si = Math.sin(r);
    this.hong += (hy - this.hong) * q; this.ng += (-r - this.ng) * q;
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, t = c.tay[i], h = c.ch[i], vx = s * CO.vai * co + CO.than * si, vy = hy + CO.than * co - s * CO.vai * si; to('v' + i, vx, vy, 0);
      const doan = (x, y, z, goc, dai, f) => { f = f > .82 ? 1 : Math.max(.3, f / .82); const g = goc * Math.PI / 180; return [x + s * Math.sin(g) * dai * f, y - Math.cos(g) * dai * f, z - Math.sqrt(1 - f * f) * dai]; }; // tay đưa về phía trước thì ngắn lại trên ảnh
      const k = doan(vx, vy, 0, t.tren, CO.tay[0], t.lt / .6), w = doan(...k, t.duoi, CO.tay[1], t.ld / .52); to('k' + i, ...k); to('c' + i, ...w);
      const hx = s * CO.hong; to('h' + i, hx, hy, 0); let mx = hx + s * (c.thayChan ? h.x * CO.than : .03), my = CO.goc + (c.thayChan ? Math.max(0, h.nhac - .05) * CO.than : 0);
      let dx = mx - hx, dy = my - hy, d = Math.hypot(dx, dy); if (d > LC) { dx *= LC / d; dy *= LC / d; d = LC; mx = hx + dx; my = hy + dy; } // gối: bẻ ra ngoài và hơi ra trước
      const a = (CO.chan[0] ** 2 - CO.chan[1] ** 2 + d * d) / (2 * d || 1), b = Math.sqrt(Math.max(0, CO.chan[0] ** 2 - a * a)), nx = -dy / (d || 1) * s, ny = dx / (d || 1) * s; to('g' + i, hx + dx / d * a + nx * b * .9, hy + dy / d * a + ny * b * .9, -b * .43); to('m' + i, mx, my, 0);
    }
  }
  // o: {x, y, z, ry, rx, rz, co}, dung: 4 chi đúng chưa
  ve(B, o, dung) {
    const R = this.root, W = this.W; R.position.set(o.x, o.y, o.z); R.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); R.scale.setScalar(o.co || 1); R.visible = true; this.mesh.position.set(0, this.hong, 0); this.mesh.rotation.z = this.ng; R.updateMatrixWorld(true);
    for (const k in TRONG) W[k].copy(this.J[k]).applyMatrix4(R.matrixWorld);
    CHI.forEach((c, j) => {
      const tay = j < 2, u = dung[j], a = W[c[0]], b = W[c[1]], d = W[c[2]], c1 = u ? XANH : this.mau, c2 = u ? XANH2 : cAO, r = tay ? .105 : .142;
      B.ong.noi(a, b, r, c1); B.ong.noi(b, d, r * .78, c2); B.cau.put(a.x, a.y, a.z, 0, r, r, r, c1); B.cau.put(b.x, b.y, b.z, 0, r * .805, undefined, undefined, c1);
      if (tay) B.cau.put(d.x, d.y, d.z, 0, .1, .1, .1, cDA); else B.cau.put(d.x, d.y - .01, d.z - .07 * Math.cos(o.ry || 0), o.ry || 0, .12, .09, .19, c1);
      if (u) { const e = .05; B.ongV.noi(a, b, r + e, VIEN); B.ongV.noi(b, d, r * .78 + e, VIEN); for (const [p, q] of [[b, r * .84], [d, .1]]) B.cauV.put(p.x, p.y, p.z, 0, q + e, undefined, undefined, VIEN); }
    });
  }
  an() { this.root.visible = false; }
}
const _d = V(), _u = V(0, 1, 0), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _p = V(), _s = V();
class Ong extends Batch { noi(a, b, r, c) { if (this.n >= this.max) return; _d.subVectors(b, a); const L = _d.length() || .001; _q.setFromUnitVectors(_u, _d.divideScalar(L)); this.mesh.setMatrixAt(this.n, _m.compose(_p.addVectors(a, b).multiplyScalar(.5), _q, _s.set(r, L, r))); this.mesh.setColorAt(this.n, c); this.n++; } }
export function loChi(scene, mat, matVien) { return { ong: new Ong(scene, Cy(.82, 1, 1, 12, true), mat, 16), cau: new Batch(scene, Sp(1, 12, 9), mat, 24), ongV: new Ong(scene, Cy(.85, 1, 1, 10, true), matVien, 16), cauV: new Batch(scene, Sp(1, 10, 7), matVien, 16) }; }

// ---- tường ----
const gon = L => { const o = []; for (let i = 0; i < L.length; i++) { const a = o.at(-1) || L.at(-1), b = L[i], c = L[(i + 1) % L.length], k = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / k > .0035 || Math.hypot(b[0] - a[0], b[1] - a[1]) > .3) o.push(b); } return o; };
const hinh = (ngoai, lo) => { const P = L => L.map(p => new THREE.Vector2(p[0], p[1])), s = new THREE.Shape(P(ngoai)); if (lo) s.holes.push(new THREE.Path(P(lo).reverse())); return new THREE.ShapeGeometry(s); };
const doc = y => .86 + .3 * y / TH; // sáng dần lên trên
function tam(geo, z = 0) { const g = geo.toNonIndexed(), p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { c.fill(doc(p.getY(i)), i * 3, i * 3 + 3); p.setZ(i, z); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); geo.dispose(); return g; }
// Mặt trong của lỗ: kéo viền lùi ra sau DAY
function thanh(L, mau) { const P = [], K = [], c = C(mau); for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[j], b = L[i], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, k = .5 + .28 * dx / n; P.push(a[0], a[1], 0, b[0], b[1], 0, b[0], b[1], -DAY, a[0], a[1], 0, b[0], b[1], -DAY, a[0], a[1], -DAY); for (let q = 0; q < 6; q++) K.push(c.r * k, c.g * k, c.b * k); } return [P, K]; }
function phang(geo, mau, z) { const g = geo.toNonIndexed(), p = g.attributes.position, P = [], K = [], c = C(mau); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), z); K.push(c.r, c.g, c.b); } geo.dispose(); g.dispose(); return [P, K]; }
const ghep = L => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap(x => x[0]), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.flatMap(x => x[1]), 3)); return g; };
const khung = [[-NUA, 0], [NUA, 0], [NUA, TH], [-NUA, TH]];
export function tuongLo(p, mau) { // nửa bức tường có lỗ hình người, và viền lỗ
  const J = fk(p), a = gon(vien(J, .06, .045)), b = gon(vien(J, .115, .026)), c = gon(vien(J, .16, .012));
  return { mat: tam(hinh(khung, a)), vien: ghep([phang(hinh(c, b), 0xffffff, .012), phang(hinh(b, a), mau, .012), thanh(a, mau)]) };
}
export function tuongVo() { // nửa bức tường đã thủng
  const L = []; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = i % 2 ? .86 : 1.12 + (i * 7 % 5) * .03; L.push([Math.cos(a) * r * 1.4, Math.max(.03, 1.45 + Math.sin(a) * r * 1.5)]); }
  const t = thanh(L, 0xffffff); return { mat: tam(hinh(khung, L)), trong: ghep([t]) };
}
export function tuongKhung(n) { // mặt trên, hai bên, phần đặc khi chơi 1 người, và giàn trắng
  const P = [], K = [], o = (x0, y0, z0, x1, y1, z1, k0, k1) => { P.push(x0, y0, z0, x1, y0, z0, x1, y1, z1, x0, y0, z0, x1, y1, z1, x0, y1, z1); for (const k of [k0, k0, k1, k0, k1, k1]) K.push(k, k, k); };
  o(-TW / 2, TH, 0, TW / 2, TH, -DAY, .7, .7); for (const s of [-1, 1]) { const x = s * TW / 2; P.push(x, 0, 0, x, 0, -DAY, x, TH, -DAY, x, 0, 0, x, TH, -DAY, x, TH, 0); for (let i = 0; i < 18; i++) K.push(.6); }
  if (n === 1) { o(-TW / 2, 0, 0, -NUA, TH, 0, doc(0), doc(TH)); o(NUA, 0, 0, TW / 2, TH, 0, doc(0), doc(TH)); }
  const th = (x0, y0, x1, y1) => [Bx(Math.abs(x1 - x0) + .07, Math.abs(y1 - y0) + .07, .07), 0xffffff, [(x0 + x1) / 2, (y0 + y1) / 2, 0]], a = TW / 2 + .08, b = a + .42, h = TH + .16, H = h + .42, F = [];
  for (const s of [-1, 1]) { F.push(th(s * a, 0, s * a, h), th(s * b, 0, s * b, H)); for (let y = .5; y < h; y += .5) F.push(th(s * a, y, s * b, y)); } F.push(th(-a, h, a, h), th(-b, H, b, H)); for (let x = -4; x <= 4; x += 1) F.push(th(x, h, x, H));
  return { mat: ghep([[P, K]]), gian: merge(F) };
}

// ---- sân khấu ----
export function sanKhau() {
  const SAN = 0x27339c, VACH = 0x5f78ff, muiTen = []; for (let i = 0; i < 11; i++) for (const s of [-1, 1]) muiTen.push([new THREE.PlaneGeometry(2.6, .5).rotateX(-X), 0xffd23f, [s * 1.15, .065, -11 + i * 2], [0, -s * .4, 0]]);
  return {
    san: merge([[new THREE.CircleGeometry(R0, 48).rotateX(-X), SAN], [new THREE.RingGeometry(8.6, 8.8, 56).rotateX(-X), VACH, [0, .02, 0]], [new THREE.RingGeometry(R0 - .5, R0 - .3, 56).rotateX(-X), VACH, [0, .02, 0]], ...[-1, 1].flatMap(s => [[new THREE.RingGeometry(1.7, 1.9, 32).rotateX(-X), VACH, [s * 7, .03, -5]], [new THREE.RingGeometry(1.7, 1.9, 32).rotateX(-X), VACH, [s * 7, .03, 4]], [Bx(.24, .22, 24), 0xffd23f, [s * 4.9, .08, -1]], ...Array.from({ length: 24 }, (_, i) => [Sp(.1, 6, 4), 0xffffff, [s * 4.9, .22, -12 + i]])]),
      [Bx(9.6, .1, 24), 0x1f8fe0, [0, 0, -1]], ...muiTen, ...khanDai()]),
    cho: c => merge([[Cy(1.15, 1.15, .07, 36), c, [0, .08, 0]], [Cy(1, 1, .09, 36), 0x2a2257, [0, .08, 0]]]),
    nguoiXem: merge([[Sp(.2, 7, 5), 0xffffff, [0, .4, 0], [0, 0, 0], [1, 2, .9]], [Sp(.2, 7, 5), DA, [0, 1.02, 0]], ...[-1, 1].map(s => [Cy(.06, .07, .55, 4, true), 0xffffff, [s * .34, .84, 0], [0, 0, -s * .55]])]),
    beam: new THREE.CylinderGeometry(.25, 2.6, 15, 18, 1, true),
    buc: c => merge([[Bx(2.3, 1, 1.9), c, [0, -.57, 0]], [Bx(2.4, .14, 2), 0xffffff, [0, -.07, 0]]]),
    cup: merge([[Cy(.34, .14, .5, 20), 0xffd23f, [0, .6, 0]], [Cy(.06, .06, .25, 10), 0xffd23f, [0, .25, 0]], [Cy(.22, .26, .14, 18), 0xffa800, [0, .07, 0]], ...[-1, 1].map(s => [new THREE.TorusGeometry(.15, .04, 7, 16), 0xffd23f, [s * .35, .64, 0]])])
  };
}
