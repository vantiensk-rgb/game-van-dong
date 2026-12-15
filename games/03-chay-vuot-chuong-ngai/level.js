// Xếp chướng ngại theo thời gian. Cùng một bài cho cả hai bé để công bằng.
export const MAN = [
  { ten: 'Cầu vồng kẹo ngọt', speed: 6.5, gap: 3.5, sky: ['#b89bff', '#ffc4ee'], ground: '#f3a8ec', hill: '#57cf9a' },
  { ten: 'Cầu trời mây', speed: 7.8, gap: 3.0, sky: ['#3fa9ff', '#c9f1ff'], ground: '#86d8ff', hill: '#3fc47c' },
  { ten: 'Cầu hoàng hôn', speed: 9, gap: 2.6, sky: ['#7a5cff', '#ffb27a'], ground: '#ff9a8b', hill: '#8b6be8' }
];
export const MAN_S = 25, TOTAL = MAN.length * MAN_S;
export const distAt = t => { let d = 0; for (const m of MAN) { const s = Math.min(Math.max(t, 0), MAN_S); d += s * m.speed; t -= MAN_S; if (t <= 0) break; } return d; };
const pick = a => a[Math.random() * a.length | 0];
export function makeLevel() {
  const ob = [], seq = []; let last = '', lane = 0;
  const add = (type, t, l = 0, y = 0, ex = {}) => ob.push({ type, t, d: distAt(t), lane: l, y, ...ex });
  MAN.forEach((m, k) => {
    const t0 = k * MAN_S; add('gate', t0 + MAN_S - .05);
    let i = 0;
    for (let t = t0 + (k ? 2.6 : 4); t < t0 + MAN_S - 1.4; t += m.gap, i++) {
      let type = k === 0 && i < 3 ? ['drum', 'hurdle', 'bar'][i] : pick(['drum', 'hurdle', 'bar'].filter(x => x !== last));
      last = type; const cs = 1.35 / m.speed; // khoảng cách giữa hai xu
      if (type === 'drum') {
        const open = pick([-1, 0, 1].filter(x => x !== lane)), blocked = [-1, 0, 1].filter(x => x !== open);
        add('drum', t, lane); // chặn đúng làn đang được dẫn tới
        if (k > 0 && Math.random() < .55) add('drum', t, blocked.find(x => x !== lane), 0, { extra: true });
        lane = open; for (let j = -2; j < 4; j++) add('coin', t + j * cs, lane, .75);
      } else {
        if (Math.random() < .6) lane = 0;
        if (type === 'hurdle') { add('hurdle', t); for (let j = -2; j <= 2; j++) add('coin', t + j * cs, lane, 2.35 - j * j * .3, { air: true }); }
        else { add('bar', t); for (let j = -2; j <= 2; j++) add('coin', t + j * cs, lane, .5); }
        seq.push(type);
      }
      if (k && i === 3) add('heart', t + m.gap / 2, lane, .9);
    }
  });
  return ob.sort((a, b) => a.t - b.t);
}
