// Mức chơi và cách xếp chướng ngại theo thời gian. Không phụ thuộc map.
export const MUC = {
  // speed: tốc độ 3 màn · gap: số giây giữa hai chướng ngại · tru: khả năng chặn thêm làn thứ hai ở mỗi màn
  // jump, duck, side: động tác phải rõ tới đâu (theo chiều dài thân) · grace: được trễ bao nhiêu giây (camera và AI có độ trễ)
  de: { ten: 'Dễ', speed: [5.5, 6, 6.5], gap: [4.5, 4, 3.6], tru: [0, 0, 0], jump: .13, duck: .30, side: .36, grace: .32 },
  tb: { ten: 'Trung bình', speed: [6.5, 7.8, 9], gap: [3.5, 3, 2.6], tru: [0, .55, .55], jump: .17, duck: .38, side: .42, grace: .18 },
  kho: { ten: 'Khó', speed: [8, 9.5, 11], gap: [2.9, 2.4, 2], tru: [.4, .85, .85], jump: .20, duck: .44, side: .42, grace: .18 }
};
const BAC = ['de', 'tb', 'kho'];
// Hai bạn khác mức: tốc độ theo bạn mức thấp, độ dày theo bạn mức cao (bạn mức thấp được bớt ở baiRieng)
export const chung = ages => { const b = ages.map(k => BAC.indexOf(k)); return { speed: MUC[BAC[Math.min(...b)]].speed, gap: MUC[BAC[Math.max(...b)]].gap }; };

export const SO_MAN = 3, MAN_S = 25, TOTAL = SO_MAN * MAN_S, CHAN = ['drum', 'hurdle', 'bar'];
export const distAt = (t, speed) => { let d = 0; for (const v of speed) { const s = Math.min(Math.max(t, 0), MAN_S); d += s * v; t -= MAN_S; if (t <= 0) break; } return d; };
const pick = a => a[Math.random() * a.length | 0];
export function makeLevel({ speed, gap }) {
  const ob = []; let last = '', lane = 0;
  const add = (type, t, l = 0, y = 0, ex = {}) => ob.push({ type, t, d: distAt(t, speed), lane: l, y, ...ex });
  for (let k = 0; k < SO_MAN; k++) {
    const t0 = k * MAN_S; add('gate', t0 + MAN_S - .05);
    let i = 0;
    for (let t = t0 + (k ? 2.6 : 4); t < t0 + MAN_S - 1.4; t += gap[k], i++) {
      const type = k === 0 && i < 3 ? CHAN[i] : pick(CHAN.filter(x => x !== last));
      last = type; const cs = 1.35 / speed[k]; // khoảng cách giữa hai xu
      if (type === 'drum') {
        const open = pick([-1, 0, 1].filter(x => x !== lane));
        add('drum', t, lane, 0, { man: k, sang: open }); // chặn đúng làn đang được dẫn tới
        add('drum', t, [-1, 0, 1].find(x => x !== open && x !== lane), 0, { man: k, extra: Math.random() }); // trụ thứ hai, tùy mức
        lane = open; for (let j = -2; j < 4; j++) add('coin', t + j * cs, lane, .75);
      } else {
        if (Math.random() < .6) lane = 0;
        add(type, t, 0, 0, { man: k });
        for (let j = -2; j <= 2; j++) type === 'hurdle' ? add('coin', t + j * cs, lane, 2.35 - j * j * .3, { air: true }) : add('coin', t + j * cs, lane, .5);
      }
      if (k && i === 3) add('heart', t + gap[k] / 2, lane, .9);
    }
  }
  return ob.sort((a, b) => a.t - b.t);
}
// Bài của từng bạn: bỏ bớt chướng ngại quá dày so với mức của bạn đó, giữ nguyên xu
export function baiRieng(level, muc) {
  const m = MUC[muc]; let truoc = -1e9;
  return level.filter(o => {
    if (!CHAN.includes(o.type)) return true;
    if (o.t !== truoc) { if (o.t - truoc < m.gap[o.man] * .775) return false; truoc = o.t; }
    return o.extra == null || o.extra < m.tru[o.man];
  }).map(o => ({ ...o, done: 0 }));
}
