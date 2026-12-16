// Khán đài, chỗ ngồi, bảng đèn của nhà thi đấu. Dùng cho Bóng bàn (04) và Xuyên tường (06).
import * as THREE from 'three';
const X = Math.PI / 2, Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), Cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
const arc = (r0, r1, a0, a1, n = 40) => new THREE.RingGeometry(r0, r1, n, 1, a0, a1 - a0).rotateX(-X); // góc 0 = +x, π/2 = -z (phía xa)
export const R0 = 13.5; // bán kính sân
// Các phần để đưa vào merge(): khán đài vòng cung 5 bậc, tường sau, cổng sân khấu
export function khanDai() {
  const tiers = [], wall = (r, y0, y1, c) => [new THREE.CylinderGeometry(r, r, y1 - y0, 40, 1, true, Math.PI * .42, Math.PI * 1.16), c, [0, (y0 + y1) / 2, 0]];
  for (let i = 0; i < 5; i++) { const r = R0 + i * 1.5, y = 1.5 + i * 1.05; tiers.push(wall(r, y - 1.05, y, i % 2 ? 0x1c2c8f : 0x2438ab), [arc(r, r + 1.5, -.25, Math.PI + .25), 0x18247a, [0, y, 0]]); }
  return [...tiers, [new THREE.CylinderGeometry(R0 + 7.6, R0 + 7.6, 12, 40, 1, true, Math.PI * .42, Math.PI * 1.16), 0x0f1657, [0, 10, 0]],
    [Bx(6.4, 8.4, .5), 0x1b2fc0, [0, 4.2, -R0 + .45]], ...[-2.1, 0, 2.1].map(x => [Bx(1.7, 7.4, .2), 0x2f55ff, [x, 4, -R0 + .75]]), ...[-3.3, 3.3].map(x => [Cy(.28, .28, 9, 10), 0xffd23f, [x, 4.5, -R0 + .6]])];
}
// Chỗ ngồi khán giả: [x, y, z, hướng]
export function seats() {
  const out = [];
  for (let i = 0; i < 5; i++) { const r = R0 + .75 + i * 1.5, y = 1.5 + i * 1.05, n = 34 + i * 3; for (let j = 0; j < n; j++) { const a = -.12 + (Math.PI + .24) * (j + (i % 2) * .5) / n, x = Math.cos(a) * r, z = -Math.sin(a) * r; if (z < -8 && Math.abs(x) < 4) continue; out.push([x, y, z, Math.atan2(-x, -z)]); } }
  return out;
}
// Bảng đèn quanh sân, vẽ chữ bằng canvas. chu: 4 câu ngắn
export function boards(chu) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#12207d'; g.fillRect(0, 0, 1024, 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 40px "Baloo 2",sans-serif';
  chu.forEach((t, i) => { g.fillStyle = ['#2f6bff', '#ff3d78', '#16b5a0', '#ff9a1f'][i]; g.beginPath(); g.roundRect(i * 256 + 8, 6, 240, 52, 12); g.fill(); g.fillStyle = '#fff'; g.fillText(t, i * 256 + 128, 35, 226); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -4; t.anisotropy = 4;
  return { geo: new THREE.CylinderGeometry(R0 - .1, R0 - .1, 1.15, 48, 1, true, Math.PI * .42, Math.PI * 1.16), tex: t };
}
