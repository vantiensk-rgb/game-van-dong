// Nhân vật cầm vợt, bàn, nhà thi đấu. Khối ít cạnh để iPad vẽ nhẹ.
import * as THREE from 'three';
import { merge } from '../../shared/kit3d.js';
import { R0, khanDai, boards as bang } from '../../shared/khan-dai.js';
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
export function shapes() {
  const { w, l, h } = BAN, net = [];
  for (let i = 0; i <= 18; i++) net.push([Bx(.025, .36, .025), 0xdfe6ff, [-2.52 + i * .28, h + .2, 0]]);
  for (let j = 0; j < 4; j++) net.push([Bx(5.04, .022, .025), 0xdfe6ff, [0, h + .07 + j * .09, 0]]);
  const RED = 0xc9203c, LINE = 0xff7f9a;
  return {
    table: merge([[Bx(w + .16, .16, l + .16), 0x1a1466, [0, h - .13, 0]], [Bx(w, .12, l), 0x2f55ff, [0, h - .06, 0]],
      ...[-1, 1].map(s => [Bx(.1, .02, l), 0xffffff, [s * (w / 2 - .05), h + .004, 0]]), ...[-1, 1].map(s => [Bx(w, .02, .12), 0xffffff, [0, h + .006, s * (l / 2 - .06)]]), [Bx(.06, .02, l), 0xffffff, [0, h + .004, 0]],
      ...[-1, 1].flatMap(a => [-1, 1].map(b => [Cy(.12, .09, .9, 8), 0xc9d2ff, [a * 1.8, .42, b * 4]])),
      ...net, [Bx(5.1, .07, .06), 0xffffff, [0, h + .42, 0]], ...[-1, 1].flatMap(s => [[Cy(.06, .06, .55, 8), 0xffd23f, [s * 2.55, h + .18, 0]], [S(.1, 8, 6), 0xffd23f, [s * 2.55, h + .48, 0]]])]),
    arena: merge([[new THREE.CircleGeometry(R0, 48).rotateX(-X), RED], [new THREE.RingGeometry(8.6, 8.8, 56).rotateX(-X), LINE, [0, .02, 0]], [new THREE.RingGeometry(R0 - .5, R0 - .3, 56).rotateX(-X), LINE, [0, .02, 0]],
      [new THREE.PlaneGeometry(6.2, 22).rotateX(-X), 0x2a1038, [0, .03, 0]], ...[-1, 1].flatMap(s => [[new THREE.PlaneGeometry(.14, 22).rotateX(-X), LINE, [s * 3.1, .04, 0]], [new THREE.RingGeometry(1.7, 1.9, 32).rotateX(-X), LINE, [s * 5.9, .03, 5]], [new THREE.RingGeometry(1.7, 1.9, 32).rotateX(-X), LINE, [s * 5.9, .03, -5]]]),
      ...khanDai()]),
    fan: merge([[S(.36, 7, 5), 0xffffff, [0, .3, 0], [0, 0, 0], [1, 1.15, .9]], [S(.34, 8, 6), 0xffffff, [0, .86, 0]], [Co(.12, .26, 4), 0xffffff, [-.22, 1.2, 0], [0, 0, .35]], [Co(.12, .26, 4), 0xffffff, [.22, 1.2, 0], [0, 0, -.35]],
      [new THREE.OctahedronGeometry(.06), 0x15103a, [-.13, .9, .3]], [new THREE.OctahedronGeometry(.06), 0x15103a, [.13, .9, .3]], [S(.12, 5, 4), 0xffffff, [-.42, .62, .1]], [S(.12, 5, 4), 0xffffff, [.42, .62, .1]]]),
    beam: new THREE.CylinderGeometry(.25, 2.6, 15, 18, 1, true)
  };
}
export { seats, R0 } from '../../shared/khan-dai.js';
export const boards = () => bang(['BÓNG BÀN', 'CỐ LÊN!', 'VUI KHỎE', 'GIỎI QUÁ!']);
