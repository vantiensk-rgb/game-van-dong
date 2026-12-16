import { THREE, merge, LANE, W, ROW, ROWS, S, Cy, Co, rnd, mau, nhieu, soc, haiBen, cong, doi, matDuong } from './chung.js';
const RB = mau(['#ff6f9f', '#ffa24d', '#ffd84d', '#5fdc8f', '#4fc0ff', '#a884ff']), RB2 = RB.map(c => c.clone().lerp(new THREE.Color('#fff'), .22)), TREE = mau(['#ff8a2b', '#37bd78', '#ff5c9d', '#3f8cff', '#59d06c']), TRANG = new THREE.Color('#fff');
export default {
  id: 'cau-vong', ten: 'Cầu vồng', nen: -1.1,
  man: [
    { ten: 'Cầu vồng kẹo ngọt', sky: ['#b89bff', '#ffc4ee'], ground: '#f3a8ec', hill: '#57cf9a' },
    { ten: 'Cầu trời mây', sky: ['#3fa9ff', '#c9f1ff'], ground: '#86d8ff', hill: '#3fc47c' },
    { ten: 'Cầu hoàng hôn', sky: ['#7a5cff', '#ffb27a'], ground: '#ff9a8b', hill: '#8b6be8' }
  ],
  tao(k) {
    const tile = k.batch(new THREE.BoxGeometry(LANE - .07, .3, ROW - .07), k.solid, ROWS * 6), rail = k.batch(new THREE.BoxGeometry(1, 1, 1, 1, 1, 46), k.solid, 6), hill = k.batch(doi(), k.solid, 14);
    const trunk = k.batch(merge([[Cy(.16, .24, 1.2, 8), 0xa8683c, [0, .6, 0]]]), k.mat, 30);
    const crown = k.batch(merge([[S(.95, 12, 9), 0xffffff, [0, 1.9, 0]], [S(.62, 10, 8), 0xf2f2f2, [.62, 1.55, .2]], [S(.58, 10, 8), 0xe8e8e8, [-.6, 1.6, -.1]], [S(.5, 10, 8), 0xffffff, [.1, 2.6, 0]]]), k.mat, 30);
    const trees = nhieu(28, (i, s) => ({ d: i * 3.6, s, x: rnd(1.6, 12), k: rnd(.8, 1.5), c: TREE[i % 5] })), hills = nhieu(12, (i, s) => ({ d: i * 11, s, x: rnd(22, 36), w: rnd(9, 15), h: rnd(3, 6) }));
    return {
      cua: {
        drum: k.batch(merge([[Cy(.56, .56, .4, 18), 0xff4d6d, [0, .2, 0]], [Cy(.57, .57, .36, 18), 0xffffff, [0, .57, 0]], [Cy(.56, .56, .4, 18), 0xff4d6d, [0, .95, 0]], [S(.5, 16, 8), 0xffffff, [0, 1.13, 0], [0, 0, 0], [1, .42, 1]]]), k.mat, 32),
        hurdle: k.batch(merge([...soc(W, .13, 0xff4d6d, 0xffffff, 9, .58), ...haiBen(s => [[Cy(.12, .16, .72, 10), 0x7f6bf0, [s * W / 2, .34, 0]], [S(.2), 0xffd23f, [s * W / 2, .76, 0]]])]), k.mat, 14),
        bar: k.batch(merge([...soc(W, .2, 0xffc21f, 0xff8a2b, 9, 1.52), ...haiBen(s => [[Cy(.13, .18, 1.7, 10), 0x37bd78, [s * W / 2, .85, 0]], [S(.28), 0xffc21f, [s * W / 2, 1.76, 0]]]), ...[-1.4, -.7, 0, .7, 1.4].map(x => [Co(.15, .26, 8), 0xff4d6d, [x, 1.22, 0], [Math.PI, 0, 0]])]), k.mat, 14),
        gate: k.batch(cong(0xffffff, 0xff4d6d, 0xffd23f), k.mat, 4)
      },
      ve(c) {
        c.duong.forEach((x, i) => {
          matDuong(tile, x, c, (row, l) => ((row + l) & 1 ? RB : RB2)[((Math.floor(row / 3) % 6) + 6 + i * 3) % 6]);
          for (const s of [-1, 1]) rail.put(x + s * (W / 2 + .07), -.04, -38, 0, .14, .42, 92, TRANG);
        });
        for (const T of trees) { const z = c.cuon(T.d, 100.8), x = T.s * (c.le + T.x); trunk.put(x, -1.15, z, 0, T.k); crown.put(x, -1.15, z, 0, T.k * (1 + Math.sin(c.now / 700 + T.d) * .015), T.k, T.k, T.c); }
        for (const H of hills) hill.put(H.s * H.x, -1.6, c.cuon(H.d, 132) + 14, 0, H.w, H.h, H.w * .8, c.hill);
      }
    };
  }
};
