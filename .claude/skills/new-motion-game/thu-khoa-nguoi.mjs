// Thử việc khóa người chơi khi có người lạ trong hình, bằng phòng giả lập theo mét (không cần camera).
//   node .claude/skills/new-motion-game/thu-khoa-nguoi.mjs [thư-mục-shared-khác-để-so]
// AI giả bắt chước MediaPipe: chỉ n chỗ, đã bám ai thì bám tới khi mất hình, chỗ trống mới tìm người khác.
import path from 'node:path'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs';
const dir = path.resolve(process.argv[2] || 'shared'), nap = f => import(pathToFileURL(path.join(dir, f)).href);
const { Players } = await nap('players.js'), K = fs.existsSync(path.join(dir, 'khoa-nguoi.js')) ? await nap('khoa-nguoi.js') : null;
const A = 4 / 3, F = .5 / Math.tan(28 * Math.PI / 180), CAM = 1; let hat = 1; const rnd = () => (hat = hat * 16807 % 2147483647) / 2147483647, nhieu = s => (rnd() + rnd() - 1) * s;
// người: {cao, x, z (mét), nhay (mét), ngoi (0–1), tay}
function dang(p) {
  const h = p.cao, than = h * .3, hong = h * .52 * (1 - .4 * (p.ngoi || 0)) + (p.nhay || 0), vai = hong + than, rv = h * .115, P = (x, y, s = 1) => ({ x: .5 + (p.x + x) * F / p.z / A + nhieu(.004), y: .5 - (y - CAM) * F / p.z + nhieu(.004), s }), d = p.nhay || 0, t = p.tay ? [vai + h * .15, vai + h * .3] : [vai - h * .17, vai - h * .32];
  return [P(0, vai + h * .12), P(-.03, vai + h * .14), P(.03, vai + h * .14), P(-.06, vai + h * .13), P(.06, vai + h * .13), P(-rv, vai), P(rv, vai), P(-rv - .05, t[0]), P(rv + .05, t[0]), P(-rv - .08, t[1]), P(rv + .08, t[1]), P(-rv * .6, hong), P(rv * .6, hong), P(-rv * .6, d + h * .27), P(rv * .6, d + h * .27), P(-rv * .6, d + .05), P(rv * .6, d + .05)];
}
function chay(n, canh, h) {
  hat = h; const P = new Players(n), cho = []; let sai = 0, mat = 0, dung = 0, matLau = 0, dai = 0; const be = n === 2 ? ['a', 'b'] : ['a'];
  for (let k = 0; k < 20 * 45; k++) { // 45 giây, 20 lần/giây, khóa ở giây 2
    const now = 10000 + k * 50, t = k * .05 - 2, ng = canh(t), che = K && K.vungChe(now);
    const thay = id => { const p = ng[id]; if (!p) return 0; const cx = p.x * F / p.z / A, hx = p.cao * .11 * F / p.z / A; if (Math.abs(cx) > .5) return 0; let v = 1;
      for (const o in ng) if (o !== id && ng[o] && ng[o].z < p.z) { const q = ng[o], dx = Math.abs(q.x * F / q.z / A - cx), w = q.cao * .11 * F / q.z / A; if (dx < (w + hx) * .6 && q.cao > p.cao * .8) v = 0; } // bị che
      if (che) { const r = .5 - cx, y = .5 - (p.cao * .65 - CAM) * F / p.z; for (const [x0, y0, x1, y1] of che) if (r > x0 && r < x1 && y > y0 && y < y1) v = 0; } return v; };
    for (let i = cho.length; i--;) if (!thay(cho[i]) || rnd() < .012) cho.splice(i, 1); // đôi khi AI tự tuột dấu, nhất là lúc bé nhảy hoặc xoay người
    if (cho.length < n) for (const id of Object.keys(ng).filter(i => !cho.includes(i) && thay(i)).sort((u, v) => ng[v].cao / ng[v].z - ng[u].cao / ng[u].z)) if (cho.length < n && rnd() < .7) cho.push(id);
    const ds = cho.map(id => { const p = dang(ng[id]); p.id = id; return p; }).sort(() => rnd() - .5);
    P.update(ds, A, now); if (t < 0) { if (k === 39) P.list.forEach(p => p.calibrate(now)); continue; }
    P.list.forEach((p, i) => { if (p.lastSeen === now) p.pose.id === be[i] ? dung++ : sai++; else mat++; }); const gone = P.list.some((p, i) => ng[be[i]] && (now - p.lastSeen > 900 || p.pose.id !== be[i])); dai = gone ? dai + .05 : 0; matLau = Math.max(matLau, dai);
  }
  const s = dung + sai + mat; return { dung: dung / s, sai: sai / s, mat: mat / s, matLau };
}
const nhun = (t, f) => Math.max(0, Math.sin(t * 2.2 + f)) ** 6 * .18, A1 = t => ({ cao: 1.02, x: -.6 + Math.sin(t * .9) * .12, z: 2.5 + Math.sin(t * .4) * .15, nhay: nhun(t, 0), tay: t % 5 > 4 }), B1 = t => ({ cao: 1.17, x: .6 + Math.sin(t * .7) * .12, z: 2.5, nhay: nhun(t, 2), ngoi: t % 7 > 6 ? 1 : 0, tay: t % 6 > 5 }), qua = (t, T, v) => ((t % T) - T / 2) * v;
const hai = f => t => ({ a: A1(t), b: B1(t), ...(t > 1 ? f(t) : {}) }), mot = f => t => ({ a: { ...A1(t), x: Math.sin(t * .9) * .15 }, ...(t > 1 ? f(t) : {}) });
const CANH = [
  ['2 bé, không ai khác', 2, hai(() => ({}))],
  ['2 bé, người lớn đi ngang phía sau 3,5 m', 2, hai(t => ({ l: { cao: 1.68, x: qua(t, 8, .9), z: 3.5 } }))],
  ['2 bé, người lớn đứng giữa phía sau 3,2 m', 2, hai(() => ({ l: { cao: 1.68, x: 0, z: 3.2 } }))],
  ['2 bé, người lớn đi ngang TRƯỚC mặt 1,6 m', 2, hai(t => ({ l: { cao: 1.68, x: qua(t, 12, .9), z: 1.6 } }))],
  ['2 bé, hai người lớn đi lại phía sau', 2, hai(t => ({ l: { cao: 1.7, x: qua(t, 8, .9), z: 3.4 }, m: { cao: 1.58, x: -qua(t + 3, 10, .7), z: 3.9 } }))],
  ['2 bé, bé khác chạy phía sau 3,4 m', 2, hai(t => ({ c: { cao: 1.2, x: qua(t, 7, 1.2), z: 3.4 } }))],
  ['Bé Xanh ra ngoài giây 10–20, người lớn đứng sau', 2, t => ({ ...hai(() => ({ l: { cao: 1.68, x: -.2, z: 3.4 } }))(t), ...(t > 10 && t < 20 ? { a: null } : {}) })],
  ['1 bé, người lớn đi ngang phía sau', 1, mot(t => ({ l: { cao: 1.68, x: qua(t, 8, .9), z: 3.5 } }))],
  ['1 bé, người lớn đi ngang TRƯỚC mặt', 1, mot(t => ({ l: { cao: 1.68, x: qua(t, 12, .9), z: 1.6 } }))],
  ['1 bé ra ngoài giây 10–20, người lớn đứng sau', 1, t => ({ ...mot(() => ({ l: { cao: 1.68, x: .6, z: 3.4 } }))(t), ...(t > 10 && t < 20 ? { a: null } : {}) })]
];
console.log('đúng / nhầm người / mất dấu · lâu nhất chưa bám lại đúng bé (tính lúc bé có mặt)');
for (const [ten, n, c] of CANH) { const R = [7, 11, 23, 42, 77, 101, 203, 307].map(h => chay(n, c, h)), r = { matLau: Math.max(...R.map(x => x.matLau)) }; for (const k of ['dung', 'sai', 'mat']) r[k] = R.reduce((a, x) => a + x[k], 0) / R.length; const p = x => (x * 100).toFixed(1).padStart(5) + '%'; console.log(p(r.dung), p(r.sai), p(r.mat), (r.matLau.toFixed(1) + ' giây').padStart(10), ' ', ten); }
