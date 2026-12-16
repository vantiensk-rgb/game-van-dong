import { THREE, merge, LANE, W, ROW, ROWS, X, S, Cy, Bx, Co, To, rnd, mau, nhieu, soc, haiBen, cong, doi, matDuong } from './chung.js';
const GO = mau(['#ffd9a0', '#f5c584', '#ffe3b5']), DAY = new THREE.Color('#fff1cf'), BUOM = mau(['#ff5c7a', '#ffd23f', '#ffffff', '#ff8a2b', '#a884ff']), BOT = new THREE.Color('#ffffff');
// cánh buồm tam giác
const tam = (a, b, h) => { const g = new THREE.Shape(); g.moveTo(a, 0); g.lineTo(b, 0); g.lineTo(a, h); return new THREE.ExtrudeGeometry(g, { depth: .05, bevelEnabled: false }); };
export default {
  id: 'bien-khoi', ten: 'Biển khơi', nen: -.9,
  man: [
    { ten: 'Biển buổi sáng', sky: ['#59c3ff', '#fff0cf'], ground: '#3cc6e0', hill: '#6fd08a' },
    { ten: 'Biển giữa trưa', sky: ['#1f9bff', '#bdf1ff'], ground: '#1fa9e6', hill: '#4cc27a' },
    { ten: 'Biển hoàng hôn', sky: ['#6a55d8', '#ffae7a'], ground: '#5c86dd', hill: '#8a68c4', nang: '#ffb27a' }
  ],
  tao(k) {
    // cầu gỗ: mỗi ô là 2 tấm ván
    const tile = k.batch(merge(haiBen(s => [[Bx(LANE - .05, .26, ROW / 2 - .08), s > 0 ? 0xffffff : 0xe9e2da, [0, 0, s * ROW / 4]]])), k.mat, ROWS * 6), day = k.batch(new THREE.BoxGeometry(1, 1, 1, 1, 1, 46), k.solid, 6), hill = k.batch(doi(), k.solid, 14);
    const coc = k.batch(merge([[Cy(.13, .15, 1.9, 6), 0xa66a3c, [0, -.1, 0]], [S(.17, 7, 5), 0xff5c7a, [0, .88, 0]], [Cy(.16, .16, .1, 6), 0xffffff, [0, .62, 0]]]), k.mat, 100);
    const la = nhieu(6, i => { const a = i / 6 * Math.PI * 2; return [S(.75, 7, 4), i % 2 ? 0x3fb866 : 0x58cc70, [.45 + Math.cos(a) * .6, 3.3, Math.sin(a) * .6], [0, -a, -.35], [1, .12, .3]]; });
    const dao = k.batch(merge([[S(2.3, 16, 7), 0xffe2a0, [0, 0, 0], [0, 0, 0], [1, .24, .8]], [S(1.3, 12, 6), 0x7bd66a, [-.3, .3, -.2], [0, 0, 0], [1, .35, .8]], [Cy(.14, .17, 1.6, 7), 0xb57a45, [.08, 1.2, 0], [0, 0, -.1]], [Cy(.1, .14, 1.6, 7), 0xc4884f, [.3, 2.55, 0], [0, 0, -.2]], ...la, ...[[.3, 3.1, .15], [.58, 3.08, .12]].map(p => [S(.13, 7, 5), 0x8a5530, p])]), k.mat, 12);
    const than = k.batch(merge([[Cy(.62, .34, .62, 12), 0xff7043, [0, .25, 0], [0, 0, 0], [2.1, 1, .85]], [Cy(.64, .62, .12, 12), 0xffffff, [0, .58, 0], [0, 0, 0], [2.1, 1, .85]], [Cy(.05, .06, 3, 7), 0x8a5530, [0, 2, 0]]]), k.mat, 8), buom = k.batch(merge([[tam(.1, 1.35, 2.5), 0xffffff, [0, .85, 0]], [tam(-.1, -.95, 2), 0xe4e4e4, [0, .85, 0]]]), k.haiMat, 8);
    // cá heo, đầu quay về +x
    const heo = k.batch(merge([[S(.5, 14, 9), 0x4f8fe6, [0, 0, 0], [0, 0, 0], [1.9, .82, .8]], [S(.42, 12, 7), 0xffffff, [.08, -.12, 0], [0, 0, 0], [1.8, .75, .75]], [S(.17, 8, 6), 0x4f8fe6, [1, -.08, 0], [0, 0, 0], [1.7, .75, 1]], [Co(.2, .5, 6), 0x3b76cc, [-.05, .5, 0], [0, 0, .5], [1, 1, .4]],
      ...haiBen(s => [[Co(.17, .5, 6), 0x3b76cc, [-1.1, 0, s * .2], [s * 1.2, 0, 1.2], [1, 1, .5]], [S(.055, 6, 5), 0x1d2a4f, [.68, .08, s * .29]], [Co(.14, .4, 6), 0x3b76cc, [.2, -.3, s * .36], [s * .9, 0, 2.6], [1, 1, .5]]])]), k.mat, 6);
    const song = k.batch(S(.5, 8, 5).scale(1, .16, .22), k.solid, 64), haiau = k.batch(merge(haiBen(s => [[Bx(.6, .05, .18), 0xffffff, [s * .28, .06, 0], [0, 0, s * .35]]])), k.haiMat, 6);
    const daoM = nhieu(8, (i, s) => ({ d: i * 13, s, x: rnd(4, 13), k: rnd(.9, 1.5) })), thuyen = nhieu(6, (i, s) => ({ d: i * 18 + 6, s: -s, x: rnd(4, 15), k: rnd(.8, 1.2), c: BUOM[i % 5] })), heoM = nhieu(4, (i, s) => ({ d: i * 25 + 9, s, x: rnd(1.4, 2.8), p: i * .37 }));
    const songM = nhieu(60, (i, s) => ({ d: i * 1.68, s, x: rnd(.2, 18), k: rnd(.7, 2.2) })), hills = nhieu(8, (i, s) => ({ d: i * 16.5, s, x: rnd(26, 40), w: rnd(6, 11), h: rnd(3, 6) })), chim = nhieu(5, (i, s) => ({ x: s * rnd(4, 14), y: rnd(6.5, 9), z: rnd(-34, -16), p: i }));
    return {
      cua: {
        // thùng gỗ đeo phao cứu hộ
        drum: k.batch(merge([[S(.62, 14, 10), 0xc07a3e, [0, .62, 0], [0, 0, 0], [.95, 1.12, .95]], [Cy(.5, .5, .06, 14), 0xdb9a58, [0, 1.2, 0]], ...[.28, .98].map(y => [Cy(.56, .56, .1, 14), 0x5b6b86, [0, y, 0]]), [To(.34, .12, 7, 16), 0xffffff, [0, .62, .58], [-.08, 0, 0]],
          ...[0, 1, 2, 3].map(i => { const a = i * X + X / 2; return [S(.145, 7, 5), 0xff4d4d, [Math.cos(a) * .34, .62 + Math.sin(a) * .34, .58]]; })]), k.mat, 32),
        // sóng nhỏ tràn qua cầu
        hurdle: k.batch(merge([[Cy(.5, .5, W + .3, 14), 0x1c86e0, [0, .1, 0], [0, 0, X], [1, 1, 1.15]], [Cy(.3, .3, W + .3, 12), 0x3fb4ff, [0, .46, .1], [0, 0, X]],
          ...nhieu(11, i => [S(i % 2 ? .2 : .25, 9, 6), 0xffffff, [-W / 2 + W / 10 * i, .72 + (i % 2) * .05, .08]]), ...nhieu(10, i => [S(.13, 7, 5), 0xd9f5ff, [-W / 2 + .22 + W / 10 * i, .12, .56]])]), k.mat, 14),
        // dây cờ, mỏ neo treo giữa
        bar: k.batch(merge([...soc(W, .13, 0xffffff, 0xff4d6d, 9, 1.68), ...haiBen(s => [[Cy(.1, .14, 2, 8), 0xffffff, [s * W / 2, 1, 0]], ...[.5, 1.2].map(y => [Cy(.145, .145, .3, 8), 0xff4d6d, [s * W / 2, y, 0]]), [S(.24, 10, 7), 0xffd23f, [s * W / 2, 2.1, 0]]]),
          ...[-1.75, -1.05, 1.05, 1.75].map((x, i) => [Co(.25, .46, 3), [0xffd23f, 0x37d67a, 0xff8a2b, 0xa884ff][i], [x, 1.38, 0], [Math.PI, 0, 0], [1, 1, .35]]),
          [To(.11, .04, 6, 12), 0x3d4f78, [0, 1.6, .12]], [Cy(.055, .055, .46, 7), 0x3d4f78, [0, 1.3, .12]], [Bx(.36, .07, .07), 0x3d4f78, [0, 1.42, .12]], [new THREE.TorusGeometry(.24, .055, 6, 12, Math.PI), 0x3d4f78, [0, 1.3, .12], [Math.PI, 0, 0]]]), k.mat, 14),
        gate: k.batch(cong(0xff5c7a, 0xffd23f, 0x2fb4ff), k.mat, 4)
      },
      ve(c) {
        const v = c.now / 1000;
        for (const x of c.duong) {
          matDuong(tile, x, c, (row, l) => GO[(((row * 5 + l * 4) % 3) + 3) % 3]);
          for (const s of [-1, 1]) { const X0 = x + s * (W / 2 + .12); day.put(X0, .58, -38, 0, .07, .07, 92, DAY); for (let a = 0; a < 22; a++) coc.put(X0, 0, (c.dist % 4) + 4 - a * 4); }
        }
        for (const D of daoM) dao.put(D.s * (c.le + D.x), -.95, c.cuon(D.d, 104), D.d, D.k);
        for (const T of thuyen) { const z = c.cuon(T.d, 108), x = T.s * (c.le + T.x), y = -.95 + Math.sin(v * 1.5 + T.d) * .1, g = Math.sin(v * 1.2 + T.d) * .06; than.put(x, y, z, .35, T.k, T.k, T.k, null, 0, g); buom.put(x, y, z, .35, T.k, T.k, T.k, T.c, 0, g); }
        for (const H of heoM) { // nhảy vòng cung, nghỉ một chút dưới nước
          const q = (v / 2.6 + H.p) % 1 / .62; if (q > 1) continue;
          heo.put(H.s * (c.le + H.x) - H.s * (q - .5) * 2.6, -1.7 + 4 * q * (1 - q) * 2.9, c.cuon(H.d, 100), H.s > 0 ? Math.PI : 0, 1, 1, 1, null, 0, (.5 - q) * 2);
        }
        for (const B of songM) song.put(B.s * (c.le - 1 + B.x) + Math.sin(v * .8 + B.d) * .3, c.nen + .03, c.cuon(B.d, 100.8), 0, B.k * (1 + Math.sin(v * 1.7 + B.d) * .3), 1, 1, BOT);
        for (const b of chim) haiau.put(b.x + Math.sin(v * .4 + b.p) * 3, b.y + Math.sin(v * 1.2 + b.p) * .3, b.z, 0, 1.3, 1.3 + Math.sin(v * 7 + b.p) * 1.1, 1.3);
        for (const H of hills) hill.put(H.s * H.x, -1.6, c.cuon(H.d, 132) + 14, 0, H.w, H.h, H.w * .8, c.hill);
      }
    };
  }
};
