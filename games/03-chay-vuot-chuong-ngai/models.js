// Nhân vật và đồ vật, dựng từ khối đơn giản
import * as THREE from 'three';
import { merge } from '../../shared/kit3d.js';
const S = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h), Cy = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), Co = (r, h, n = 4) => new THREE.ConeGeometry(r, h, n), Cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
const X = Math.PI / 2;

export const THU = [
  { ten: 'Thỏ', main: 0x2ec4ff, dark: 0x1486d6, belly: 0xffffff, scarf: 0xffd23f, tai: 'tho' },
  { ten: 'Cáo', main: 0xff8a2b, dark: 0xd95f0e, belly: 0xfff3df, scarf: 0x37d67a, tai: 'cao' }
];
// Mặt quay về -z (hướng chạy), camera nhìn từ sau lưng
export function animal(k, mat) {
  const t = THU[k], root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mk = (parts, x, y, z, parent = body) => { const m = new THREE.Mesh(merge(parts), mat); m.position.set(x, y, z); parent.add(m); return m; };
  const torso = mk([[S(.36), t.main, [0, 0, 0], [0, 0, 0], [1, 1.08, .88]], [S(.27), t.belly, [0, -.03, -.13], [0, 0, 0], [1, 1.05, .9]],
    [new THREE.TorusGeometry(.25, .085, 8, 18), t.scarf, [0, .3, 0], [X, 0, 0]], [Bx(.14, .34, .07), t.scarf, [.16, .14, .31], [.25, 0, .25]]], 0, .72, 0);
  const ears = t.tai === 'tho'
    ? [[S(.12), t.main, [-.2, .62, .02], [0, 0, .16], [1, 2.9, .7]], [S(.12), t.main, [.2, .62, .02], [0, 0, -.3], [1, 2.9, .7]], [S(.07), 0xffb3cf, [-.2, .6, -.05], [0, 0, .16], [1, 3.3, .7]], [S(.07), 0xffb3cf, [.2, .6, -.05], [0, 0, -.3], [1, 3.3, .7]]]
    : [[Co(.2, .42), t.main, [-.28, .46, 0], [0, .78, .28]], [Co(.2, .42), t.main, [.28, .46, 0], [0, .78, -.28]], [Co(.11, .2), t.dark, [-.33, .62, 0], [0, .78, .28]], [Co(.11, .2), t.dark, [.33, .62, 0], [0, .78, -.28]]];
  const head = mk([[S(.43, 18, 14), t.main, [0, 0, 0], [0, 0, 0], [1.06, .95, .95]], [S(.22), t.belly, [0, -.12, -.3], [0, 0, 0], [1.25, .8, .75]], [S(.06), 0x2a2257, [0, -.04, -.47]],
    [S(.075), 0x2a2257, [-.18, .07, -.37]], [S(.075), 0x2a2257, [.18, .07, -.37]], [S(.028), 0xffffff, [-.165, .1, -.435]], [S(.028), 0xffffff, [.195, .1, -.435]], ...ears], 0, 1.36, 0);
  const limb = (x, y, r, l, foot) => mk([[Cap(r, l), t.main, [0, -l / 2 - .04, 0]], [S(r * 1.35), foot ? t.dark : t.belly, [0, -l - .06, foot ? -.05 : 0], [0, 0, 0], foot ? [1, .75, 1.5] : 1]], x, y, 0);
  const aL = limb(-.36, .92, .095, .24), aR = limb(.36, .92, .095, .24), lL = limb(-.17, .46, .12, .22, 1), lR = limb(.17, .46, .12, .22, 1);
  const tail = t.tai === 'tho' ? mk([[S(.16), 0xffffff]], 0, .56, .36) : mk([[S(.18), t.main, [0, .1, .22], [-.6, 0, 0], [1, 1, 1.9]], [S(.13), 0xffffff, [0, .3, .5], [-.6, 0, 0], [1, 1, 1.35]]], 0, .52, .24);
  return { root, body, torso, head, aL, aR, lL, lR, tail };
}

export const LANE = 1.5;
const stripes = (len, r, a, b, n) => Array.from({ length: n }, (_, i) => [Cy(r, r, len / n, 12), i % 2 ? a : b, [-len / 2 + len / n * (i + .5), 0, 0], [0, 0, X]]);
export function shapes() {
  const W = LANE * 3, lift = (ps, y) => ps.map(p => [p[0], p[1], [p[2][0], p[2][1] + y, p[2][2]], p[3], p[4]]);
  const star = new THREE.OctahedronGeometry(.11);
  const checker = []; for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) checker.push([Bx(W / 12 + .03, .26, .24), (i + j) % 2 ? 0x2a2257 : 0xffffff, [-W / 2 - .17 + (W + .34) / 12 * (i + .5), 3.34 + j * .76, 0]]);
  return {
    coin: merge([[Cy(.34, .34, .1, 20), 0xffc21f, [0, 0, 0], [X, 0, 0]], [Cy(.24, .24, .13, 16), 0xffe680, [0, 0, 0], [X, 0, 0]]]),
    heart: merge([[S(.22), 0xff3d6e, [-.16, .1, 0]], [S(.22), 0xff3d6e, [.16, .1, 0]], [Co(.35, .5, 14), 0xff3d6e, [0, -.2, 0], [Math.PI, 0, 0], [1, 1, .62]]]),
    drum: merge([[Cy(.56, .56, .4, 18), 0xff4d6d, [0, .2, 0]], [Cy(.57, .57, .36, 18), 0xffffff, [0, .57, 0]], [Cy(.56, .56, .4, 18), 0xff4d6d, [0, .95, 0]], [S(.5, 16, 8), 0xffffff, [0, 1.13, 0], [0, 0, 0], [1, .42, 1]]]),
    hurdle: merge([...lift(stripes(W, .13, 0xff4d6d, 0xffffff, 9), .58), ...[-1, 1].flatMap(s => [[Cy(.12, .16, .72, 10), 0x7f6bf0, [s * W / 2, .34, 0]], [S(.2), 0xffd23f, [s * W / 2, .76, 0]]])]),
    bar: merge([...lift(stripes(W, .2, 0xffc21f, 0xff8a2b, 9), 1.52), ...[-1, 1].flatMap(s => [[Cy(.13, .18, 1.7, 10), 0x37bd78, [s * W / 2, .85, 0]], [S(.28), 0xffc21f, [s * W / 2, 1.76, 0]]]),
      ...[-1.4, -.7, 0, .7, 1.4].map(x => [Co(.15, .26, 8), 0xff4d6d, [x, 1.22, 0], [Math.PI, 0, 0]])]),
    gate: merge([...checker, [Bx(W + .34, .52, .3), 0xffd23f, [0, 3.72, 0]], ...[-1, 1].flatMap(s => [[Cy(.17, .17, 4.2, 12), 0xffffff, [s * (W / 2 + .2), 2, 0]], [S(.32), 0xff4d6d, [s * (W / 2 + .2), 4.3, 0]]])]),
    trunk: merge([[Cy(.16, .24, 1.2, 8), 0xa8683c, [0, .6, 0]]]),
    crown: merge([[S(.95, 12, 9), 0xffffff, [0, 1.9, 0]], [S(.62, 10, 8), 0xf2f2f2, [.62, 1.55, .2]], [S(.58, 10, 8), 0xe8e8e8, [-.6, 1.6, -.1]], [S(.5, 10, 8), 0xffffff, [.1, 2.6, 0]]]),
    hill: merge([[S(1, 22, 12), 0xffffff]]),
    cloud: merge([[S(1, 10, 8), 0xffffff], [S(.75, 10, 8), 0xffffff, [1, -.15, 0]], [S(.7, 10, 8), 0xffffff, [-1, -.2, 0]], [S(.5, 8, 6), 0xffffff, [1.7, -.35, 0]]]),
    star
  };
}
