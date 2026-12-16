// Khu vườn và con vật dẫn trò. Khối ít cạnh cho iPad. Con vật quay mặt về +z.
import * as THREE from 'three';
import { merge } from '../../shared/kit3d.js';
const X = Math.PI / 2, K = 0x2a2257, O = [0, 0, 0];
const S = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h), Cy = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), Co = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n), To = (r, t, a = Math.PI * 2, n = 18) => new THREE.TorusGeometry(r, t, 6, n, a), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), hai = f => [-1, 1].flatMap(f);

export function vuon() {
  const hoa = Array.from({ length: 26 }, (_, i) => { const x = ((i * 37) % 100) / 100 * 11 - 5.5, z = -2.8 + ((i * 53) % 100) / 100 * 4.4, c = [0xff6f9f, 0xffd23f, 0xffffff, 0xa879ff][i % 4]; return Math.abs(x) < 3.6 && z > -1.9 ? [] : [[Cy(.015, .015, .2, 4), 0x3f9a48, [x, .1, z]], ...[0, 1, 2, 3, 4].map(k => [S(.055, 5, 4), c, [x + Math.cos(k * 1.257) * .06, .22 + Math.sin(k * 1.257) * .06, z]]), [S(.04, 5, 4), 0xffa200, [x, .22, z + .04]]]; }).flat();
  return merge([[new THREE.PlaneGeometry(90, 60).rotateX(-X), 0x7ed957, [0, 0, -12]], [new THREE.CircleGeometry(6.4, 40).rotateX(-X), 0x97e36b, [0, .01, 0], O, [1, 1, .4]],
    ...[[-13, -24, 9, 0x5fc96b], [2, -30, 13, 0x6fd377], [16, -25, 10, 0x52bd68], [-25, -28, 11, 0x4db466]].map(([x, z, s, c]) => [S(s, 26, 12), c, [x, -s * .45, z], O, [1.5, .85, 1]]),
    ...[0xff6f9f, 0xffa24d, 0xffd84d, 0x5fdc8f, 0x4fc0ff, 0xa884ff].map((c, i) => [new THREE.TorusGeometry(15 - i * .7, .36, 5, 40, Math.PI), c, [3, -1, -38]]),
    ...[[-11, 5.6, 1.1], [10.4, 7, 1.3], [-3.5, 8.6, .9]].flatMap(([x, y, s]) => [[0, 0, 1], [1, -.15, .75], [-1, -.18, .7], [.4, .4, .7]].map(a => [S(a[2] * s), 0xffffff, [x + a[0] * s, y + a[1] * s, -22]])),
    ...[[-6.6, -5, 1.15], [-9, -9, 1.5], [6.9, -5.4, 1.2], [9.4, -9.5, 1.5], [-4.2, -11, 1.2], [4.8, -12, 1.3]].flatMap(([x, z, s], i) => [[Cy(.2 * s, .3 * s, 1.8 * s), 0x9a6238, [x, .9 * s, z]], [S(1.1 * s, 18, 12), i % 2 ? 0x3fae5a : 0x58c466, [x, 2.5 * s, z]], [S(.75 * s), i % 2 ? 0x4dbb66 : 0x6dd477, [x + .8 * s, 2.1 * s, z + .2]], [S(.75 * s), i % 2 ? 0x379f51 : 0x4fbb5e, [x - .8 * s, 2.15 * s, z + .1]], ...[[-.5, 2.8], [.4, 2.3], [.1, 3.1]].map(a => [S(.14 * s, 8, 6), 0xff4d5e, [x + a[0] * s, a[1] * s, z + s]])]),
    ...Array.from({ length: 23 }, (_, i) => [[Bx(.34, 1, .1), 0xffffff, [(i - 11) * .72, .5, -3.4]], [Co(.24, .26, 4), 0xffffff, [(i - 11) * .72, 1.12, -3.4], [0, X / 2, 0], [1, 1, .4]]]).flat(), [Bx(17, .14, .08), 0xe9e4ff, [0, .72, -3.47]], [Bx(17, .14, .08), 0xe9e4ff, [0, .34, -3.47]], ...hoa]);
}
export const buc = () => merge([[Cy(1.05, 1.15, .2, 32), 0xffffff, [0, .1, 0]], [Cy(1, 1, .03, 32), 0xff9ecb, [0, .21, 0]]]);

const mat2 = (x, y, z, k = 1) => hai(s => [[S(.085 * k, 10, 8), K, [s * x, y, z], O, [1, 1.2, .6]], [S(.032 * k, 6, 5), 0xffffff, [s * x + .025, y + .045, z + .05]]]), ma = (x, y, z) => hai(s => [[S(.085, 8, 6), 0xff9db5, [s * x, y, z], O, [1, .65, .4]]]), cuoi = (y, z) => hai(s => [[new THREE.TorusGeometry(.055, .014, 4, 8, Math.PI), K, [s * .054, y, z], [0, 0, Math.PI]]]);
const than = (c, bung, chan, vui) => [[S(.46), c, [0, .62, 0], O, [1, 1.08, .88]], [S(.36), bung, [0, .58, .13], O, [1, 1.05, .86]], ...hai(s => [[S(.19, 10, 7), chan, [s * .22, .13, .14], O, [1, .7, 1.4]], [new THREE.CapsuleGeometry(.105, .28, 3, 8), c, [s * (vui ? .53 : .46), vui ? .95 : .66, .08], [0, 0, s * (vui ? 2.5 : .45)]], [S(.12, 8, 6), chan, [s * (vui ? .65 : .55), vui ? 1.12 : .48, .1]]])];
// vui: giơ hai tay
export const CON = {
  meo: v => merge([...than(0xffa23d, 0xfff0d6, 0xfff0d6, v), [S(.56, 20, 14), 0xffa23d, [0, 1.5, 0], O, [1.1, .92, .92]], ...hai(s => [[Co(.22, .4, 4), 0xffa23d, [s * .36, 2.02, 0], [0, .78, -s * .25]], [Co(.13, .26, 4), 0xffb3cf, [s * .355, 1.99, .09], [0, .78, -s * .25]], [S(.16, 10, 7), 0xfff6e6, [s * .1, 1.34, .44], O, [1, .78, .6]], ...[-.05, .05].map(d => [Cy(.011, .011, .36, 4), 0xffffff, [s * .43, 1.37 + d, .42], [0, s * .5, X + s * d * 3]])]), [S(.055, 8, 6), 0xff6f8f, [0, 1.42, .55], O, [1.2, .8, .7]], ...mat2(.23, 1.56, .46, 1.15), ...ma(.4, 1.36, .36), ...cuoi(1.335, .545), [To(.3, .09, 3.6, 12), 0xffa23d, [.62, .55, -.25], [0, 0, -1.9]], [S(.1, 8, 6), 0xd9731a, [.55, .86, -.25]], [To(.28, .055), 0x2ec4ff, [0, 1.03, 0], [X, 0, 0]], [S(.085, 8, 6), 0xffd23f, [0, .97, .32]]]),
  vit: v => merge([[S(.5), 0xffd83d, [0, .62, 0], O, [1.02, .98, 1]], [S(.37), 0xfff0a0, [0, .55, .2], O, [1, .95, .86]], ...hai(s => [[S(.24, 10, 8), 0xffc21f, [s * .52, v ? .88 : .64, .02], [0, 0, s * (v ? 2.3 : .35)], [.45, 1.35, .95]], [S(.19, 10, 6), 0xff8a2b, [s * .21, .08, .2], O, [1, .4, 1.5]]]), [S(.51, 20, 14), 0xffd83d, [0, 1.46, 0], O, [1.03, .97, .95]], [S(.2, 12, 8), 0xff8a2b, [0, 1.38, .52], O, [1.35, .42, 1.15]], [S(.17, 10, 6), 0xe86f12, [0, 1.31, .49], O, [1.15, .35, 1]], ...[-.12, 0, .12].map(x => [S(.06, 6, 5), 0xffd83d, [x, 2 - Math.abs(x) * .5, 0], [0, 0, -x * 5], [.8, 2.2, .8]]), ...mat2(.23, 1.57, .43, 1.1), ...ma(.37, 1.36, .36)])
};
// Vệt sơn cho chủ đề Màu sắc, cũng dùng làm hình trong trang
const SON = 'M50 8c9 0 10 12 18 13s17-6 22 2-5 15-3 23 11 12 8 21-16 4-22 11-4 16-14 16-10-12-18-13-16 8-23 2 2-15-1-22S5 50 7 41s15-5 20-11S36 8 50 8z';
export const sonSvg = c => `<svg viewBox="0 0 100 100"><path d="${SON}" fill="${c}" stroke="#2a225744" stroke-width="3"/><ellipse cx="38" cy="32" rx="9" ry="6" fill="#fff" opacity=".45" transform="rotate(-30 38 32)"/></svg>`;
export function sonVe(c) {
  const v = document.createElement('canvas'); v.width = v.height = 256; const g = v.getContext('2d'); g.scale(2.56, 2.56); const p = new Path2D(SON); g.fillStyle = c; g.fill(p); g.strokeStyle = '#2a225744'; g.lineWidth = 2.5; g.stroke(p); g.globalAlpha = .45; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(38, 32, 9, 6, -.52, 0, 7); g.fill(); return v;
}
export function hoiVe() { // dấu hỏi cho mức Khó
  const v = document.createElement('canvas'); v.width = v.height = 256; const g = v.getContext('2d'); g.fillStyle = '#7a5cf0'; g.strokeStyle = '#fff'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffd23f'; g.font = '800 170px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText('?', 128, 188); return v;
}
