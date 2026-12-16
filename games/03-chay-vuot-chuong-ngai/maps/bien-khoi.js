import { THREE, merge, LANE, W, ROW, ROWS, X, S, Cy, Bx, Co, To, rnd, mau, nhieu, soc, haiBen, cong, doi, matDuong } from './chung.js';
const CA = mau(['#ffd21f', '#ff7a68', '#c08aff', '#ffee5a', '#ff7fc0']), GO = mau(['#ffd9a0', '#f5c584', '#ffe3b5']), DAY = new THREE.Color('#fff1cf'), BUOM = mau(['#ff5c7a', '#ffd23f', '#ffffff', '#ff8a2b', '#a884ff']), BOT = new THREE.Color('#ffffff');
// cánh buồm tam giác
const tam = (a, b, h) => { const g = new THREE.Shape(); g.moveTo(a, 0); g.lineTo(b, 0); g.lineTo(a, h); return new THREE.ExtrudeGeometry(g, { depth: .05, bevelEnabled: false }); };
// bỏ các mặt không bao giờ thấy (đáy, mặt sau) cho nhẹ
const bo = (g, thay) => { const q = g.toNonIndexed(), p = q.attributes.position.array, n = q.attributes.normal.array, P = [], N = []; for (let i = 0; i < p.length; i += 9) if (thay(n[i], n[i + 1], n[i + 2])) for (let j = 0; j < 9; j++) { P.push(p[i + j]); N.push(n[i + j]); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o; };
const ong = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n, 1, true); // ống rỗng hai đầu
const mat = (x, y, z, r) => [[S(r, 7, 5), 0xffffff, [x, y, z]], [S(r * .62, 5, 4), 0x1d2a4f, [x, y, z + r * .55]]];
export default {
  id: 'bien-khoi', ten: 'Biển khơi', nen: -.9,
  man: [
    { ten: 'Biển buổi sáng', sky: ['#59c3ff', '#fff0cf'], ground: '#3cc6e0', hill: '#6fd08a' },
    { ten: 'Biển giữa trưa', sky: ['#1f9bff', '#bdf1ff'], ground: '#1fa9e6', hill: '#4cc27a' },
    { ten: 'Biển hoàng hôn', sky: ['#6a55d8', '#ffae7a'], ground: '#5c86dd', hill: '#8a68c4', nang: '#ffb27a' }
  ],
  tao(k) {
    // cầu gỗ: mỗi ô là 2 tấm ván
    const tile = k.batch(merge(haiBen(s => [[bo(Bx(LANE - .05, .26, ROW / 2 - .08), (x, y, z) => y > -.5 && z > -.5), s > 0 ? 0xffffff : 0xe9e2da, [0, 0, s * ROW / 4]]])), k.mat, ROWS * 6), day = k.batch(new THREE.BoxGeometry(1, 1, 1, 1, 1, 46), k.solid, 6), hill = k.batch(doi(), k.solid, 14);
    const coc = k.batch(merge([[ong(.13, .15, 1.9, 6), 0xa66a3c, [0, -.1, 0]], [S(.17, 7, 4), 0xff5c7a, [0, .88, 0]], [ong(.16, .16, .1, 6), 0xffffff, [0, .62, 0]]]), k.mat, 100);
    const la = nhieu(6, i => { const a = i / 6 * Math.PI * 2; return [S(.75, 6, 3), i % 2 ? 0x3fb866 : 0x58cc70, [.45 + Math.cos(a) * .6, 3.3, Math.sin(a) * .6], [0, -a, -.35], [1, .12, .3]]; });
    const dao = k.batch(merge([[S(2.3, 14, 6), 0xffe2a0, [0, 0, 0], [0, 0, 0], [1, .24, .8]], [S(1.3, 10, 5), 0x7bd66a, [-.3, .3, -.2], [0, 0, 0], [1, .35, .8]], [ong(.14, .17, 1.6, 6), 0xb57a45, [.08, 1.2, 0], [0, 0, -.1]], [ong(.1, .14, 1.6, 6), 0xc4884f, [.3, 2.55, 0], [0, 0, -.2]], ...la, ...[[.3, 3.1, .15], [.58, 3.08, .12]].map(p => [S(.13, 6, 4), 0x8a5530, p])]), k.mat, 12);
    const than = k.batch(merge([[Cy(.62, .34, .62, 12), 0xff7043, [0, .25, 0], [0, 0, 0], [2.1, 1, .85]], [Cy(.64, .62, .12, 12), 0xffffff, [0, .58, 0], [0, 0, 0], [2.1, 1, .85]], [Cy(.05, .06, 3, 7), 0x8a5530, [0, 2, 0]]]), k.mat, 8), buom = k.batch(merge([[tam(.1, 1.35, 2.5), 0xffffff, [0, .85, 0]], [tam(-.1, -.95, 2), 0xe4e4e4, [0, .85, 0]]]), k.haiMat, 8);
    // Sinh vật dựng theo mặt phẳng đứng, mặt quay về người chơi (+z), ít khối mà to và tươi màu.
    // Cá và mực nằm ngay dưới mặt nước: pha thêm màu biển ngay trong vật liệu, không cần lớp nước trong suốt (lớp trong suốt tốn GPU và đè lên đảo)
    const bien = { value: new THREE.Color() }, uot = new THREE.MeshLambertMaterial({ vertexColors: true });
    uot.onBeforeCompile = sh => { sh.uniforms.bien = bien; sh.fragmentShader = 'uniform vec3 bien;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, bien, .13);\n#include <opaque_fragment>'); };
    // cá quay đầu về +x, màu thân theo từng con
    const ca = k.batch(merge([[S(.5, 10, 6), 0xffffff, [0, 0, 0], [0, 0, 0], [1.35, .9, .5]], [Co(.46, .62, 4), 0xdcdcdc, [-.84, 0, 0], [0, 0, -X], [1, 1, .35]], [Co(.28, .42, 4), 0xdcdcdc, [-.02, .5, 0], [0, 0, .35], [1.3, 1, .35]], ...haiBen(z => [[Co(.17, .34, 4), 0xc8c8c8, [-.12, -.06, z * .26], [0, 0, -1.2], [1, 1, .4]], [S(.14, 7, 5), 0xffffff, [.38, .08, z * .17]], [S(.085, 5, 4), 0x1d2a4f, [.41, .08, z * .25]]])]), uot, 10);
    const muc = k.batch(merge([[S(.42, 9, 6), 0xff86b8, [0, .2, 0], [0, 0, 0], [1, 1.5, .62]], [Co(.46, .55, 4), 0xff6aa6, [0, .72, -.05], [0, 0, 0], [1.25, 1, .4]], [S(.37, 8, 5), 0xff9ac4, [0, -.25, 0], [0, 0, 0], [1.05, .75, .7]], ...nhieu(5, i => [ong(.1, .045, .62, 5), i % 2 ? 0xffa9cd : 0xff78ae, [(i - 2) * .2, -.68 + Math.abs(i - 2) * .05, .06], [0, 0, (i - 2) * .22]]), ...haiBen(x => mat(x * .18, -.1, .2, .14)), ...[[-.14, .42], [.14, .54]].map(p => [S(.06, 4, 3), 0xffd0e4, [p[0], p[1], .23]])]), uot, 8);
    const cua = k.batch(merge([[S(.46, 10, 6), 0xff5238, [0, .34, 0], [0, 0, 0], [1.25, .72, .85]], ...haiBen(x => [...mat(x * .18, .78, .1, .13), [ong(.04, .04, .26, 4), 0xe23c26, [x * .18, .62, .08]], ...[0, 1, 2].map(i => [ong(.06, .035, .5, 4), 0xe23c26, [x * (.62 + i * .03), .14, .2 - i * .2], [0, 0, x * .95]])]), [new THREE.TorusGeometry(.12, .028, 4, 6, Math.PI), 0x7d1c12, [0, .36, .385], [0, 0, Math.PI]]]), k.mat, 6);
    const cang = k.batch(merge([[ong(.06, .075, .5, 5), 0xe23c26, [0, .22, 0]], [S(.2, 7, 5), 0xff5238, [0, .5, 0], [0, 0, 0], [1.05, 1, .6]], ...haiBen(x => [[Co(.12, .36, 4), 0xff5238, [x * .12, .72, 0], [0, 0, x * .22], [1, 1, .7]]])]), k.mat, 10);
    // tôm cong lưng, đầu bên trái, đuôi xòe bên phải
    const tom = k.batch(merge([...nhieu(6, i => { const a = .2 + i * .5; return [S(.27 - i * .026, 7, 5), i % 2 ? 0xffc09a : 0xff8f5e, [-.42 * Math.cos(a), .34 + .42 * Math.sin(a), 0], [0, 0, 0], [1, 1, .8]]; }), [Co(.26, .36, 4), 0xff6a3c, [.46, .24, 0], [0, 0, .3], [1, 1, .4]], ...mat(-.48, .5, .19, .11), ...haiBen(z => [[ong(.016, .022, .8, 3), 0xff6a3c, [-.78, .82, z * .1], [0, 0, .8]]]), ...[0, 1, 2].map(i => [ong(.035, .02, .34, 4), 0xff6a3c, [-.34 + i * .17, .2 + i * .07, .05]])]), k.mat, 6);
    const song = k.batch(S(.5, 8, 5).scale(1, .16, .22), k.solid, 64), haiau = k.batch(merge(haiBen(s => [[Bx(.6, .05, .18), 0xffffff, [s * .28, .06, 0], [0, 0, s * .35]]])), k.haiMat, 6);
    const daoM = nhieu(8, (i, s) => ({ d: i * 13, s, x: i < 4 ? rnd(5.4, 6.4) : rnd(6, 12), con: (i >> 1) % 2, k: rnd(.9, 1.5) })), thuyen = nhieu(6, (i, s) => ({ d: i * 18 + 6, s: -s, x: rnd(4, 15), k: rnd(.8, 1.2), c: BUOM[i % 5] })), caM = nhieu(8, (i, s) => ({ d: i * 12.6 + 3, s, x: rnd(.9, 1.6), k: rnd(1, 1.3), c: CA[i % 5], h: i % 3 ? 1 : -1 })), mucM = nhieu(5, (i, s) => ({ d: i * 20.16 + 9, s: -s, x: rnd(1.9, 2.5), k: rnd(.95, 1.2) }));
    const songM = nhieu(60, (i, s) => ({ d: i * 1.68, s, x: rnd(.2, 18), k: rnd(.7, 2.2) })), hills = nhieu(8, (i, s) => ({ d: i * 16.5, s, x: rnd(26, 40), w: rnd(6, 11), h: rnd(3, 6) })), chim = nhieu(5, (i, s) => ({ x: s * rnd(4, 14), y: rnd(6.5, 9), z: rnd(-34, -16), p: i }));
    return {
      cua: {
        // thùng gỗ đeo phao cứu hộ
        drum: k.batch(merge([[S(.62, 14, 10), 0xc07a3e, [0, .62, 0], [0, 0, 0], [.95, 1.12, .95]], [Cy(.5, .5, .06, 14), 0xdb9a58, [0, 1.2, 0]], ...[.28, .98].map(y => [Cy(.56, .56, .1, 14), 0x5b6b86, [0, y, 0]]), [To(.34, .12, 7, 16), 0xffffff, [0, .62, .58], [-.08, 0, 0]],
          ...[0, 1, 2, 3].map(i => { const a = i * X + X / 2; return [S(.145, 7, 5), 0xff4d4d, [Math.cos(a) * .34, .62 + Math.sin(a) * .34, .58]]; })]), k.mat, 32),
        // sóng nhỏ tràn qua cầu
        hurdle: k.batch(merge([[Cy(.5, .5, W + .3, 14), 0x1c86e0, [0, .1, 0], [0, 0, X], [1, 1, 1.15]], [Cy(.3, .3, W + .3, 12), 0x3fb4ff, [0, .46, .1], [0, 0, X]],
          ...nhieu(11, i => [S(i % 2 ? .2 : .25, 8, 5), 0xffffff, [-W / 2 + W / 10 * i, .72 + (i % 2) * .05, .08]]), ...nhieu(10, i => [S(.13, 5, 4), 0xd9f5ff, [-W / 2 + .22 + W / 10 * i, .12, .56]])]), k.mat, 14),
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
        for (const D of daoM) { // mỗi đảo có một con cua vẫy càng hoặc một con tôm trên bãi cát phía trước
          const x = D.s * (c.le + D.x), z = c.cuon(D.d, 104), q = z + 1.25 * D.k, g = D.con ? 1.3 : 1.1; dao.put(x, -.95, z, D.d, D.k); if (q < -70) continue;
          const y = -.95 + .32 * D.k, X1 = x - D.s * .75 * D.k;
          if (D.con) tom.put(X1, y + Math.abs(Math.sin(v * 2.2 + D.d)) * .08, q, 0, g, g, g, null, 0, Math.sin(v * 2.2 + D.d) * .08);
          else { const X2 = X1 + Math.sin(v * .9 + D.d) * .2; cua.put(X2, y, q, 0, g); for (const t of [-1, 1]) cang.put(X2 + t * .55 * g, y + .36 * g, q + .1, 0, g, g, g, null, 0, -t * (.35 + Math.sin(v * 5 + D.d + t) * .3)); }
        }
        for (const T of thuyen) { const z = c.cuon(T.d, 108), x = T.s * (c.le + T.x), y = -.95 + Math.sin(v * 1.5 + T.d) * .1, g = Math.sin(v * 1.2 + T.d) * .06; than.put(x, y, z, .35, T.k, T.k, T.k, null, 0, g); buom.put(x, y, z, .35, T.k, T.k, T.k, T.c, 0, g); }
        bien.value.copy(c.mat);
        for (const C of caM) { const z = c.cuon(C.d, 100.8), x = C.s * (c.le + C.x) + Math.sin(v * .5 + C.d) * .25; ca.put(x, -.5, z, C.h * Math.sin(v * 3.4 + C.d) * .16 + (C.h < 0 ? Math.PI : 0), C.k, C.k, C.k, C.c, -.8, Math.sin(v * 1.1 + C.d) * .08); }
        for (const M of mucM) { const z = c.cuon(M.d, 100.8), x = M.s * (c.le + M.x), n = Math.sin(v * 2.4 + M.d) * .07; muc.put(x, -.6, z, 0, M.k * (1 - n), M.k * (1 + n), M.k, null, -1.2, Math.sin(v * .9 + M.d) * .18); }
        for (const B of songM) song.put(B.s * (c.le - 1 + B.x) + Math.sin(v * .8 + B.d) * .3, c.nen + .03, c.cuon(B.d, 100.8), 0, B.k * (1 + Math.sin(v * 1.7 + B.d) * .3), 1, 1, BOT);
        for (const b of chim) haiau.put(b.x + Math.sin(v * .4 + b.p) * 3, b.y + Math.sin(v * 1.2 + b.p) * .3, b.z, 0, 1.3, 1.3 + Math.sin(v * 7 + b.p) * 1.1, 1.3);
        for (const H of hills) hill.put(H.s * H.x, -1.6, c.cuon(H.d, 132) + 14, 0, H.w, H.h, H.w * .8, c.hill);
      }
    };
  }
};
