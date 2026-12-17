// Bóng bàn: vung tay đánh bóng. 1 bạn đấu Gấu trúc, 2 bạn cùng phe đấu Gấu và Gấu trúc.
import * as THREE from 'three';
import { getRenderer, Batch, Quality } from '../../shared/kit3d.js';
import { Players, COLORS } from '../../shared/players.js';
import { SwingTracker } from '../../shared/swing.js';
import { animal, shapes, seats, boards, THU, BAN, R0 } from './models.js';
import { TOTAL, MUC, BAY_DI, BAY_VANG, VANG_MOI, DIEM, CHAM, DUNG, NAY, path, flight, aimX } from './rules.js';

if (!document.getElementById('css04')) { const l = document.createElement('link'); l.id = 'css04'; l.rel = 'stylesheet'; l.href = new URL('./game.css', import.meta.url); document.head.append(l); }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = k => { k = clamp(k); return k * k * (3 - 2 * k); }, rnd = (a, b) => a + Math.random() * (b - a);
const col = a => a.map(c => new THREE.Color(c)), RB = col(['#ff6f9f', '#ffa24d', '#ffd84d', '#5fdc8f', '#4fc0ff', '#a884ff']), XU = '<em class="xu"></em>';
const SAO = '<svg viewBox="-52 -52 104 104"><path d="M0-42 12-15 41-12 19 8 26 37 0 22-26 37-19 8-41-12-12-15Z" fill="#ffd23f" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"/></svg>';
const LUA = '<svg viewBox="0 0 40 48"><path d="M21 1q3 11 10 18 8 9 5 18-4 10-16 10T4 36q-2-9 5-16 2 5 5 6Q12 12 21 1Z" fill="#ffd23f"/><path d="M20 24q8 8 7 14-2 6-7 6t-7-6q0-7 7-14Z" fill="#ff8a2b"/></svg>';

export async function mount(app) {
  const { view, over, audio, pose, hand, store, perf } = app;
  const r = getRenderer(app.gl), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 16 / 9, .1, 90), Q = new Quality(r, cam, 42);
  // ---- vật liệu: KHONG_CONG = không uốn cong mặt đất như game chạy ----
  const flat = m => { m.defines = { ...m.defines, KHONG_CONG: 1 }; return m; }, basic = o => flat(new THREE.MeshBasicMaterial(o));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6a5ae0, 1.9)); const sun = new THREE.DirectionalLight(0xfff4e0, 2); sun.position.set(-3, 10, 5); scene.add(sun);
  const shiny = flat(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 55, specular: 0x444444 })), arenaM = flat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const ghostU = { uA: { value: 1 } }, ghostM = flat(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 55, specular: 0x444444, transparent: true }));
  ghostM.onBeforeCompile = s => { s.uniforms.uA = ghostU.uA; s.fragmentShader = 'uniform float uA;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.7);diffuseColor.a=mix(uA,max(uA,.8),rim);\n#include <opaque_fragment>'); };
  const depthM = basic({ colorWrite: false });

  // ---- nhà thi đấu: cả sân và khán đài 1 lần vẽ, khán giả 1 lần vẽ, nhún bằng GPU ----
  const G = shapes(); scene.background = new THREE.Color('#0a0f45');
  scene.add(new THREE.Mesh(G.arena, arenaM), new THREE.Mesh(G.table, shiny));
  const bd = boards(), board = new THREE.Mesh(bd.geo, basic({ map: bd.tex, side: THREE.BackSide })); board.position.y = .6; scene.add(board);
  const fanU = { uT: { value: 0 }, uH: { value: 0 } }, fanM = flat(new THREE.MeshLambertMaterial({ vertexColors: true })), st = seats(), fans = new THREE.InstancedMesh(G.fan, fanM, st.length);
  fanM.onBeforeCompile = s => { Object.assign(s.uniforms, fanU); s.vertexShader = 'uniform float uT,uH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7;transformed.y+=abs(sin(uT*(3.+sin(ph)*.6)+ph))*(.05+uH*.55);'); };
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), c = new THREE.Color(), dim = new THREE.Color('#2440c8'), cols = col(['#ffd84d', '#ff9ecb', '#8fe0ff', '#b9f29a', '#d3b8ff', '#ffb27a', '#ffffff']);
    st.forEach((s, i) => { const k = rnd(.95, 1.15); fans.setMatrixAt(i, m.compose(V(s[0], s[1], s[2]), q.setFromAxisAngle(up, s[3]), V(k, k, k))); fans.setColorAt(i, c.copy(cols[Math.random() * 7 | 0]).lerp(dim, clamp((s[1] - 1.5) / 4.2) * .5 + .12)); }); fans.frustumCulled = false; scene.add(fans); }
  const beamM = basic({ color: 0x9fc4ff, transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beams = [-8, -3.6, 3.6, 8].map((x, i) => { const b = new THREE.Mesh(G.beam, beamM); b.position.set(x, 8, -9); b.rotation.z = x * .05; b.userData.k = i; b.renderOrder = 2; scene.add(b); return b; });
  const sc = document.createElement('canvas'); sc.width = sc.height = 64; { const g = sc.getContext('2d'), q = g.createRadialGradient(32, 32, 3, 32, 32, 32); q.addColorStop(0, '#12062aff'); q.addColorStop(.45, '#12062aaa'); q.addColorStop(1, '#12062a00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const shTex = new THREE.CanvasTexture(sc), glow = o => basic({ transparent: true, depthWrite: false, ...o });
  const B = {
    shadow: new Batch(scene, new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), glow({ map: shTex, opacity: .55 }), 10),
    ball: new Batch(scene, new THREE.SphereGeometry(.18, 18, 14), flat(new THREE.MeshPhongMaterial({ shininess: 80, specular: 0x777777, emissive: 0x4a4a4a })), 2),
    trail: new Batch(scene, new THREE.SphereGeometry(.15, 8, 6), glow({ opacity: .34, blending: THREE.AdditiveBlending }), 18),
    flat: new Batch(scene, new THREE.RingGeometry(.7, 1, 32).rotateX(-Math.PI / 2), glow({ opacity: .95 }), 6),
    aim: new Batch(scene, new THREE.RingGeometry(.86, 1, 40), glow({ opacity: .95, depthTest: false }), 6),
    star: new Batch(scene, new THREE.OctahedronGeometry(.1), basic({}), 180)
  };
  B.trail.mesh.renderOrder = 3; B.flat.mesh.renderOrder = 3; B.aim.mesh.renderOrder = 9;
  const pc = col(COLORS), gold = new THREE.Color('#ffc21f'), white = new THREE.Color('#ffffff');
  const chars = THU.map((_, k) => { const a = animal(k, k < 2 ? ghostM : shiny, shiny, k < 2 ? depthM : null); scene.add(a.root, a.vot); Object.assign(a, { k, side: k < 2 ? 1 : -1, x: 0, P: V(0, 1, 0), hand: 1, plan: null, spin: -9, y: 0 }); return a; });
  const parts = [];
  function burst(p, cols, m, pow) { if (Q.low) m >>= 1; for (let i = 0; i < m && parts.length < 175; i++) parts.push({ x: p.x, y: p.y, z: p.z, vx: rnd(-pow, pow), vy: rnd(0, pow * 1.4), vz: rnd(-pow, pow) * .6, l: rnd(.5, 1), a: rnd(0, 6), c: cols[Math.random() * cols.length | 0] }); }

  // ---- trạng thái ----
  let state = 'choose', n = store.get('04-nguoi', 2), P = null, runs = [], trk = [], t = 0, T = 0, last = performance.now(), raf, alive = true, timers = [], lostAt = 0, paused = false, pausedBy = '', sampleAt = 0, rounds = 0, rest = 0;
  let ball = { ph: 'none' }, lastWho = 1, sinceGold = 0, streak = 0, bestStreak = 0, hype = 0, shake = 0, shown = {};
  const ages = store.get('04-muc', ['de', 'tb']).map(k => MUC[k] ? k : 'tb'), later = (f, ms) => { const id = setTimeout(() => alive && f(), ms); timers.push(id); return id; };
  const live = () => (state === 'play' || state === 'try') && !paused, $ = s => view.querySelector(s), bp = V(), muc = i => MUC[ages[i]];
  app.colorOf = p => { const k = P?.list.findIndex(q => q.pose === p); return k >= 0 ? COLORS[k] : '#ffffff'; };
  const offPose = pose.on((list, now) => { if (!P) return; P.update(list, pose.aspect, now); P.list.forEach((p, i) => { if (p.lastSeen === now) trk[i].feed(p.pose, p.m, pose.aspect, now); }); });
  function newRuns() {
    runs = Array.from({ length: n }, (_, i) => ({ i, pts: 0, ok: 0, all: 0, gold: 0, thu: 0, swing: null, early: 0, late: 0, none: 0, speeds: [] }));
    trk = runs.map((R, i) => new SwingTracker(muc(i).vung, s => { R.swing = { s, t: T, used: false }; if (live()) audio.sfx('vut'); }));
    ball = { ph: 'none' }; lastWho = 1; sinceGold = 0; streak = bestStreak = 0; chars.forEach(c => { c.plan = null; c.spin = -9; });
  }
  newRuns();

  // ---- các màn hình ----
  const kid = c => `<g fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"><circle cx="0" cy="-34" r="10" fill="${c}"/><path d="M0-18V14M0-10l-20-16M0-10l20-16M0 14l-13 28M0 14l13 28"/></g>`;
  function choose() {
    state = 'choose'; P = null; app.cam('hide'); hand.enabled = true; audio.music(true, 0, 'menu'); over.innerHTML = ''; newRuns(); pose.setPlayers(2);
    view.innerHTML = `<div class="bb scr col"><button class="btn alt back" id="bk" data-hand>← Menu</button><h1 class="title">Mấy bạn chơi?</h1><div class="two">
      <button class="pick" data-n="1" data-hand><svg viewBox="-40 -50 80 100">${kid(COLORS[0])}</svg>1 bạn</button>
      <button class="pick" data-n="2" data-hand><svg viewBox="-75 -50 150 100"><g transform="translate(-35)">${kid(COLORS[0])}</g><g transform="translate(35)">${kid(COLORS[1])}</g></svg>2 bạn</button></div></div>`;
    $('#bk').onclick = app.menu; view.querySelectorAll('.pick').forEach(b => b.onclick = () => { n = +b.dataset.n; store.set('04-nguoi', n); ready(); });
  }
  function ready() {
    state = 'ready'; over.innerHTML = ''; hand.enabled = false; pose.setPlayers(n); P = new Players(n); newRuns(); t = 0; app.cam(pose.cameraOn ? 'big' : 'hide'); audio.music(true, 0);
    const dr = () => {
      view.innerHTML = `<div class="bb scr col ready"><button class="btn alt back" id="bk">← Menu</button><h1 class="title">${n === 2 ? 'Mỗi bạn đứng một bên nhé' : 'Đứng vào giữa nhé'}</h1>
        <div class="slots">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b class="f" id="s${i}">Đang chờ…</b></div>`).join('')}</div>
        <div class="ages">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b>${THU[i].ten}</b>${Object.keys(MUC).map(k => `<button class="${k === ages[i] ? 'on' : ''}" data-i="${i}" data-k="${k}">${MUC[k].ten}</button>`).join('')}</div>`).join('')}</div></div>`;
      $('#bk').onclick = app.menu; view.querySelectorAll('.ages button').forEach(b => b.onclick = () => { const i = +b.dataset.i; ages[i] = b.dataset.k; trk[i].thr = muc(i).vung; store.set('04-muc', ages); audio.sfx('chon'); dr(); });
    };
    dr(); audio.say(n === 2 ? 'Mỗi bạn đứng một bên, đứng xa nhau nhé' : 'Con đứng vào giữa nhé');
  }
  function tickReady(now) {
    const [a, b] = P.list, near2 = n === 2 && a.seen(now) && b.seen(now) && (b.m.cx - a.m.cx) * pose.aspect / Math.max(a.m.torso, b.m.torso) < 1.8; let all = true;
    P.list.forEach((p, i) => {
      const s = $('#s' + i); let m = 'Sẵn sàng ✓', ok = false;
      if (!p.seen(now)) m = n === 2 ? (i ? 'Bạn bên phải đâu?' : 'Bạn bên trái đâu?') : 'Con đứng đâu rồi?';
      else if (p.tooClose) m = 'Lùi lại một chút'; else if (p.tooFar) m = 'Lại gần hơn chút'; else if (near2) m = 'Đứng xa nhau ra'; else if (!p.still()) m = 'Đứng yên nào…'; else ok = true;
      if (s && s.textContent !== m) s.textContent = m; all &&= ok;
    });
    if (all) practice();
  }
  const HUD = (mid, extra = '') => `<div class="bb hud f">${mid}${runs.map((_, i) => `<div class="cue" id="q${i}" style="left:${n === 1 ? 50 : i ? 72 : 28}cqw">VUNG!</div>`).join('')}<div class="big" id="big"></div><div id="pops"></div><div class="miss" id="miss" hidden></div>${extra}<button class="pause" id="ps" aria-label="Tạm dừng">⏸</button></div>`;
  function practice() { // đánh thử vài quả cho quen tay
    state = 'try'; t = 0; paused = false; lostAt = 0; P.list.forEach(p => p.calibrate(performance.now())); app.cam(pose.cameraOn ? 'small' : 'hide');
    view.innerHTML = HUD(`<div class="tip">Đánh thử nào! Vung tay khi bóng tới</div>`); $('#ps').onclick = () => pause('tay'); audio.say('Đánh thử nào. Bóng tới thì vung tay nhé'); next(1.6);
  }
  function count() {
    state = 'count'; ball = { ph: 'none' }; let k = 3;
    const step = () => {
      if (state !== 'count') return; if (document.hidden) return later(step, 900);
      view.innerHTML = `<div class="bb scr col"><h1 class="title num">${k || 'Bắt đầu!'}</h1></div>`; if (!k) $('.num').style.fontSize = '20cqh'; audio.sfx(k ? 'dem' : 'di'); audio.say(k ? ['', 'Một', 'Hai', 'Ba'][k] : 'Bắt đầu');
      if (k === 0) return later(play, 650); k--; later(step, 900);
    }; later(step, 500);
  }
  function play() {
    state = 'play'; t = 0; lostAt = 0; paused = false; newRuns(); shown = {}; perf.startLog(() => state === 'play' && !paused ? t : null);
    view.innerHTML = HUD(`<div class="top"><span id="tm"></span><i><u id="pb"></u></i></div>${runs.map((_, i) => `<div class="pl ${i ? 'r' : 'l'}" style="--c:${COLORS[i]}"><small>${THU[i].ten}</small>${XU} <span id="c${i}">0</span></div>`).join('')}<div class="streak" id="sk" hidden></div>`);
    $('#ps').onclick = () => pause('tay'); next(.5);
  }
  function show(text, cls = '', d = .9) { const b = $('#big'); if (!b) return; b.className = 'big ' + cls; b.textContent = text; b.style.setProperty('--d', d + 's'); void b.offsetWidth; b.classList.add('show'); }
  function pop(text, p, c = '#fff') { const el = $('#pops'); if (!el) return; const v = p.clone().project(cam), d = document.createElement('div'); d.className = 'pop'; d.textContent = text; d.style.cssText = `left:${clamp(v.x * 50 + 50, 8, 92)}cqw;top:${clamp(50 - v.y * 50, 20, 88)}cqh;color:${c}`; el.append(d); later(() => d.remove(), 900); }
  function fireworks(m, gap = 650) { for (let i = 0; i < m; i++) later(() => audio.sfx('rit'), i * gap); for (let i = 0; i < m; i++) later(() => { audio.sfx('phao'); burst(V(rnd(-4.5, 4.5), rnd(3.6, 5.2), state === 'result' ? 3 : -3), RB, 42, 6); }, i * gap + 420); } // tiếng nổ trùng lúc pháo bung
  const score = (R, v) => { R.pts += v; const e = $('#c' + R.i); if (e) { e.textContent = R.pts; e.parentNode.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], 250); } };
  const setStreak = v => { streak = v; bestStreak = Math.max(bestStreak, v); const e = $('#sk'); if (!e) return; e.hidden = v < 2; e.innerHTML = `Liên tiếp ${v} ${LUA}`; };
  function pause(by) {
    if (!live()) return; paused = true; pausedBy = by; $('#miss').hidden = true; audio.music(false); hand.enabled = by === 'tay';
    over.innerHTML = `<div class="bb scr col shade" style="z-index:20"><h1 class="title">${by === 'tay' ? 'Tạm dừng' : 'Các con đâu rồi?'}</h1>${by === 'tay' ? '' : '<div class="rest f">Đứng lại trước iPad để chơi tiếp</div>'}<div class="two"><button class="btn" id="go" ${by === 'tay' ? 'data-hand' : ''}>▶ Chơi tiếp</button><button class="btn alt" id="mn2">Về menu</button></div></div>`;
    over.querySelector('#go').onclick = resume; over.querySelector('#mn2').onclick = app.menu;
  }
  function resume() { paused = false; over.innerHTML = ''; hand.enabled = false; lostAt = 0; audio.music(true, t > 50 ? 2 : t > 25 ? 1 : 0); }
  function finish() {
    state = 'result'; ball = { ph: 'none' }; audio.music(false); audio.sfx('het'); audio.sfx('votay'); fireworks(5, 700); later(() => audio.sfx('votay'), 2000); hand.enabled = true; app.cam('hide'); rounds++; chars.forEach(c => { c.plan = null; });
    const sum = runs.reduce((s, R) => s + R.pts, 0), key = `04-diem-${n}-${ages.slice(0, n).join('-')}`, best = store.get(key, 0), rec = sum > best; if (rec) store.set(key, sum);
    const k = runs.reduce((s, R) => s + R.ok, 0) / Math.max(1, runs.reduce((s, R) => s + R.all, 0)), stars = k >= .7 ? 3 : k >= .35 ? 2 : 1; rest = rounds % 3 === 0 ? 20 : 0;
    app.lastResult = `Game 04 Bóng bàn, ${n} người, tổng ${sum}, liên tiếp dài nhất ${bestStreak}${runs.map(R => `\nP${R.i + 1} (mức ${muc(R.i).ten}): ${R.pts} điểm, trúng ${R.ok}/${R.all}, bóng vàng ${R.gold}. Trượt: vung sớm ${R.early}, vung muộn ${R.late}, không thấy vung ${R.none}. Tốc độ vung: ${R.speeds.length ? `trung bình ${(R.speeds.reduce((a, b) => a + b, 0) / R.speeds.length).toFixed(1)}, lớn nhất ${Math.max(...R.speeds).toFixed(1)}` : '–'}`).join('')}`;
    view.innerHTML = `<div class="bb scr col end"><div><h1 class="title">${n === 1 ? 'Con giỏi quá!' : 'Hai bạn giỏi quá!'}</h1><div class="st">${[1, 2, 3].map(i => i <= stars ? SAO : SAO.replace('<svg', '<svg class="off"')).join('')}</div></div>
      <div><div class="foot" style="margin-bottom:2cqh"><div class="rest f" id="rs">${rest ? '' : rec ? 'Kỷ lục mới!' : `Kỷ lục: ${best}`}</div></div><div class="foot f">${runs.map(R => `<div class="rc" style="--c:${COLORS[R.i]};order:${R.i * 2}"><strong>${XU} ${R.pts}</strong>${THU[R.i].ten}: trúng ${R.ok}/${R.all}</div>`).join('')}
      <button class="btn" id="ag" data-hand style="order:1" ${rest ? 'disabled' : ''}>Chơi lại</button><button class="btn alt" id="mn3" data-hand style="order:3">Menu</button></div></div></div>`;
    $('#ag').onclick = ready; $('#mn3').onclick = app.menu; audio.say(rest ? 'Giỏi quá. Nghỉ uống nước một chút nhé' : n === 1 ? 'Con giỏi quá' : 'Hai bạn giỏi quá');
    if (rest) { const go = () => { const e = $('#rs'); if (state !== 'result' || !e) return; if (rest <= 0) { e.textContent = 'Chơi tiếp được rồi!'; $('#ag').disabled = false; return; } e.textContent = `Nghỉ uống nước nhé: ${rest}`; rest--; later(go, 1000); }; go(); }
  }

  // ---- luật chơi: none → hold (thú cầm bóng) → in (bay tới bé) → out (bay sang thú) → dead ----
  const opp = x => n === 1 ? 3 : x < 0 ? 2 : 3;
  function next(wait) { ball = { ph: 'hold', t0: T, T: wait, k: n === 1 ? 3 : Math.random() < .5 ? 2 : 3 }; const c = chars[ball.k]; ball.A = V((n === 1 ? 0 : c.k === 2 ? -1.2 : 1.2) + rnd(-.3, .3), 1.65, -CHAM); c.plan = { t: T + wait, c: ball.A }; }
  function sendIn(A, k) {
    let i = 0; if (n === 2) { i = Math.random() < .85 ? 1 - lastWho : lastWho; if (state === 'try' && runs[i].thu >= 2) i = 1 - i; } lastWho = i;
    const g = state === 'play' && sinceGold >= VANG_MOI && t < TOTAL - 5; if (g) { sinceGold = 0; audio.sfx('vang'); show('ĐẬP MẠNH!', 'gold', 2); audio.say('Đập mạnh'); }
    const D = V(aimX(i, n, ages[i]), g ? 2.3 : 1.62, CHAM);
    ball = { ph: 'in', t0: T, T: g ? BAY_VANG : flight(t, ages[i], state === 'try'), A: A.clone(), N: V(lerp(A.x, D.x, .62), BAN.h + .18, 2.7), D, i, k, g, h: g ? [2.1, .9] : [.85, .4] };
    audio.sfx('vot'); burst(A, [white], 6, 2); runs[i].all += state === 'play';
  }
  function hit(R, sw) {
    const c = muc(R.i), b = ball, smash = b.g && sw.speed >= c.manh, strong = !b.g && c.huong && sw.speed > 5.5 && Math.random() < .3, win = smash || strong, from = bp.clone();
    const x = c.huong ? clamp(from.x * .3 + sw.vx * .22, -1.9, 1.9) : rnd(-1.3, 1.3), k = opp(x), D = V(win ? clamp(x * 1.3, -2, 2) : x, win ? 1.5 : 1.62, win ? -8.5 : -CHAM), TT = smash ? .62 : win ? .8 : BAY_DI;
    ball = { ph: 'out', t0: T, T: TT, A: from, N: V(lerp(from.x, D.x, .6), BAN.h + .18, -2.9), D, i: R.i, k, g: b.g, win, smash, h: smash ? [.1, .1] : [.75, .35] };
    if (!win) chars[k].plan = { t: T + TT, c: D }; else chars[k].lunge = T + TT * .8;
    sw.used = true; R.speeds.push(sw.speed); const pl = chars[R.i].plan; if (!pl || T - pl.t > .05) chars[R.i].plan = { t: T, c: from, s: b.g }; else pl.c.copy(from);
    audio.sfx(smash ? 'dap' : 'vot'); burst(from, b.g ? [gold, white] : [pc[R.i], white], b.g ? 50 : 16, b.g ? 6 : 3); if (smash) shake = 1;
    if (state === 'try') { R.thu++; show('Giỏi!', '', .8); audio.sfx('qua'); return; }
    R.ok++; sinceGold++; setStreak(streak + 1); let v = DIEM.danh; if (b.g) { v = smash ? DIEM.vang : DIEM.vangNhe; R.gold += smash; } score(R, v); pop('+' + v, from, b.g ? '#ffe14d' : '#fff');
    if (streak % 5 === 0) { runs.forEach(q => score(q, DIEM.chuoi)); hype = 1; audio.sfx('cong'); audio.sfx('votay'); if (!b.g) show(`${streak} quả liên tiếp!`, 'gold', 1.1); }
  }
  function rules() {
    const b = ball; if (b.ph === 'none') return; const e = T - b.t0;
    if (b.ph === 'hold') { if (e >= b.T) sendIn(b.A, b.k); return; }
    if (b.ph === 'dead') { if (e >= b.T) { if (state === 'play' && t >= TOTAL) finish(); else if (state === 'try' && (runs.every(R => R.thu >= (n === 1 ? 3 : 2)) || t > 32)) count(); else next(.7); } return; }
    if (!b.bounced && e / b.T >= NAY) { b.bounced = true; audio.sfx('ban'); }
    if (b.ph === 'out') {
      if (e < b.T) return;
      if (b.win) { // thú đỡ không được
        chars[b.k].spin = T; hype = 1; audio.sfx('reo'); audio.sfx('phao'); burst(V(-2, 3, 0), RB, 40, 6); burst(V(2, 3, 0), RB, 40, 6); if (b.smash) fireworks(2, 300); show(b.smash ? 'TUYỆT VỜI!' : 'ĂN ĐIỂM!', 'gold', 1.2); if (!b.smash) { score(runs[b.i], DIEM.thang); } ball = { ...b, ph: 'dead', t0: T, T: 1.2, s0: b.t0, T0: b.T }; return;
      }
      if ((state === 'play' && t >= TOTAL) || (state === 'try' && runs.every(R => R.thu >= (n === 1 ? 3 : 2)))) { ball = { ph: 'dead', t0: T, T: .5 }; return; }
      sendIn(b.D, b.k); return;
    }
    const R = runs[b.i], c = muc(b.i), arr = b.t0 + b.T, S = R.swing, tr = trk[b.i];
    if (!b.cued && T > arr - .42) { b.cued = true; const q = $('#q' + b.i); if (q) { q.textContent = b.g ? 'ĐẬP!' : 'VUNG!'; q.classList.remove('show'); void q.offsetWidth; q.classList.add('show'); } }
    if (!b.acc) {
      if (S && !S.s.used && S.t >= arr - c.som) b.acc = S.s;
      else if (c.gio && T > arr - .06 && tr.cur.up && performance.now() - tr.cur.seen < 300) b.acc = { hand: tr.hand, speed: Math.max(1.5, tr.cur.speed), vx: 0, vy: 0 };
      if (b.acc) { chars[b.i].hand = b.acc.hand; chars[b.i].plan = { t: Math.max(T, arr), c: b.D.clone(), s: b.g }; }
    }
    if (b.acc && T >= arr) return hit(R, b.acc);
    if (T > arr + c.muon) { // trượt: không trừ điểm, có bóng mới ngay
      const early = S && !S.s.used && S.t > b.t0 + .25 && S.t < arr - c.som; R.lastMiss = arr; if (state === 'play') { if (early) R.early++; else { R.none++; R.wait = arr; } setStreak(0); }
      audio.sfx('hut'); if (early) { show('Chờ bóng tới nhé', '', 1); audio.say('Chờ bóng tới nhé'); } else if (state === 'try') { show('Vung tay nào!', '', 1); audio.say('Vung tay nào'); }
      ball = { ...b, ph: 'dead', t0: T, T: .7, s0: b.t0, T0: b.T };
    }
  }
  function tickLive(dt, now) {
    if (now - sampleAt > 1000) { sampleAt = now; if (state === 'play') perf.sample(); }
    const gone = P.list.filter(p => !p.seen(now, 1500)), miss = $('#miss');
    if (paused) { if (pausedBy === 'mat' && !gone.length) resume(); return; }
    const near = P.list.find(p => p.seen(now) && p.tooClose), txt = gone.length ? `${THU[gone[0].i].ten} ơi, đứng vào khung hình nhé` : near ? `${THU[near.i].ten} ơi, lùi lại một chút` : '';
    if (miss.textContent !== txt) miss.textContent = txt; miss.hidden = !txt;
    if (gone.length === n) { lostAt ||= now; if (now - lostAt > 1500) return pause('mat'); } else lostAt = 0;
    t += dt; T += dt;
    for (const R of runs) if (R.wait && R.swing && R.swing.t > R.wait + muc(R.i).muon && R.swing.t < R.wait + 1) { R.none--; R.late++; R.wait = 0; } // vung sau khi đã tính trượt
    if (state === 'play') { const s = Math.max(0, Math.ceil(TOTAL - t)); if (shown.s !== s) { shown.s = s; $('#tm').textContent = `Còn ${s} giây`; $('#pb').style.transform = `scaleX(${s / TOTAL})`; if (s === 50 || s === 25) audio.music(true, s === 50 ? 1 : 2); } }
    rules();
  }

  // ---- vẽ ----
  const m4 = new THREE.Matrix4(), v1 = V(), v2 = V(), v3 = V(), yA = V(), xA = V(), zA = V(), DOWN = V(0, -1, 0), tgt = V(), bk = V(), fo = V();
  function drawChar(A, dt, now) {
    const k = A.k, i = k < 2 ? k : -1, on = k < 2 ? k < n : n === 2 || k === 3; A.root.visible = A.vot.visible = on; if (!on) return;
    const side = A.side, s = now / 1000, face = i >= 0 && (state === 'choose' || state === 'result' || state === 'ready'), cheer = state === 'result' && i >= 0, inPlay = state === 'try' || state === 'play';
    if (i >= 0 && trk[i] && !ball.acc) A.hand = trk[i].hand;
    const hs = i >= 0 ? (A.hand ? 1 : -1) : -1, home = n === 1 ? 0 : (k === 0 || k === 2 ? -1 : 1) * (i >= 0 ? 1.75 : 1.5);
    let tx = home, pl = A.plan, d = pl ? T - pl.t : 9;
    if (inPlay && i >= 0 && ball.ph === 'in' && ball.i === i) tx = ball.D.x - hs * .98; else if (i < 0 && pl && d < .1) tx = pl.c.x + .98; else if (pl && d < .5) tx = A.x;
    A.x += (tx - A.x) * (1 - Math.exp(-(i >= 0 ? 7 : 6) * dt));
    const dizzy = T - A.spin, hop = cheer ? Math.abs(Math.sin(s * 6 + k)) * .42 : Math.abs(Math.sin(s * 4.4 + k * 1.3)) * .06; let y = hop;
    // vợt: đi theo tay bé; lúc đánh thì vung tới bóng
    const h = i >= 0 ? trk[i]?.cur : null, seen = h && now - h.seen < 500;
    if (face) tgt.set(A.x - .8, 1.95 + Math.sin(s * 6 + k) * .18, side * (DUNG + .15));
    else if (seen) tgt.set(A.x + hs * .2 + clamp(h.x * .85, -1.4, 1.4), clamp(1.5 - h.y * .85, .95, 2.7), side * (DUNG - .45));
    else tgt.set(A.x + hs * .82, 1.1 + Math.sin(s * 4.4 + k) * .05, side * (DUNG - .45));
    let sw = 0, fast = 14;
    if (pl && d > -.6 && d < .7) {
      const c = pl.c, g = pl.s; bk.set(A.x + hs * 1.15, g ? 2.5 : 1.2, side * (DUNG + .65)); fo.set(A.x - hs * .2, g ? 1.1 : 2.1, side * (DUNG - .9)); v3.copy(tgt); fast = 60;
      if (d < -.15) { const q = sm((d + .6) / .42); tgt.lerp(bk, q); sw = -q; } else if (d < 0) { const q = (d + .15) / .15; tgt.lerpVectors(bk, c, q * q); sw = lerp(-1, 1, q); }
      else if (d < .16) { const q = d / .16; tgt.lerpVectors(c, fo, 1 - (1 - q) * (1 - q)); sw = 1; } else { const q = sm((d - .16) / .5); tgt.lerpVectors(fo, v3, q); sw = 1 - q; }
      if (g && d > -.45 && d < .3) y += Math.sin((d + .45) / .75 * Math.PI) * .6;
    }
    if (A.lunge && T > A.lunge - .3 && T < A.lunge + .4) tgt.y = 2.2;
    if (ball.ph === 'hold' && ball.k === k && d < -.6) tgt.set(ball.A.x + .25, 1.35, side * (DUNG - .4));
    A.P.lerp(tgt, 1 - Math.exp(-fast * dt));
    const sc = i >= 0 ? 1.12 : 1.3; A.root.position.set(A.x, y, side * DUNG); A.root.scale.setScalar(sc);
    const ry = (side > 0 ? 0 : Math.PI) + (face ? Math.PI : 0); A.ry = A.ry === undefined ? ry : lerp(A.ry, ry, 1 - Math.exp(-8 * dt)); A.root.rotation.y = A.ry + (dizzy < 2.5 ? 12.566 * (1 - Math.exp(-dizzy * 2.2)) : 0);
    A.body.rotation.set(-.08, sw * .5 * hs * (i >= 0 ? 1 : -1), Math.sin(s * 2.2 + k) * .025); A.head.rotation.set(0, -sw * .35, Math.sin(s * 3 + k) * .05);
    const w = Math.sin(s * 8.8 + k) * .25; A.lL.rotation.x = cheer ? 0 : w; A.lR.rotation.x = cheer ? 0 : -w; A.tail.rotation.y = Math.sin(s * 8 + k) * .4;
    const right = face || i < 0 || A.hand === 1, arm = right ? A.aR : A.aL, off = right ? A.aL : A.aR;
    off.scale.set(1, 1, 1); off.rotation.set(.5, 0, (face ? 2.4 + Math.sin(s * 9) * .3 : .7) * (right ? -1 : 1)); A.root.updateMatrixWorld(true);
    v1.copy(arm.position).applyMatrix4(A.body.matrixWorld); yA.copy(A.P).sub(v1).normalize(); yA.y += .55; yA.normalize(); zA.set(-.35 * sw * hs, 0, side); xA.crossVectors(yA, zA).normalize(); zA.crossVectors(xA, yA);
    A.vot.position.copy(A.P); A.vot.quaternion.setFromRotationMatrix(m4.makeBasis(xA, yA, zA)); A.vot.scale.setScalar(sc * .95);
    v2.copy(A.P).addScaledVector(yA, -.56 * sc); A.body.worldToLocal(v2); v2.sub(arm.position); const L = v2.length(); arm.quaternion.setFromUnitVectors(DOWN, v2.normalize()); arm.scale.set(1, clamp(L / .32, .7, 3), 1);
    B.shadow.put(A.x, .05, side * DUNG, 0, 1.8, 1, 1.5);
  }
  function drawBall(now) {
    const b = ball; if (b.ph === 'none' || (b.ph === 'dead' && !b.A)) return;
    if (b.ph === 'hold') { bp.copy(b.A); const e = b.T - (T - b.t0); bp.y += Math.abs(Math.sin(e * 3.2)) * .35; bp.z += .1; B.ball.put(bp.x, bp.y, bp.z, 0, 1, 1, 1, white); return; }
    const s = b.ph === 'dead' ? { ...b, t0: b.s0, T: b.T0 ?? b.T } : b;
    const c = b.g ? gold : white, z = b.g ? 1.6 : 1; path(s, T, bp, s.h); if (Math.abs(bp.z) > 12 || (b.ph === 'dead' && T - b.t0 > .5)) return;
    B.ball.put(bp.x, bp.y, bp.z, 0, z, z, z, c);
    for (let i = 1; i < 16; i++) { const tt = T - i * .014; if (tt < s.t0) break; path(s, tt, v1, s.h); B.trail.put(v1.x, v1.y, v1.z, 0, z * 1.1 * (1 - i / 17), undefined, undefined, c); }
    if (Math.abs(bp.x) < BAN.w / 2 && Math.abs(bp.z) < BAN.l / 2) { const q = .85 - (bp.y - 1) * .12; B.shadow.put(bp.x, BAN.h + .03, bp.z, 0, q, 1, q); }
    if (b.ph !== 'in') return;
    const u = (T - b.t0) / b.T, cc = b.g ? gold : pc[b.i], e = clamp((u - .05) / .12);
    if (u < NAY) { const q = (.32 + .14 * Math.abs(Math.sin(now / 110))) * e; B.flat.put(b.N.x, BAN.h + .035, b.N.z, 0, q, 1, q, cc); }
    const q = clamp((u - .3) / .7); if (q > 0) { const w = .44; B.aim.put(b.D.x, b.D.y, b.D.z, 0, w, w, 1, cc); const o = w + (1 - q) * .8; B.aim.put(b.D.x, b.D.y, b.D.z, 0, o, o, 1, white); }
  }
  const look = V(0, 1, 0), camP = V(0, 5, 14), CAM = { play: [V(0, 4.9, 12.9), V(0, .75, 0)], one: [V(0, 4.6, 12.3), V(0, .8, 0)], show: [V(0, 2.7, 13.4), V(0, 1.75, 2)] };
  function draw(dt, now) {
    for (const k in B) B[k].begin();
    const playing = state === 'try' || state === 'play' || state === 'count'; fanU.uT.value = now / 1000 % 1000; hype = Math.max(state === 'result' ? 1 : 0, hype - dt * .55); fanU.uH.value = lerp(fanU.uH.value, Math.min(1, hype), .1);
    ghostU.uA.value = lerp(ghostU.uA.value, playing ? .2 : 1, 1 - Math.exp(-4 * dt)); beams.forEach((b, i) => { b.rotation.x = Math.sin(now / 1600 + i * 1.7) * .16; }); beamM.opacity = .07 + hype * .06;
    drawBall(now); for (const c of chars) drawChar(c, dt, now);
    if (state === 'result' && Math.random() < dt * 4) burst(V(rnd(-5, 5), rnd(3, 5), 4), RB, 16, 4);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= dt; if (p.l <= 0) { parts[i] = parts.at(-1); parts.pop(); continue; } p.vy -= 10 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += dt * 8; B.star.put(p.x, p.y, p.z, p.a, Math.min(1, p.l * 2) * 1.5, undefined, undefined, p.c, p.a); }
    for (const k in B) B[k].end();
    const [cp, cl] = playing ? n === 1 ? CAM.one : CAM.play : CAM.show, q = 1 - Math.exp(-3 * dt); camP.lerp(cp, q); look.lerp(cl, q); shake *= Math.exp(-7 * dt); cam.position.copy(camP); cam.position.x += Math.sin(now / 18) * shake * .16; cam.position.y += Math.cos(now / 21) * shake * .1; cam.lookAt(look);
    r.render(scene, cam);
  }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame); if (Q.bo(now, !((state === 'try' || state === 'play') && !paused) && state !== 'count')) return; const raw = (now - last) / 1000, dt = Math.min(.1, Math.max(0, raw)); last = now; Q.frame(raw);
    if (state === 'try' || state === 'play') tickLive(dt, now); else if (state === 'ready') tickReady(now); else T += dt;
    draw(paused ? 0 : dt, now);
  }
  choose(); await r.compileAsync?.(scene, cam).catch(() => {}); if (alive) raf = requestAnimationFrame(frame);
  const hide = () => { if (document.hidden) pause('tay'); }; document.addEventListener('visibilitychange', hide);
  return {
    get debug() { return { state, t, T, n, runs, ball, streak, trk, calls: r.info.render.calls, tris: r.info.render.triangles, skip(s) { t = s; } }; },
    destroy() {
      alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); offPose(); Q.dispose(); document.removeEventListener('visibilitychange', hide); audio.music(false); scene.background = null;
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); o.isInstancedMesh && o.dispose(); }); bd.tex.dispose(); shTex.dispose(); perf.note = '';
    }
  };
}
