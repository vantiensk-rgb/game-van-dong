import { THREE, merge, LANE, W, ROW, ROWS, X, S, Cy, Co, Da, rnd, mau, nhieu, haiBen, cong, doi, matDuong } from './chung.js';
const DAT = mau(['#d9a066', '#cf9459', '#e3ad74']), CO = new THREE.Color('#8fdc5a'), LA = mau(['#3fae5a', '#58c466', '#2f9a5c', '#7ecb4a']), BUOM = mau(['#ffd23f', '#ff7bb5', '#62c8ff', '#ff8a2b', '#ffffff']);
const khuc = (len, r, y) => [[Cy(r, r, len, 12), 0xa66a3c, [0, y, 0], [0, 0, X]], ...haiBen(s => [[Cy(r * .82, r * .82, .04, 12), 0xf0cf9a, [s * (len / 2 + .01), y, 0], [0, 0, X]]])];
export default {
  id: 'rung-xanh', ten: 'Rừng xanh', nen: -.2,
  man: [
    { ten: 'Rừng buổi sáng', sky: ['#6cc9ff', '#f2ffd2'], ground: '#86d45c', hill: '#5fbf7a' },
    { ten: 'Rừng giữa trưa', sky: ['#2fa4f5', '#c4f3ff'], ground: '#5fc552', hill: '#3aa566' },
    { ten: 'Rừng hoàng hôn', sky: ['#7a63d8', '#ffc27a'], ground: '#a9b84e', hill: '#7d6fb0', nang: '#ffb778' }
  ],
  tao(k) {
    const tile = k.batch(new THREE.BoxGeometry(LANE - .03, .3, ROW - .02), k.solid, ROWS * 6), co = k.batch(new THREE.BoxGeometry(1, 1, 1, 1, 1, 46), k.solid, 6), hill = k.batch(doi(), k.solid, 14);
    const than = k.batch(merge([[Cy(.2, .34, 2.6, 8), 0x9a6238, [0, 1.3, 0]], [Co(.2, .6, 5), 0x8a5530, [.28, .2, .1], [0, 0, .5]], [Co(.2, .6, 5), 0x8a5530, [-.28, .2, .1], [0, 0, -.5]]]), k.mat, 40);
    const tron = k.batch(merge([[S(1.25, 11, 7), 0xffffff, [0, 3.4, 0]], [S(.85, 8, 6), 0xeeeeee, [.95, 2.85, .2]], [S(.85, 8, 6), 0xe2e2e2, [-.9, 2.95, .1]], [S(.8, 8, 6), 0xffffff, [.15, 4.35, 0]]]), k.mat, 26);
    const thong = k.batch(merge([[Co(1.5, 1.9, 9), 0xe4e4e4, [0, 2.1, 0]], [Co(1.2, 1.7, 9), 0xf2f2f2, [0, 3.1, 0]], [Co(.85, 1.5, 9), 0xffffff, [0, 4.1, 0]]]), k.mat, 14);
    const nam = k.batch(merge([[Cy(.13, .18, .5, 8), 0xfff3df, [0, .25, 0]], [new THREE.SphereGeometry(.42, 14, 7, 0, Math.PI * 2, 0, X), 0xff4d5e, [0, .43, 0]], [Cy(.42, .42, .03, 14), 0xffe3d0, [0, .43, 0]], ...[[0, .83, .1], [.2, .72, .22], [-.24, .7, .18], [.02, .66, .34]].map(p => [S(.075, 5, 4), 0xffffff, p])]), k.mat, 16);
    const bui = k.batch(merge([[S(.5, 8, 5), 0x57c05a, [0, .25, 0]], [S(.36, 7, 5), 0x6ed06a, [.42, .18, .1]], [S(.36, 7, 5), 0x4ab154, [-.42, .18, 0]], ...[[.1, .7, .25], [.45, .45, .35], [-.4, .48, .28]].map((p, i) => [S(.09, 5, 4), [0xffd23f, 0xff8fc0, 0xffffff][i], p])]), k.mat, 20);
    const canh = k.batch(merge([[new THREE.CircleGeometry(.17, 10), 0xffffff, [.15, .07, 0]], [new THREE.CircleGeometry(.12, 10), 0xe8e8e8, [.12, -.13, 0]]]), k.haiMat, 20);
    const cay = nhieu(36, (i, s) => ({ d: i * 2.8, s, x: rnd(1.5, 13), k: rnd(.85, 1.45), c: LA[i % 4], t: i % 3 === 1 })), namM = nhieu(14, (i, s) => ({ d: i * 7.2 + 1, s, x: rnd(-.5, .7), k: rnd(.7, 1.25) })), buiM = nhieu(18, (i, s) => ({ d: i * 5.6 + 3, s, x: rnd(-.2, 5), k: rnd(.8, 1.5) }));
    const hills = nhieu(12, (i, s) => ({ d: i * 11, s, x: rnd(22, 36), w: rnd(10, 16), h: rnd(5, 9) })), buom = nhieu(8, (i, s) => ({ d: i * 12 + 4, s, x: rnd(.3, 2.2), y: rnd(1, 2.4), c: BUOM[i % 5] }));
    return {
      cua: {
        // tảng đá phủ rêu
        drum: k.batch(merge([[Da(.62, 1), 0x9aa3b5, [0, .45, 0], [.3, .5, 0], [1.02, 1.05, .9]], [Da(.34, 1), 0x828ca0, [.42, .22, .22]], [Da(.28, 1), 0xaab3c4, [-.44, .18, .24]], [S(.46, 12, 6), 0x6ecb55, [0, .92, 0], [0, 0, .1], [1.05, .42, 1]], [S(.1, 6, 5), 0xff8fc0, [.16, 1.14, .16]], [S(.08, 6, 5), 0xffffff, [-.14, 1.12, .2]]]), k.mat, 32),
        // khúc gỗ nằm ngang đường
        hurdle: k.batch(merge([...khuc(W + .5, .3, .36), ...[-1.9, -.5, 1].map(x => [Cy(.312, .312, .1, 12), 0x7d4c29, [x, .36, 0], [0, 0, X]]), ...[-1.2, .3, 1.7].map(x => [S(.24, 10, 6), 0x7ed957, [x, .6, 0], [0, 0, 0], [1.5, .4, 1]]), [Cy(.07, .1, .4, 7), 0xa66a3c, [-1.5, .76, 0], [0, 0, .5]], [S(.15, 7, 5), 0x7ed957, [-1.62, 1, 0], [0, 0, 0], [1.3, .6, 1]]]), k.mat, 14),
        // cành cây ngang đầu, dây leo rủ xuống
        bar: k.batch(merge([...khuc(W + .3, .17, 1.62),
          ...haiBen(s => [[Cy(.17, .26, 2.3, 9), 0x8a5530, [s * (W / 2 + .12), 1.1, 0]], [S(.52, 10, 7), 0x4fbf5c, [s * (W / 2 + .12), 2.35, 0]], [S(.36, 9, 6), 0x7ed957, [s * (W / 2 - .3), 2.02, .05]]]),
          ...[-1.6, -1, -.35, .35, 1, 1.6].flatMap((x, i) => [[S(.3, 9, 6), i % 2 ? 0x5fcf5a : 0x8fe05f, [x, 1.78, 0], [0, 0, 0], [1.15, .6, .9]], [Cy(.028, .028, .4, 5), 0x3f9a48, [x, 1.32, .06]], [S(.09, 6, 5), i % 2 ? 0xffd23f : 0xff6f9f, [x, 1.14, .06]]])]), k.mat, 14),
        gate: k.batch(cong(0x9a6238, 0x58c466, 0x8fe05f), k.mat, 4)
      },
      ve(c) {
        for (const x of c.duong) { matDuong(tile, x, c, (row, l) => DAT[(((row * 7 + l * 5) % 3) + 3) % 3]); for (const s of [-1, 1]) co.put(x + s * (W / 2 + .1), -.08, -38, 0, .22, .3, 92, CO); }
        for (const T of cay) { const z = c.cuon(T.d, 100.8), x = T.s * (c.le + T.x), g = T.k * (1 + Math.sin(c.now / 800 + T.d) * .012); than.put(x, -.25, z, 0, T.k); (T.t ? thong : tron).put(x, -.25, z, T.d, g, T.k, g, T.c); }
        for (const N of namM) nam.put(N.s * (c.le + N.x), -.2, c.cuon(N.d, 100.8), 0, N.k);
        for (const N of buiM) bui.put(N.s * (c.le + N.x), -.25, c.cuon(N.d, 100.8), N.d, N.k);
        for (const b of buom) { // hai cánh: cùng một hình, cánh kia quay nửa vòng
          const z = c.cuon(b.d, 96), v = c.now / 1000, x = b.s * (c.le + b.x) + Math.sin(v * 1.3 + b.d) * .7, y = b.y + Math.sin(v * 2.1 + b.d) * .4, m = .35 + Math.abs(Math.sin(v * 11 + b.d)) * .9;
          canh.put(x, y, z, .3, m, 1.2, 1.2, b.c); canh.put(x, y, z, Math.PI + .3, m, 1.2, 1.2, b.c);
        }
        for (const H of hills) hill.put(H.s * H.x, -1.2, c.cuon(H.d, 132) + 14, 0, H.w, H.h, H.w * .8, c.hill);
      }
    };
  }
};
