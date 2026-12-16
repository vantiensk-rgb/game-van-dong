// Đồ nghề chung cho các map.
// Mỗi map: { id, ten, nen (độ cao mặt đất), man: [3 màn: ten, sky [trên, dưới], ground, hill, nang (màu nắng, có thể bỏ)], tao(k) }
// tao(k): k.batch(hình, vật liệu, số lượng tối đa) tạo nhóm vật; trả về { cua: { drum, hurdle, bar, gate }, ve(c) }, ve chạy mỗi khung hình.
// Giữ nguyên ở mọi map để bé không phải học lại: vật thấp ngang đường = nhảy, vật ngang đầu = ngồi, vật đứng ở một làn = né.
import * as THREE from 'three';
import { merge } from '../../../shared/kit3d.js';
import { LANE } from '../models.js';
export { THREE, merge, LANE };
export const X = Math.PI / 2, W = LANE * 3, ROW = 2, ROWS = 46;
export const S = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h), Cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z),
  Co = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), To = (r, t, a = 6, b = 16) => new THREE.TorusGeometry(r, t, a, b), Da = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
export const rnd = (a, b) => a + Math.random() * (b - a), mau = a => a.map(c => new THREE.Color(c));
export const nhieu = (n, f) => Array.from({ length: n }, (_, i) => f(i, i % 2 ? 1 : -1)); // f(thứ tự, bên phải 1 / bên trái -1)
export const haiBen = f => [-1, 1].flatMap(f);
export const soc = (len, r, a, b, n, y) => Array.from({ length: n }, (_, i) => [Cy(r, r, len / n, 12), i % 2 ? a : b, [-len / 2 + len / n * (i + .5), y, 0], [0, 0, X]]); // thanh ngang sọc hai màu
// Cổng hết màn: ô cờ đen trắng ở mọi map, chỉ đổi màu cột
export function cong(cot, dinh, bang) {
  const ps = [];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) ps.push([Bx(W / 12 + .03, .26, .24), (i + j) % 2 ? 0x2a2257 : 0xffffff, [-W / 2 - .17 + (W + .34) / 12 * (i + .5), 3.34 + j * .76, 0]]);
  return merge([...ps, [Bx(W + .34, .52, .3), bang, [0, 3.72, 0]], ...haiBen(s => [[Cy(.17, .17, 4.2), cot, [s * (W / 2 + .2), 2, 0]], [S(.32), dinh, [s * (W / 2 + .2), 4.3, 0]]])]);
}
export const doi = () => merge([[S(1, 22, 12), 0xffffff]]);
// Mặt đường: 3 làn, mỗi hàng dài ROW. to(hàng, làn) trả về màu
export function matDuong(nhom, x, c, to) {
  for (let a = 0; a < ROWS; a++) { const row = c.row0 + a - 3, z = c.z0 - (a - 3) * ROW; for (let l = -1; l < 2; l++) nhom.put(x + l * LANE, -.15, z, 0, 1, 1, 1, to(row, l)); }
}
