// Nhân vật cầm vợt, bàn, nhà thi đấu. Khối ít cạnh để iPad vẽ nhẹ.
import * as THREE from 'three';
import { merge } from '../../shared/kit3d.js';
const S = (r, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h), Cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), Co = (r, h, n = 4) => new THREE.ConeGeometry(r, h, n), Cap = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8), X = Math.PI / 2;
export const THU = [
  { ten: 'Thỏ', main: 0x2ec4ff, dark: 0x1486d6, belly: 0xffffff, scarf: 0xffd23f, limb: 0x2ec4ff, vot: 0xff3355, tai: 'tho' },
  { ten: 'Cáo', main: 0xff8a2b, dark: 0xd95f0e, belly: 0xfff3df, scarf: 0x37d67a, limb: 0xff8a2b, vot: 0x1fd08f, tai: 'cao' },
  { ten: 'Gấu', main: 0xb9794a, dark: 0x8a5530, belly: 0xffe3bd, scarf: 0xff4d6d, limb: 0xb9794a, vot: 0xffc21f, tai: 'gau' },
  { ten: 'Gấu trúc', main: 0xffffff, dark: 0x3a3560, belly: 0xffffff, scarf: 0xa879ff, limb: 0x3a3560, vot: 0xa879ff, tai: 'truc' }
];
// Mặt quay về -z. ghost: vẽ 2 lượt (độ sâu trước, màu sau) để lúc mờ không thấy các khối chồng nhau.
export function animal(k, mat, matVot, ghost) {
  const t = THU[k], root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mk = (p, x, y, z) => {
    const m = new THREE.Mesh(merge(p), mat); m.position.set(x, y, z); body.add(m);
    if (ghost) { const d = new THREE.Mesh(m.geometry, ghost); d.renderOrder = 5; m.renderOrder = 6; m.add(d); }
    return m;
  };
  mk([[S(.36), t.main, [0, 0, 0], [0, 0, 0], [1, 1.08, .88]], [S(.27), t.belly, [0, -.03, -.13], [0, 0, 0], [1, 1.05, .9]],
    [new THREE.TorusGeometry(.25, .085, 6, 14), t.scarf, [0, .3, 0], [X, 0, 0]], [Bx(.14, .34, .07), t.scarf, [.16, .14, .31], [.25, 0, .25]]], 0, .72, 0);
  const round = c => [-1, 1].flatMap(s => [[S(.16, 10, 8), c, [s * .32, .35, .02], [0, 0, 0], [1, 1, .6]], [S(.09, 8, 6), t.tai === 'gau' ? t.belly : c, [s * .32, .35, -.06], [0, 0, 0], [1, 1, .6]]]);
  const ears = {
    tho: [-1, 1].flatMap(s => [[S(.12), t.main, [s * .2, .62, .02], [0, 0, s < 0 ? .16 : -.3], [1, 2.9, .7]], [S(.07, 8, 8), 0xffb3cf, [s * .2, .6, -.05], [0, 0, s < 0 ? .16 : -.3], [1, 3.3, .7]]]),
    cao: [-1, 1].flatMap(s => [[Co(.2, .42), t.main, [s * .28, .46, 0], [0, .78, -s * .28]], [Co(.106, .21), t.dark, [s * .311, .568, 0], [0, .78, -s * .28]]]),
    gau: round(t.dark), truc: round(t.dark)
  }[t.tai];
  const patch = t.tai === 'truc' ? [-1, 1].map(s => [S(.13, 10, 8), t.dark, [s * .19, .06, -.31], [0, 0, s * .5], [.9, 1.2, .6]]) : [];
  const head = mk([[S(.43, 18, 14), t.main, [0, 0, 0], [0, 0, 0], [1.06, .95, .95]], [S(.22), t.belly, [0, -.12, -.3], [0, 0, 0], [1.25, .8, .75]], [S(.06, 8, 6), 0x2a2257, [0, -.04, -.47]], ...patch,
    ...[-1, 1].flatMap(s => [[S(.075, 10, 8), 0x2a2257, [s * .18, .07, -.375]], [S(.03, 6, 5), 0xffffff, [s * .18 + .015, .1, -.44]], [S(.06, 8, 6), 0xff9db5, [s * .3, -.1, -.31], [0, 0, 0], [1, .7, .5]]]), ...ears], 0, 1.36, 0);
  const limb = (x, y, r, l, foot) => mk([[Cap(r, l), t.limb, [0, -l / 2 - .04, 0]], [S(r * 1.35, 10, 8), foot || t.tai === 'truc' ? t.dark : t.belly, [0, -l - .06, foot ? -.05 : 0], [0, 0, 0], foot ? [1, .75, 1.5] : 1]], x, y, 0);
  const aL = limb(-.36, .92, .095, .24), aR = limb(.36, .92, .095, .24), lL = limb(-.17, .46, .12, .22, 1), lR = limb(.17, .46, .12, .22, 1);
  const tail = t.tai === 'cao' ? mk([[S(.18), t.main, [0, .1, .22], [-.6, 0, 0], [1, 1, 1.9]], [S(.13, 10, 8), 0xffffff, [0, .3, .5], [-.6, 0, 0], [1, 1, 1.35]]], 0, .52, .24) : mk([[S(.15, 10, 8), t.tai === 'tho' ? 0xffffff : t.dark]], 0, .56, .34);
  const vot = new THREE.Mesh(merge([[Cy(.36, .36, .11, 24), t.vot, [0, 0, .012], [X, 0, 0]], [Cy(.39, .39, .05, 24), 0xffe3ae, [0, 0, .012], [X, 0, 0]], [Cap(.065, .26), 0xe0a05a, [0, -.48, .012]]]), matVot);
  return { root, body, head, aL, aR, lL, lR, tail, vot };
}

export const BAN = { w: 4.6, l: 10.4, h: .98 };
const arc = (r0, r1, a0, a1, n = 40) => new THREE.RingGeometry(r0, r1, n, 1, a0, a1 - a0).rotateX(-X); // góc 0 = +x, π/2 = -z (phía xa)
export function shapes() {
  const { w, l, h } = BAN, net = [];
  for (let i = 0; i <= 18; i++) net.push([Bx(.025, .36, .025), 0xdfe6ff, [-2.52 + i * .28, h + .2, 0]]);
  for (let j = 0; j < 4; j++) net.push([Bx(5.04, .022, .025), 0xdfe6ff, [0, h + .07 + j * .09, 0]]);
  const RED = 0xc9203c, LINE = 0xff7f9a;
  // khán đài hình vòng cung, 5 bậc
  const tiers = [], wall = (r, y0, y1, c) => [new THREE.CylinderGeometry(r, r, y1 - y0, 40, 1, true, Math.PI * .42, Math.PI * 1.16), c, [0, (y0 + y1) / 2, 0]];
  for (let i = 0; i < 5; i++) { const r = R0 + i * 1.5, y = 1.5 + i * 1.05; tiers.push(wall(r, y - 1.05, y, i % 2 ? 0x1c2c8f : 0x2438ab), [arc(r, r + 1.5, -.25, Math.PI + .25), 0x18247a, [0, y, 0]]); }
  return {
    table: merge([[Bx(w + .16, .16, l + .16), 0x1a1466, [0, h - .13, 0]], [Bx(w, .12, l), 0x2f55ff, [0, h - .06, 0]],
      ...[-1, 1].map(s => [Bx(.1, .02, l), 0xffffff, [s * (w / 2 - .05), h + .004, 0]]), ...[-1, 1].map(s => [Bx(w, .02, .12), 0xffffff, [0, h + .006, s * (l / 2 - .06)]]), [Bx(.06, .02, l), 0xffffff, [0, h + .004, 0]],
      ...[-1, 1].flatMap(a => [-1, 1].map(b => [Cy(.12, .09, .9, 8), 0xc9d2ff, [a * 1.8, .42, b * 4]])),
      ...net, [Bx(5.1, .07, .06), 0xffffff, [0, h + .42, 0]], ...[-1, 1].flatMap(s => [[Cy(.06, .06, .55, 8), 0xffd23f, [s * 2.55, h + .18, 0]], [S(.1, 8, 6), 0xffd23f, [s * 2.55, h + .48, 0]]])]),
    arena: merge([[new THREE.CircleGeometry(R0, 48).rotateX(-X), RED], [new THREE.RingGeometry(8.6, 8.8, 56).rotateX(-X), LINE, [0, .02, 0]], [new THREE.RingGeometry(R0 - .5, R0 - .3, 56).rotateX(-X), LINE, [0, .02, 0]],
      [new THREE.PlaneGeometry(6.2, 22).rotateX(-X), 0x2a1038, [0, .03, 0]], ...[-1, 1].flatMap(s => [[new THREE.PlaneGeometry(.14, 22).rotateX(-X), LINE, [s * 3.1, .04, 0]], [new THREE.RingGeometry(1.7, 1.9, 32).rotateX(-X), LINE, [s * 5.9, .03, 5]], [new THREE.RingGeometry(1.7, 1.9, 32).rotateX(-X), LINE, [s * 5.9, .03, -5]]]),
      ...tiers, [new THREE.CylinderGeometry(R0 + 7.6, R0 + 7.6, 12, 40, 1, true, Math.PI * .42, Math.PI * 1.16), 0x0f1657, [0, 10, 0]],
      // cổng sân khấu giữa khán đài
      [Bx(6.4, 8.4, .5), 0x1b2fc0, [0, 4.2, -R0 + .45]], ...[-2.1, 0, 2.1].map(x => [Bx(1.7, 7.4, .2), 0x2f55ff, [x, 4, -R0 + .75]]), ...[-3.3, 3.3].map(x => [Cy(.28, .28, 9, 10), 0xffd23f, [x, 4.5, -R0 + .6]])]),
    fan: merge([[S(.36, 7, 5), 0xffffff, [0, .3, 0], [0, 0, 0], [1, 1.15, .9]], [S(.34, 8, 6), 0xffffff, [0, .86, 0]], [Co(.12, .26, 4), 0xffffff, [-.22, 1.2, 0], [0, 0, .35]], [Co(.12, .26, 4), 0xffffff, [.22, 1.2, 0], [0, 0, -.35]],
      [new THREE.OctahedronGeometry(.06), 0x15103a, [-.13, .9, .3]], [new THREE.OctahedronGeometry(.06), 0x15103a, [.13, .9, .3]], [S(.12, 5, 4), 0xffffff, [-.42, .62, .1]], [S(.12, 5, 4), 0xffffff, [.42, .62, .1]]]),
    beam: new THREE.CylinderGeometry(.25, 2.6, 15, 18, 1, true)
  };
}
export const R0 = 13.5; // bán kính sân
// Chỗ ngồi khán giả: [x, y, z, hướng]
export function seats() {
  const out = [];
  for (let i = 0; i < 5; i++) { const r = R0 + .75 + i * 1.5, y = 1.5 + i * 1.05, n = 34 + i * 3; for (let j = 0; j < n; j++) { const a = -.12 + (Math.PI + .24) * (j + (i % 2) * .5) / n, x = Math.cos(a) * r, z = -Math.sin(a) * r; if (z < -8 && Math.abs(x) < 4) continue; out.push([x, y, z, Math.atan2(-x, -z)]); } }
  return out;
}
// Bảng đèn quanh sân, vẽ chữ bằng canvas
export function boards() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#12207d'; g.fillRect(0, 0, 1024, 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 40px "Baloo 2",sans-serif';
  ['BÓNG BÀN', 'CỐ LÊN!', 'VUI KHỎE', 'GIỎI QUÁ!'].forEach((t, i) => { g.fillStyle = ['#2f6bff', '#ff3d78', '#16b5a0', '#ff9a1f'][i]; g.beginPath(); g.roundRect(i * 256 + 8, 6, 240, 52, 12); g.fill(); g.fillStyle = '#fff'; g.fillText(t, i * 256 + 128, 35); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -4; t.anisotropy = 4;
  const geo = new THREE.CylinderGeometry(R0 - .1, R0 - .1, 1.15, 48, 1, true, Math.PI * .42, Math.PI * 1.16);
  return { geo, tex: t };
}
