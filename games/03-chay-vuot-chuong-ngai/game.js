// Chạy cầu vồng: nghiêng/bước để đổi làn, nhảy qua rào, ngồi chui qua thanh.
import * as THREE from 'three';
import { getRenderer, Batch, Quality } from '../../shared/kit3d.js';
import { Players, COLORS } from '../../shared/players.js';
import { animal, shapes, LANE, THU } from './models.js';
import { MUC, MAN_S, SO_MAN, TOTAL, CHAN, chung, distAt, makeLevel, baiRieng } from './level.js';
import { MAPS } from './maps/index.js';

if (!document.getElementById('css03')) { const l = document.createElement('link'); l.id = 'css03'; l.rel = 'stylesheet'; l.href = new URL('./game.css', import.meta.url); document.head.append(l); }
const RAINBOW = ['#ff6f9f', '#ffa24d', '#ffd84d', '#5fdc8f', '#4fc0ff', '#a884ff'].map(c => new THREE.Color(c));
const arrow = a => `<svg viewBox="-50 -50 100 100"><g transform="rotate(${a})"><path d="M0-44 40-2H18V42H-18V-2H-40Z" fill="#ffd23f" stroke="#4a37a8" stroke-width="7" stroke-linejoin="round"/></g></svg>`, XU = '<em class="xu"></em>';
const ROW = 2, AIR = 0.82, CUE = { hurdle: [arrow(0), 'NHẢY!', 'Nhảy'], bar: [arrow(180), 'NGỒI!', 'Ngồi'], '-1': [arrow(-90), 'SANG TRÁI', 'Sang trái'], 1: [arrow(90), 'SANG PHẢI', 'Sang phải'], 0: ['', 'VÀO GIỮA', 'Vào giữa'] };
// Ngôi sao tự vẽ (bản gốc sao.svg), tải và giải nén một lần lúc mở game (emoji cỡ lớn vẽ lần đầu nghi làm iPad khựng)
const SAO = new Image(); SAO.src = new URL('./sao.webp', import.meta.url).href; const IMG = `<img src="${SAO.src}" alt="">`;
const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, k) => a + (b - a) * k;

export async function mount(app) {
  const { view, over, audio, pose, hand, store, perf } = app;
  const r = getRenderer(app.gl), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 16 / 9, .1, 160), Q = new Quality(r, cam, 50);
  scene.fog = new THREE.Fog(0xffffff, 34, 92);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9a6ff, 2.1)); const sun = new THREE.DirectionalLight(0xfff2d6, 1.9); sun.position.set(-4, 9, 6); scene.add(sun);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), shiny = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x666666 }), solid = new THREE.MeshLambertMaterial(), haiMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

  // ---- cảnh nền ----
  const skyU = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: skyU, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying float v;void main(){v=position.y*.5+.5;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'uniform vec3 a,b;varying float v;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(.45,1.,v)),1.);\n#include <colorspace_fragment>\n}' }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 130, 1, 44).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial()); ground.position.set(0, -1.1, -50); scene.add(ground);
  const G = shapes(), B = { // dùng ở mọi map
    coin: new Batch(scene, G.coin, shiny, 130), heart: new Batch(scene, G.heart, shiny, 8), cloud: new Batch(scene, G.cloud, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 12),
    shadow: new Batch(scene, new THREE.CircleGeometry(.5, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2a2257, transparent: true, opacity: .26, depthWrite: false }), 40),
    star: new Batch(scene, G.star, new THREE.MeshBasicMaterial(), 220)
  };
  const clouds = Array.from({ length: 8 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * rnd(14, 50), y: rnd(15, 22), z: rnd(-80, -62), k: rnd(1.1, 2.2), v: rnd(.2, .6) }));
  const mauTrang = () => new THREE.Color(), tc = { a: mauTrang(), b: mauTrang(), g: mauTrang(), h: mauTrang(), n: mauTrang() }, hillC = mauTrang();
  let map = null, canh = null, nhom = []; // map đang chạy, cảnh của nó, các nhóm vật phải dọn khi đổi map
  const theme = (k, now) => { const m = map.man[k]; tc.a.set(m.sky[0]); tc.b.set(m.sky[1]); tc.g.set(m.ground); tc.h.set(m.hill); tc.n.set(m.nang || '#fff2d6'); if (now) paint(1); };
  const paint = k => { skyU.a.value.lerp(tc.a, k); skyU.b.value.lerp(tc.b, k); ground.material.color.lerp(tc.g, k); hillC.lerp(tc.h, k); sun.color.lerp(tc.n, k); scene.fog.color.copy(skyU.b.value); };
  function setMap(id) {
    const m = MAPS.find(x => x.id === id) || MAPS[0]; if (m === map) return;
    for (const b of nhom) { scene.remove(b.mesh); b.mesh.geometry.dispose(); b.mesh.dispose(); if (![mat, shiny, solid, haiMat].includes(b.mesh.material)) b.mesh.material.dispose(); }
    nhom = []; map = m; ground.position.y = m.nen;
    canh = m.tao({ mat, solid, shiny, haiMat, batch: (geo, ma, max) => { const b = new Batch(scene, geo, ma, max); nhom.push(b); return b; } });
    theme(0, true);
  }

  // ---- hạt lấp lánh ----
  const parts = [];
  function burst(x, y, z, cols, n, pow = 4) { if (Q.low) n >>= 1; for (let i = 0; i < n && parts.length < 210; i++) parts.push({ x, y, z, vx: rnd(-pow, pow), vy: rnd(1, pow * 1.5), vz: rnd(-pow, pow) * .6, l: rnd(.5, 1), a: rnd(0, 6), c: cols[Math.random() * cols.length | 0] }); }
  const GOLD = [new THREE.Color('#ffd23f'), new THREE.Color('#fff3b0')], RED = [new THREE.Color('#ff4d6d'), new THREE.Color('#ffffff')];

  // ---- trạng thái ----
  let state = 'choose', n = store.get('03-nguoi', 2), P = null, runs = [], dist = 0, t = 0, man = 0, last = performance.now(), raf, alive = true, offPose, timers = [], lostAt = 0, cueI = 0, paused = false, pausedBy = '', sampleAt = 0, level = [], speed = MUC.tb.speed, rounds = 0, rest = 0;
  const tuoi = { lon: 'tb', nho: 'de' }, ages = store.get('03-muc', store.get('03-tuoi', ['lon', 'nho']).map(k => tuoi[k])).map(k => MUC[k] ? k : 'tb'); // bản cũ lưu mức theo tuổi
  const cfg = () => ages.map(k => MUC[k]), kyLuc = k => store.get('03-diem-' + k, k === 'tb' ? store.get('03-diem', 0) : 0);
  let chon = store.get('03-map', MAPS[0].id); setMap(chon); // '' = Bất ngờ
  const chars = [0, 1].map(i => { const a = animal(i, shiny); scene.add(a.root); return a; });
  const later = (f, ms) => { const id = setTimeout(() => alive && f(), ms); timers.push(id); return id; };
  const el = h => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
  const trackX = i => n === 1 ? 0 : (i ? 2.75 : -2.75);

  app.colorOf = p => { const k = P?.list.findIndex(q => q.pose === p); return k >= 0 ? COLORS[k] : '#ffffff'; };
  offPose = pose.on((list, now) => P?.update(list, pose.aspect, now));

  function newRuns() { runs = Array.from({ length: n }, (_, i) => ({ i, x: trackX(i), tx: 0, y: 0, jt: -1e9, jumpSeen: -1e9, duckK: 0, hearts: 3, coins: 0, pts: 0, ok: 0, all: 0, hurt: -1e9, next: 0, combo: 0, obs: [] })); }
  newRuns();

  // ---- các màn hình ----
  const kid = c => `<g fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"><circle cx="0" cy="-34" r="10" fill="${c}"/><path d="M0-18V14M0-10l-20-16M0-10l20-16M0 14l-13 28M0 14l13 28"/></g>`;
  function choose() {
    state = 'choose'; P = null; app.cam('hide'); hand.enabled = true; audio.music(true, 0, 'menu'); over.innerHTML = ''; theme(0); dist = 0; newRuns(); pose.setPlayers(2);
    view.innerHTML = `<div class="scr col"><button class="btn alt back" id="bk" data-hand>← Menu</button><h1 class="title">Mấy bạn chơi?</h1><div class="two">
      <button class="pick" data-n="1" data-hand><svg viewBox="-40 -50 80 100">${kid(COLORS[0])}</svg>1 bạn</button>
      <button class="pick" data-n="2" data-hand><svg viewBox="-75 -50 150 100"><g transform="translate(-35)">${kid(COLORS[0])}</g><g transform="translate(35)">${kid(COLORS[1])}</g></svg>2 bạn</button></div></div>`;
    view.querySelector('#bk').onclick = app.menu;
    view.querySelectorAll('.pick').forEach(b => b.onclick = () => { n = +b.dataset.n; store.set('03-nguoi', n); chonMap(); });
  }
  const XX = `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(-10 50 50)"><rect x="18" y="18" width="64" height="64" rx="15" fill="#fff" stroke="#4a37a8" stroke-width="4"/><g fill="#ff4d6d"><circle cx="35" cy="35" r="7"/><circle cx="65" cy="35" r="7"/><circle cx="50" cy="50" r="7"/><circle cx="35" cy="65" r="7"/><circle cx="65" cy="65" r="7"/></g></g></svg>`;
  function chonMap() {
    state = 'map'; P = null; hand.enabled = true; app.cam('hide'); over.innerHTML = ''; audio.music(true, 0, 'menu'); pose.setPlayers(2);
    view.innerHTML = `<div class="scr col"><button class="btn alt back" id="bk" data-hand>← Lùi</button><h1 class="title">Chạy ở đâu?</h1><div class="duong">
      ${MAPS.map(m => `<button data-m="${m.id}" class="${m.id === chon ? 'on' : ''}" data-hand><i><img src="${new URL(`./maps/${m.id}.webp`, import.meta.url).href}" alt=""></i><span>${m.ten}</span></button>`).join('')}
      <button data-m="" class="${chon ? '' : 'on'}" data-hand><i class="xx">${XX}</i><span>Bất ngờ</span></button></div></div>`;
    view.querySelector('#bk').onclick = choose;
    view.querySelectorAll('.duong button').forEach(b => b.onclick = () => { chon = b.dataset.m; store.set('03-map', chon); ready(); });
  }
  function ready() {
    state = 'ready'; over.innerHTML = ''; hand.enabled = false; pose.setPlayers(n); P = new Players(n, cfg());
    if (chon) setMap(chon); else { const khac = MAPS.filter(m => m.id !== store.get('03-map-cuoi', '')); setMap(khac[Math.random() * khac.length | 0].id); } // Bất ngờ: luôn khác map vừa chơi
    store.set('03-map-cuoi', map.id); newRuns(); dist = 0; t = 0; man = 0; theme(0); app.cam(pose.cameraOn ? 'big' : 'hide'); audio.music(true, 0, 'chay');
    const draw = () => {
      view.innerHTML = `<div class="scr col ready"><button class="btn alt back" id="bk">← Menu</button><h1 class="title">${n === 2 ? 'Mỗi bạn đứng một bên nhé' : 'Đứng vào giữa nhé'}</h1>
        <div class="slots">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b class="f" id="s${i}">Đang chờ…</b></div>`).join('')}</div>
        <div class="ages">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b>${THU[i].ten}</b>${Object.keys(MUC).map(k => `<button class="${k === ages[i] ? 'on' : ''}" data-i="${i}" data-k="${k}">${MUC[k].ten}</button>`).join('')}</div>`).join('')}</div></div>`;
      view.querySelector('#bk').onclick = app.menu;
      view.querySelectorAll('.ages button').forEach(b => b.onclick = () => { const i = +b.dataset.i; ages[i] = b.dataset.k; P.list[i].setLevel(MUC[ages[i]]); store.set('03-muc', ages); audio.sfx('chon'); draw(); });
    };
    draw(); audio.say(n === 2 ? 'Mỗi bạn đứng một bên nhé' : 'Con đứng vào giữa nhé');
  }
  function tickReady(now) {
    let all = true;
    P.list.forEach((p, i) => {
      const s = view.querySelector('#s' + i); let m = 'Sẵn sàng ✓', ok = true;
      if (!p.seen(now)) { m = n === 2 ? (i ? 'Bạn bên phải đâu?' : 'Bạn bên trái đâu?') : 'Con đứng đâu rồi?'; ok = false; }
      else if (p.tooClose) { m = 'Lùi lại một chút'; ok = false; } else if (p.tooFar) { m = 'Lại gần hơn chút'; ok = false; } else if (!p.still()) { m = 'Đứng yên nào…'; ok = false; }
      if (s && s.textContent !== m) s.textContent = m; all &&= ok;
    });
    if (all) count();
  }
  function count() {
    state = 'count'; P.list.forEach(p => p.calibrate(performance.now())); app.cam(pose.cameraOn ? 'small' : 'hide');
    let k = 3; const step = () => {
      if (state !== 'count') return;
      view.innerHTML = `<div class="scr col"><h1 class="title num">${k || 'Chạy!'}</h1></div>`; audio.sfx(k ? 'dem' : 'di'); audio.say(k ? ['', 'Một', 'Hai', 'Ba'][k] : 'Chạy nào');
      if (k === 0) return later(play, 650); k--; later(step, 900);
    }; step();
  }
  function play() {
    state = 'play'; t = 0; dist = 0; man = 0; cueI = 0; lostAt = 0; paused = false; newRuns(); const c = chung(ages.slice(0, n)); speed = c.speed; level = makeLevel(c); perf.startLog(() => state === 'play' && !paused ? t : null);
    const now = performance.now(); P.list.forEach(p => p.seen(now) && p.calibrate(now));
    for (const R of runs) R.obs = baiRieng(level, ages[R.i]);
    view.innerHTML = `<div class="hud f"><div class="top"><span id="mn"></span><i><u id="pb"></u></i></div>
      ${runs.map((_, i) => `<div class="pl ${i ? 'r' : 'l'}" style="--c:${COLORS[i]}"><div class="h" id="h${i}"></div>${XU} <span id="c${i}">0</span></div><div class="cue" id="q${i}" style="left:${n === 1 ? 30 : i ? 52 : 8}cqw"></div><div class="cue khen" id="k${i}" style="left:${n === 1 ? 30 : i ? 52 : 8}cqw">${IMG}Tuyệt vời!</div>`).join('')}
      <div class="miss" id="miss" hidden></div><button class="pause" id="ps" aria-label="Tạm dừng">⏸</button></div>`;
    view.querySelector('#ps').onclick = () => pause('tay'); runs.forEach(hud); name();
  }
  const name = () => view.querySelector('#mn').textContent = `Màn ${man + 1}: ${map.man[man].ten}`;
  const hud = R => { view.querySelector('#h' + R.i).innerHTML = [0, 1, 2].map(k => k < R.hearts ? '❤️' : '<s>❤️</s>').join(''); view.querySelector('#c' + R.i).textContent = R.coins; };
  function cue(i, icon, text) { const q = view.querySelector('#q' + i); if (!q) return; q.innerHTML = `<big>${icon}</big>${text}`; q.classList.remove('show'); void q.offsetWidth; q.classList.add('show'); }
  function khen(i) { const q = view.querySelector('#k' + i); view.querySelector('#q' + i)?.classList.remove('show'); q.getAnimations().forEach(a => a.cancel()); q.animate([{ opacity: .001, transform: 'scale(.4) rotate(-12deg)' }, { opacity: 1, transform: 'scale(1.12) rotate(4deg)', offset: .22 }, { opacity: 1, transform: 'scale(1) rotate(0)', offset: .78 }, { opacity: .001, transform: 'scale(1)' }], 900); }
  function pause(by) {
    if (state !== 'play' || paused) return; paused = true; pausedBy = by; view.querySelector('#miss').hidden = true; audio.music(false); hand.enabled = by === 'tay';
    over.innerHTML = `<div class="scr col shade" style="z-index:20"><h1 class="title">${by === 'tay' ? 'Tạm dừng' : 'Các con đâu rồi?'}</h1>${by === 'tay' ? '' : '<div class="rest f">Đứng lại trước iPad để chơi tiếp</div>'}<div class="two"><button class="btn" id="go" ${by === 'tay' ? 'data-hand' : ''}>▶ Chơi tiếp</button><button class="btn alt" id="mn2">Về menu</button></div></div>`;
    over.querySelector('#go').onclick = resume; over.querySelector('#mn2').onclick = app.menu;
  }
  function resume() { paused = false; over.innerHTML = ''; hand.enabled = false; lostAt = 0; audio.music(true, man, 'chay'); }
  function finish() {
    state = 'result'; audio.music(false); audio.sfx('het'); hand.enabled = true; app.cam('hide'); rounds++; dist %= ROW * 6;
    let rec = false; for (const R of runs) if (R.pts > kyLuc(ages[R.i])) { rec = true; store.set('03-diem-' + ages[R.i], R.pts); } // kỷ lục riêng từng mức
    const kl = [...new Set(ages.slice(0, n))].map(k => `${MUC[k].ten} ${kyLuc(k)}`).join(' · ');
    const stars = R => { const k = R.ok / Math.max(1, R.all); return k >= .75 ? 3 : k >= .4 ? 2 : 1; };
    rest = rounds % 3 === 0 ? 20 : 0;
    const tie = n === 2 && runs[0].pts === runs[1].pts;
    const misses = R => [['hurdle', 'nhảy'], ['bar', 'ngồi'], ['drum', 'né']].map(([k, ten]) => { const a = R.obs.filter(o => o.type === k && (o.done === 1 || o.done === 3)), m = a.filter(o => o.done === 3); return `${ten} ${m.length}/${a.length}${m.length ? ` (giây ${m.map(o => o.missAt.toFixed(0)).join(', ')})` : ''}`; }).join(' · ');
    app.lastResult = `Game 03, ${n} người, map ${map.ten}, điểm ${runs.map(R => `P${R.i + 1}=${R.pts} (xu ${R.coins}, vượt ${R.ok}/${R.all}, nhảy ${P.list[R.i].jumps}, ngồi ${P.list[R.i].ducks}, mức ${MUC[ages[R.i]].ten})`).join(' · ')}${runs.map(R => `\nTrượt P${R.i + 1}: ${misses(R)}`).join('')}`;
    view.innerHTML = `<div class="scr col"><h1 class="title">${n === 1 ? 'Giỏi quá!' : tie ? 'Hai bạn giỏi như nhau!' : `${THU[runs[0].pts > runs[1].pts ? 0 : 1].ten} về nhất!`}</h1>
      <div class="res f">${runs.map(R => `<div class="rc" style="--c:${COLORS[R.i]}"><div class="st">${[1, 2, 3].map(k => k <= stars(R) ? IMG : `<s>${IMG}</s>`).join('')}</div><strong>${R.pts}</strong>${XU} ${R.coins} &nbsp; Vượt ${R.ok}/${R.all}</div>`).join('')}</div>
      <div class="rest f" id="rs">${rest ? '' : rec ? '🏆 Kỷ lục mới!' : `Kỷ lục: ${kl}`}</div>
      <div class="two"><button class="btn" id="ag" data-hand ${rest ? 'disabled' : ''}>Chơi lại</button><button class="btn alt" id="dm" data-hand>Đổi đường</button><button class="btn alt" id="mn3" data-hand>Về menu</button><button class="btn alt" id="rp">📋</button></div></div>`;
    view.querySelector('#ag').onclick = ready; view.querySelector('#mn3').onclick = app.menu; view.querySelector('#dm').onclick = chonMap; view.querySelector('#rp').onclick = () => app.report();
    audio.say(rest ? 'Giỏi quá. Nghỉ uống nước một chút nhé' : 'Giỏi quá');
    if (rest) { const f = () => { const s = view.querySelector('#rs'); if (state !== 'result' || !s) return; s.textContent = rest > 0 ? `🥤 Nghỉ uống nước nhé… ${rest}` : 'Chơi tiếp được rồi!'; if (rest-- > 0) later(f, 1000); else view.querySelector('#ag').disabled = false; }; f(); }
  }

  // ---- luật chơi ----
  const solve = (R, o, now) => { // trả về true nếu vượt được
    const p = P.list[R.i], late = p.cfg.grace * 1000;
    if (o.type === 'hurdle') return now - p.jumpAt < AIR * 1000 + late;
    if (o.type === 'bar') return p.duck || now - p.duckAt < 420 + late;
    return Math.abs(R.x - trackX(R.i) - o.lane * LANE) > LANE * .55;
  };
  function rules(now) {
    const sp = speed[man];
    for (const R of runs) {
      const p = P.list[R.i], late = p.cfg.grace;
      while (R.next < R.obs.length && R.obs[R.next].done) R.next++;
      for (let k = R.next; k < R.obs.length; k++) {
        const o = R.obs[k], dz = o.d - dist; if (dz > 0.2) break; if (o.done) continue;
        if (o.type === 'gate') { o.done = 1; continue; }
        if (o.type === 'coin' || o.type === 'heart') {
          const near = Math.abs(R.x - trackX(R.i) - o.lane * LANE) < LANE * .62, air = !o.air || now - p.jumpAt < AIR * 1000 + 250;
          if (near && air) { o.done = 2; const x = trackX(R.i) + o.lane * LANE; burst(x, o.y + .2, 0, o.type === 'coin' ? GOLD : RED, o.type === 'coin' ? 5 : 14, 2.6);
            if (o.type === 'coin') { R.coins++; R.pts += 10; audio.sfx('xu'); } else { R.hearts = Math.min(3, R.hearts + 1); R.pts += 30; audio.sfx('tim'); } hud(R); }
          else if (dz < -1) o.done = 1; continue;
        }
        const ok = solve(R, o, now);
        if (ok && dz <= 0 && (o.type !== 'drum' || dz < -.5)) { o.done = 1; R.ok++; R.all++; R.pts += 20; R.combo++; audio.sfx('qua'); if (R.combo % 4 === 0) { khen(R.i); audio.say('Tuyệt vời'); } }
        else if (!ok && -dz / sp > late) { // chờ thêm chút vì camera có độ trễ
          o.done = 3; o.missAt = t; R.all++; R.combo = 0;
          if (now - R.hurt > 1300) { R.hurt = now; R.hearts = Math.max(0, R.hearts - 1); audio.sfx('va'); burst(R.x, .9, 0, RED, 16, 4); hud(R); }
        }
      }
    }
    // nhắc động tác trước khoảng 1,5 giây
    while (cueI < level.length && level[cueI].t < t + 1.5) {
      const o = level[cueI++]; if (o.extra != null || !CHAN.includes(o.type)) continue;
      const key = o.type === 'drum' ? String(o.sang) : o.type; let noi = false;
      for (const R of runs) if (R.obs.some(q => q.t === o.t && q.type === o.type) && (o.type !== 'drum' || P.list[R.i].lane === o.lane)) { cue(R.i, CUE[key][0], CUE[key][1]); noi = true; }
      if (noi) audio.say(CUE[key][2]);
    }
  }
  function tickPlay(dt, now) {
    if (now - sampleAt > 1000) { sampleAt = now; perf.sample(); }
    const gone = P.list.filter(p => !p.seen(now, 1500)), miss = view.querySelector('#miss');
    if (paused) { if (pausedBy === 'mat' && !gone.length) resume(); return; }
    const near = P.list.find(p => p.seen(now) && p.tooClose);
    const txt = gone.length ? `${THU[gone[0].i].ten} ơi, đứng vào khung hình nhé` : near ? `${THU[near.i].ten} ơi, lùi lại một chút` : '';
    if (miss.textContent !== txt) miss.textContent = txt; miss.hidden = !txt;
    if (gone.length === n) { lostAt ||= now; if (now - lostAt > 1500) return pause('mat'); } else lostAt = 0;
    t += dt; dist = distAt(t, speed);
    const k = Math.min(SO_MAN - 1, t / MAN_S | 0);
    if (k !== man) { man = k; theme(k); name(); audio.sfx('cong'); audio.music(true, k, 'chay'); runs.forEach(R => burst(R.x, 2.5, -1, RAINBOW, 36, 6)); }
    view.querySelector('#pb').style.transform = `scaleX(${Math.min(1, t / TOTAL)})`;
    rules(now);
    if (t >= TOTAL) { runs.forEach(R => burst(R.x, 2.5, -1, RAINBOW, 70, 7)); finish(); }
  }

  // ---- vẽ ----
  function moveChar(i, dt, now) {
    const C = chars[i], R = runs[i]; C.root.visible = !!R; if (!R) return;
    const p = P?.list[i], run = state === 'play' && !paused, s = now / 1000;
    const lane = run && p ? p.lane : 0; R.tx = trackX(i) + lane * LANE; const ox = R.x; R.x = lerp(R.x, R.tx, 1 - Math.exp(-13 * dt));
    if (p && p.jumpAt !== R.jumpSeen) { R.jumpSeen = p.jumpAt; if (run && p.jumpAt > 0) { R.jt = now; audio.sfx('nhay'); } }
    const j = (now - R.jt) / 1000 / AIR, air = j < 1; R.y = air ? 4 * j * (1 - j) * 1.65 : 0;
    const duck = run && p && !air && (p.duck || now - p.duckAt < 350); if (duck && !R.wasDuck) audio.sfx('ngoi'); R.wasDuck = duck; R.duckK = lerp(R.duckK, duck ? 1 : 0, 1 - Math.exp(-18 * dt));
    const hurt = now - R.hurt < 1200, w = s * 13 + i * 1.5, show = state === 'result' || state === 'ready' || state === 'choose' || state === 'map';
    const cheer = state === 'result' ? Math.abs(Math.sin(s * 5 + i)) * .45 : 0, bob = run && !air ? Math.abs(Math.sin(w)) * .09 : 0;
    C.root.position.set(R.x, .02 + R.y + bob + cheer, 0); C.root.scale.setScalar(1.12);
    C.root.rotation.y = lerp(C.root.rotation.y, show ? Math.PI : 0, 1 - Math.exp(-7 * dt));
    C.body.rotation.z = lerp(C.body.rotation.z, -(R.x - ox) / Math.max(dt, .004) * .045, .3) + (hurt ? Math.sin(s * 30) * .05 : 0);
    C.body.rotation.x = -(run ? .12 : 0) - R.duckK * .35; C.body.scale.set(1 + R.duckK * .16, 1 - R.duckK * .45, 1 + R.duckK * .16);
    C.body.visible = !hurt || (now / 90 | 0) % 3 !== 0;
    const a = run ? (air ? 0 : Math.sin(w) * 1.05) : 0;
    C.lL.rotation.x = air ? -.9 : a; C.lR.rotation.x = air ? .5 : -a; C.aL.rotation.x = air ? 0 : -a; C.aR.rotation.x = air ? 0 : a;
    const up = air ? 2.3 : state === 'result' ? 2.5 + Math.sin(s * 12) * .3 : .25; C.aL.rotation.z = lerp(C.aL.rotation.z, -up, .25); C.aR.rotation.z = lerp(C.aR.rotation.z, show && state !== 'result' ? 2.3 + Math.sin(s * 8) * .35 : up, .25);
    C.head.rotation.z = Math.sin(s * 3 + i) * .05; C.tail.rotation.y = Math.sin(s * 9 + i) * .4;
    const q = 1 - R.y * .25; B.shadow.put(R.x, .03, .05, 0, 1.15 * q, 1, .95 * q);
  }
  function drawWorld(dt, now) {
    for (const k in B) B[k].begin(); for (const b of nhom) b.begin();
    const V = canh.cua;
    canh.ve({ now, dist, duong: runs.map(R => trackX(R.i)), z0: dist % ROW, row0: Math.floor(dist / ROW), le: n === 1 ? 3.4 : 6.2, nen: map.nen, mat: ground.material.color, hill: hillC, cuon: (d, span) => 8 - ((((d - dist) % span) + span) % span) });
    for (let i = 0; i < n; i++) {
      const x = trackX(i);
      const R = runs[i]; if (!R || state !== 'play') continue;
      for (let k = Math.max(0, R.next - 4); k < R.obs.length; k++) {
        const o = R.obs[k], z = -(o.d - dist); if (z < -78) break; if (z > 8 || o.done === 2 || (o.done === 3 && o.type !== 'bar')) continue;
        if (o.type === 'gate') { V.gate.put(x, 0, z); continue; }
        const ox = x + o.lane * LANE;
        if (o.type === 'coin') B.coin.put(ox, o.y + Math.sin(now / 260 + o.d) * .06, z, now / 380 + o.d * .3);
        else if (o.type === 'heart') B.heart.put(ox, o.y + Math.sin(now / 200) * .1, z, Math.sin(now / 400) * .6, 1.2);
        else if (o.type === 'drum') { V.drum.put(ox, 0, z); if (z > -30) B.shadow.put(ox, .025, z, 0, 1.6, 1, 1.5); }
        else V[o.type].put(x, 0, z);
      }
    }
    for (const c of clouds) { c.x += c.v * dt; if (c.x > 52) c.x = -52; B.cloud.put(c.x, c.y, c.z, 0, c.k * 1.6, c.k, c.k); }
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= dt; if (p.l <= 0) { parts[i] = parts.at(-1); parts.pop(); continue; } p.vy -= 11 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += dt * 8; B.star.put(p.x, p.y, p.z, p.a, Math.min(1, p.l * 2) * 1.5, undefined, undefined, p.c, p.a); }
    chars.forEach((_, i) => moveChar(i, dt, now));
    for (const k in B) B[k].end(); for (const b of nhom) b.end();
    paint(1 - Math.exp(-2.5 * dt));
    const close = state === 'result' || state === 'choose' || state === 'map', one = n === 1;
    const cy = close ? 3.2 : one ? 4.3 : 5.3, cz = close ? (one ? 7 : 8.6) : one ? 7.4 : 9;
    cam.position.x = lerp(cam.position.x, one && state === 'play' ? runs[0].x * .35 : 0, .06); cam.position.y = lerp(cam.position.y, cy, .05); cam.position.z = lerp(cam.position.z, cz, .05); cam.lookAt(cam.position.x * .7, close ? 1.6 : 1.2, close ? -2 : -7);
    r.render(scene, cam);
  }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame); if (Q.bo(now, !(state === 'play' && !paused) && state !== 'count')) return;
    const raw = (now - last) / 1000, dt = Math.min(.1, Math.max(0, raw)); last = now; Q.frame(raw);
    if (state === 'play') tickPlay(dt, now); else if (state === 'ready') tickReady(now);
    drawWorld(dt, now);
  }
  cam.position.set(0, 3.2, 8); choose(); await SAO.decode?.().catch(() => {}); await r.compileAsync?.(scene, cam).catch(() => {}); raf = requestAnimationFrame(frame);

  const hide = () => { if (document.hidden) pause('tay'); }; document.addEventListener('visibilitychange', hide);
  return {
    get debug() { return { map: map.id, speed, ages, level, state, t, dist, man, n, runs, P, parts: parts.length, nhom: nhom.map(b => [b.n, b.n * b.mesh.geometry.attributes.position.count / 3 | 0]), calls: r.info.render.calls, tris: r.info.render.triangles, skip(s) { t = s; } }; },
    destroy() {
      alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); offPose(); Q.dispose(); document.removeEventListener('visibilitychange', hide); audio.music(false);
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); o.isInstancedMesh && o.dispose(); }); [mat, shiny, solid, haiMat].forEach(m => m.dispose()); G.star.dispose(); perf.note = '';
    }
  };
}
