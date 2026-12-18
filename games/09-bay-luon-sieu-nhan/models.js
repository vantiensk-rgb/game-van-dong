// Siêu nhân nhí, cảnh thành phố mây (đảo nổi, nhà tròn, cầu vồng, mây), vòng vàng, sao, mây giông.
// Khối ít cạnh, gộp hình để iPad vẽ nhẹ. Nhân vật tự thiết kế (ngôi sao trên ngực và áo choàng), không theo nhân vật có bản quyền.
import * as THREE from 'three';
import { merge } from '../../shared/kit3d.js';
const X = Math.PI / 2, Sp = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h), Cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const MAU = [{ ao: 0x2ec4ff, choang: 0xffc21f, phu: 0xffffff }, { ao: 0xff8a2b, choang: 0x9a5bff, phu: 0xffffff }];
const DA = 0xffd2b0, TOC = 0x4a2c1d;

// Màu trời từng chặng: trên, giữa, dưới · màu sương · ánh sáng
export const CHANG = [
  { ten: 'Thành phố mây', troi: ['#4fb8ff', '#a6e3ff', '#fff0f8'], fog: 0xcdeeff, den: 0xffffff },
  { ten: 'Cầu vồng', troi: ['#7b8cff', '#d4c0ff', '#ffe0ef'], fog: 0xf0dcf4, den: 0xfff4fb },
  { ten: 'Hoàng hôn', troi: ['#6a5bd6', '#ff9cbc', '#ffd28a'], fog: 0xffcda8, den: 0xffe2c8 }
];

const sao5 = (R, r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = X + i * Math.PI / 5, k = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } return s; };
export const saoGeo = (R, d) => { const g = new THREE.ExtrudeGeometry(sao5(R, R * .48), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };

// ---- siêu nhân: thân (1 lần vẽ), đầu (1), áo choàng (1). Bay: đầu về phía -z, lưng lên +y, hai tay dang như cánh ----
export function sieuNhan(i, gai, mat, mat2) {
  const { ao, choang, phu } = MAU[i], g = new THREE.Group();
  const than = new THREE.Mesh(merge([
    [new THREE.CapsuleGeometry(.24, .45, 3, 12), ao, [0, 0, 0], [X, 0, 0]],
    [Cy(.255, .255, .1, 12), phu, [0, 0, .2], [X, 0, 0]],
    [saoGeo(.16, .04), phu, [0, -.235, -.12], [X, 0, 0]],
    ...[-1, 1].flatMap(s => [
      [new THREE.CapsuleGeometry(.085, .6, 2, 8), ao, [s * .55, .06, -.14], [0, s * .12, X]],
      [Sp(.12, 8, 6), phu, [s * .93, .08, -.18]],
      [new THREE.CapsuleGeometry(.1, .5, 2, 8), ao, [s * .11, -.02, .62], [X, 0, 0]],
      [Cy(.12, .13, .3, 8), phu, [s * .11, -.02, .98], [X, 0, 0]],
      [Sp(.13, 8, 5), phu, [s * .11, -.02, 1.13]]
    ])]), mat);
  // đầu: mặt nhìn về -z, đỉnh đầu lên +y
  const d = [[Sp(.36, 16, 12), DA, [0, 0, 0]],
    [new THREE.SphereGeometry(.385, 16, 9, 0, 6.29, 0, 1.75), TOC, [0, .02, .03], [.62, 0, 0]],
    ...[-1, 1].flatMap(s => [[Sp(.085, 8, 6), 0xffffff, [s * .13, .05, -.32], [0, 0, 0], [1, 1.15, .6]], [Sp(.05, 7, 5), 0x2a2257, [s * .13, .045, -.37], [0, 0, 0], [1, 1.2, .6]], [Sp(.016, 4, 3), 0xffffff, [s * .115, .07, -.405]],
      [Sp(.055, 6, 4), 0xff9bb0, [s * .22, -.08, -.28], [0, 0, 0], [1, .7, .5]], [Sp(.07, 6, 4), DA, [s * .36, 0, .02]]]),
    [new THREE.TorusGeometry(.2, .045, 5, 14, Math.PI * .9), choang, [0, .12, -.27], [-.5, 0, Math.PI * .05]], // băng đô
    [new THREE.TorusGeometry(.075, .018, 4, 10, Math.PI), 0xb3475a, [0, -.12, -.335], [.3, 0, Math.PI]],
    [Sp(.035, 5, 4), 0xffb894, [0, -.03, -.36]]];
  if (gai) d.push(...[-1, 1].flatMap(s => [[Sp(.16, 8, 6), TOC, [s * .38, .08, .12]], [Sp(.07, 6, 5), choang, [s * .3, .2, .1]]]), [new THREE.TorusGeometry(.33, .03, 4, 16, Math.PI), choang, [0, .12, .02], [-.4, 0, 0]]);
  else for (let k = 0; k < 5; k++) d.push([Cy(0, .1, .3, 5), TOC, [(k - 2) * .1, .34 - Math.abs(k - 2) * .03, .08 + (k % 2) * .08], [-.7, 0, (k - 2) * -.25]]);
  const dau = new THREE.Mesh(merge(d), mat); dau.position.set(0, .26, -.68);
  // áo choàng: tấm cong, rộng dần về cuối, ngôi sao ở giữa
  const cg = new THREE.PlaneGeometry(1, 1.45, 4, 8); cg.rotateX(-X); const p = cg.attributes.position;
  for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), v = (z + .725) / 1.45; p.setX(k, x * (.5 + v * .55)); p.setY(k, .27 + Math.sin(v * 6 + x * 2) * .1 * v + v * .06 - x * x * .35); p.setZ(k, z + .3); }
  cg.computeVertexNormals();
  const cape = new THREE.Mesh(merge([[cg, choang], [saoGeo(.2, .02), 0xffe14d, [0, .37, .25], [-X - .08, 0, 0]]]), mat2);
  g.add(than, dau, cape); g.userData = { dau, cape };
  return g;
}
// Tư thế: dung = đứng (xếp chỗ, kết quả), không thì bay
export function tuThe(h, dung, ry = 0, rz = 0, rx = 0) {
  const { dau } = h.userData;
  if (dung) { h.rotation.order = 'YXZ'; h.rotation.set(X, Math.PI + ry, rz); dau.rotation.set(-X, 0, 0); }
  else { h.rotation.order = 'YXZ'; h.rotation.set(rx, ry, rz); dau.rotation.set(-rx * .6, 0, 0); }
}
export function boHinh(o) { o.traverse(m => { m.geometry?.dispose(); }); }

// ---- cảnh: một đoạn dài L, lặp lại khi bay ----
let sd = 7; const rnd = (a = 0, b = 1) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * sd / 2147483647; };
const PASTEL = [0xff8fc8, 0xffd36b, 0x8fd8ff, 0xb69bff, 0x7fe0b0, 0xffa77a, 0xffffff], DAT = 0x86d65e;
function dao(x, y, z, R) {
  const p = [[Cy(R, R * .93, .55, 12), DAT, [x, y, z]], [Cy(R * .9, .2, R * 1.5, 9), 0xc98a5a, [x, y - .27 - R * .75, z]], [Cy(R * .6, .1, R * .9, 7), 0xa46a44, [x + R * .15, y - R * 1.2, z]]];
  const n = R > 2.6 ? 3 : R > 1.6 ? 2 : 1;
  for (let k = 0; k < n; k++) {
    const a = rnd(0, 6.28), d = k ? rnd(.35, .6) * R : rnd(0, .25) * R, tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d, rt = rnd(.35, .6) * Math.min(R, 2.4) * .5 + .25, h = rnd(1.4, 4.2), c1 = PASTEL[rnd(0, 7) | 0], c2 = PASTEL[rnd(0, 7) | 0];
    p.push([Cy(rt, rt * 1.05, h, 10), c1, [tx, y + .27 + h / 2, tz]], [Cy(rt * 1.12, rt * 1.12, .18, 10), 0xffffff, [tx, y + .27 + h * .62, tz]]);
    if (k % 2) p.push([new THREE.SphereGeometry(rt * 1.08, 10, 4, 0, 6.29, 0, X), c2, [tx, y + .27 + h, tz]], [Cy(0, .05, .9, 4), 0xffd23f, [tx, y + .27 + h + rt + .4, tz]]);
    else p.push([Cy(0, rt * 1.25, rt * 2, 10), c2, [tx, y + .27 + h + rt, tz]], [Sp(.13, 5, 4), 0xffd23f, [tx, y + .27 + h + rt * 2 + .1, tz]]);
    for (let j = 0; j < 3; j++) p.push([Cy(.13, .13, .05, 6), 0x5a7bff, [tx, y + .27 + h * (.25 + j * .22), tz + rt + .01], [X, 0, 0]]);
  }
  const t = R > 1.4 ? 3 : 1; for (let k = 0; k < t; k++) { const a = rnd(0, 6.28), d = R * rnd(.62, .85), tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d, s = rnd(.7, 1.1); p.push([Cy(.07, .1, .55 * s, 4), 0x9a5b34, [tx, y + .5, tz]], [Sp(.42 * s, 7, 5), 0x3fc25a, [tx, y + .75 + .4 * s, tz]]); }
  if (R > 2 && rnd() < .7) { const a = rnd(0, 6.28); p.push([Bx(.55, 4.5, .1), 0x9fe6ff, [x + Math.cos(a) * R * .97, y - 2.2, z + Math.sin(a) * R * .97], [0, -a + X, 0]], [Bx(.35, 4.6, .12), 0xffffff, [x + Math.cos(a) * R * .98, y - 2.2, z + Math.sin(a) * R * .98], [0, -a + X, 0]]); }
  return p;
}
const CV = [0xff5b6e, 0xff9f43, 0xffd93d, 0x5ce07a, 0x4fb8ff, 0x9a6bff];
const cauVong = (x, y, z, R, ry = 0) => CV.map((c, i) => [new THREE.TorusGeometry(R - i * R * .045, R * .024, 4, 28, Math.PI), c, [x, y, z], [0, ry, 0]]);
// Đảo hai bên đường bay (chừa giữa trống để thấy vòng), vài đảo thấp bên dưới, một cầu vồng
export function doanCanh(L) {
  sd = 7; const W = [];
  for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, z = -i * L / 14 - rnd(0, 3); W.push(...dao(s * rnd(7.5, 20), rnd(-9, -3.5), z, rnd(1.2, 3.2))); }
  for (let i = 0; i < 3; i++) W.push(...dao(rnd(-12, 12), rnd(-14, -11), -10 - i * L / 3, rnd(2.5, 3.6)));
  W.push(...cauVong(rnd(-14, 14), -9, -L * .55, 15, rnd(-.4, .4)));
  return merge(W);
}
// Mây: cụm cầu trắng, trả về danh sách [x, y, z, sx, sy, sz] cho một lô
export function mayDoan(L) {
  const o = [], cum = (x, y, z, s, n) => { for (let i = 0; i < n; i++) o.push([x + (i - n / 2) * s * .75, y + (i % 2) * s * .25 - Math.abs(i - n / 2) * s * .1, z + rnd(-.4, .4) * s, s * rnd(.8, 1.1), s * rnd(.6, .85), s * rnd(.8, 1)]); };
  for (let i = 0; i < 9; i++) cum(rnd(-30, 30), rnd(-19, -16), -i * L / 9, rnd(2.8, 4), 4); // biển mây bên dưới
  for (let i = 0; i < 7; i++) cum((i % 2 ? 1 : -1) * rnd(9, 20), rnd(1, 6), -i * L / 7 - 4, rnd(1, 1.8), 4); // mây trôi ngang tầm
  return o;
}
export const mayGeo = () => Sp(1, 9, 6);
// Mây xếp chỗ, kết quả: bệ mây dưới chân nhân vật
export function beMay(x, y, z, s = .8) { const o = []; for (let i = 0; i < 4; i++) o.push([x + (i - 2) * s * .75, y + (i % 2) * s * .25 - Math.abs(i - 2) * s * .1, z + (i % 2 ? .2 : -.2) * s, s, s * .7, s * .9]); return o; }

// ---- vòng vàng, viền trong (màu người chơi), đĩa sáng ----
export const vongGeo = () => new THREE.TorusGeometry(1.15, .15, 8, 24), vienGeo = () => new THREE.TorusGeometry(.92, .06, 4, 24), diaGeo = () => new THREE.CircleGeometry(1.05, 24);
// ---- mây giông: mặt cau có + tia chớp, vật phải tránh ----
export function giongGeo() {
  sd = 99; const p = []; for (let i = 0; i < 6; i++) p.push([Sp(1, 9, 6), i % 2 ? 0x6b6f8f : 0x7f84a6, [(i - 2.5) * .55, (i % 2) * .3, rnd(-.3, .3)], [0, 0, 0], [rnd(.6, .8), rnd(.5, .65), .7]]);
  const b = new THREE.Shape([[0, .9], [-.35, 0], [-.05, 0], [-.3, -.9], [.4, .2], [.08, .2], [.3, .9]].map(([a, c]) => new THREE.Vector2(a, c)));
  p.push([new THREE.ExtrudeGeometry(b, { depth: .12, bevelEnabled: false }), 0xffe14d, [.2, -1, .4], [0, 0, 0], .8]);
  for (const s of [-1, 1]) p.push([Sp(.15, 7, 5), 0xffffff, [s * .4, .1, .68]], [Sp(.07, 5, 4), 0x2a2257, [s * .4, .08, .8]], [Bx(.28, .06, .05), 0x2a2257, [s * .4, .3, .7], [0, 0, s * .4]]);
  return merge(p);
}
