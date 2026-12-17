// Xuyên tường: tường có lỗ hình người chạy tới, bé tạo dáng giống cái lỗ để chui qua. 2 bạn thì thi đấu.
import * as THREE from 'three';
import { getRenderer, Batch, Quality } from '../../shared/kit3d.js';
import { Players, COLORS } from '../../shared/players.js';
import { seats, boards } from '../../shared/khan-dai.js';
import { DANG, MUC, DEM, QUA, NGHI, TRE, DIEM, CHI, fk, DoDang, ketQua, xepBai } from './dang.js';
import { Nguoi, loChi, tuongLo, tuongVo, tuongKhung, sanKhau, MAU, TEN, MAU_TUONG, VANG, TW } from './models.js';

if (!document.getElementById('css06')) { const l = document.createElement('link'); l.id = 'css06'; l.rel = 'stylesheet'; l.href = new URL('./game.css', import.meta.url); document.head.append(l); }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a);
const RB = ['#ff6f9f', '#ffa24d', '#ffd84d', '#5fdc8f', '#4fc0ff', '#a884ff'].map(c => new THREE.Color(c)), XU = '<em class="xu"></em>';
const SAO = '<svg viewBox="-52 -52 104 104"><path d="M0-42 12-15 41-12 19 8 26 37 0 22-26 37-19 8-41-12-12-15Z" fill="#ffd23f" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"/></svg>';
const VM = '<svg class="vm" viewBox="0 0 60 44"><path d="M4 40 2 8l15 13L30 2l13 19L58 8l-2 32Z" fill="#ffd23f" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>';
const Z = 2, ZXA = -12.4, NHIP = 144, BUOC = 2 * 60 / NHIP; // chỗ đứng, chỗ tường xuất hiện, mỗi số đếm dài 2 phách nhạc

export async function mount(app) {
  const { view, over, audio, pose, hand, store, perf } = app;
  const r = getRenderer(app.gl), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 16 / 9, .1, 90), Q = new Quality(r, cam, 42);
  const flat = m => { m.defines = { ...m.defines, KHONG_CONG: 1 }; return m; }, basic = o => flat(new THREE.MeshBasicMaterial(o));
  scene.background = new THREE.Color('#0a0f45'); scene.add(new THREE.HemisphereLight(0xffffff, 0x6a5ae0, 1.9)); const sun = new THREE.DirectionalLight(0xfff4e0, 2); sun.position.set(-3, 10, 5); scene.add(sun);
  const phong = o => flat(new THREE.MeshPhongMaterial({ shininess: 55, specular: 0x444444, ...o })), shiny = phong({ vertexColors: true }), lam = flat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));

  // ---- sân khấu và khán giả ----
  const G = sanKhau(); scene.add(new THREE.Mesh(G.san, lam));
  const cho = MAU.map(c => { const m = new THREE.Mesh(G.cho(c), lam); m.position.z = Z; scene.add(m); return m; }), buc = MAU.map(c => { const m = new THREE.Mesh(G.buc(c), shiny); m.visible = false; scene.add(m); return m; });
  const cup = new THREE.Mesh(G.cup, phong({ vertexColors: true, emissive: 0x4a3200, specular: 0x888888 })); cup.visible = false; scene.add(cup);
  const bd = boards(['XUYÊN TƯỜNG', 'CỐ LÊN!', 'VUI KHỎE', 'GIỎI QUÁ!']), bang = new THREE.Mesh(bd.geo, basic({ map: bd.tex, side: THREE.BackSide })); bang.position.y = .6; scene.add(bang);
  const fanU = { uT: { value: 0 }, uH: { value: 0 } }, fanM = flat(new THREE.MeshLambertMaterial({ vertexColors: true })), st = seats(), fans = new THREE.InstancedMesh(G.nguoiXem, fanM, st.length);
  fanM.onBeforeCompile = s => { Object.assign(s.uniforms, fanU); s.vertexShader = 'uniform float uT,uH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*3.1+instanceMatrix[3].z*1.7;transformed.y+=abs(sin(uT*(3.+sin(ph)*.6)+ph))*(.05+uH*.55);'); };
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), c = new THREE.Color(), dim = new THREE.Color('#2440c8'), cs = ['#ffd84d', '#ff9ecb', '#8fe0ff', '#b9f29a', '#d3b8ff', '#ffb27a', '#ffffff'];
    st.forEach((s, i) => { const k = rnd(.95, 1.15); fans.setMatrixAt(i, m.compose(V(s[0], s[1], s[2]), q.setFromAxisAngle(up, s[3]), V(k, k, k))); fans.setColorAt(i, c.set(cs[Math.random() * 7 | 0]).lerp(dim, clamp((s[1] - 1.5) / 4.2) * .5 + .12)); }); fans.frustumCulled = false; scene.add(fans); }
  const beamM = basic({ color: 0x9fc4ff, transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beams = [-8, -3.6, 3.6, 8].map(x => { const b = new THREE.Mesh(G.beam, beamM); b.position.set(x, 8, -9); b.rotation.z = x * .05; b.renderOrder = 2; scene.add(b); return b; });
  const sc = document.createElement('canvas'); sc.width = sc.height = 64; { const g = sc.getContext('2d'), q = g.createRadialGradient(32, 32, 3, 32, 32, 32); q.addColorStop(0, '#12062aff'); q.addColorStop(.45, '#12062aaa'); q.addColorStop(1, '#12062a00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const shTex = new THREE.CanvasTexture(sc);

  // ---- vẽ theo lô ----
  const B = {
    ...loChi(scene, phong({}), basic({ side: THREE.BackSide })),
    shadow: new Batch(scene, new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), basic({ map: shTex, transparent: true, depthWrite: false, opacity: .55 }), 4),
    giay: new Batch(scene, new THREE.BoxGeometry(.14, .08, .015), basic({}), 180),
    khoi: new Batch(scene, new THREE.BoxGeometry(.5, .5, .36), flat(new THREE.MeshLambertMaterial()), 44),
    sao: new Batch(scene, new THREE.OctahedronGeometry(.11), basic({}), 12)
  };
  const ng = [0, 1].map(i => new Nguoi(scene, i, shiny)), gold = new THREE.Color('#ffe14d');

  // ---- bức tường: khung chung + mỗi bạn một nửa có lỗ, đổi hình lỗ theo dáng ----
  const wallM = basic({ vertexColors: true }), vienM = basic({ vertexColors: true, side: THREE.DoubleSide }), trongM = basic({ vertexColors: true, side: THREE.DoubleSide }), wall = new THREE.Group(), kho = new Map(), vo = tuongVo(); scene.add(wall);
  const khungT = [1, 2].map(k => { const K = tuongKhung(k), g = new THREE.Group(), gi = new THREE.Mesh(K.gian, lam); gi.position.z = -.28; g.add(new THREE.Mesh(K.mat, trongM), gi); wall.add(g); return g; });
  const nua = [0, 1].map(() => { const g = new THREE.Group(), N = { g, mat: new THREE.Mesh(vo.mat, wallM), vien: new THREE.Mesh(vo.trong, vienM), voM: new THREE.Mesh(vo.mat, wallM), trong: new THREE.Mesh(vo.trong, trongM) }; g.add(N.mat, N.vien, N.voM, N.trong); wall.add(g); return N; });
  const lo = (b, i) => { const k = b.t + (b.p === DANG[b.t] ? '' : '~') + i; if (!kho.has(k)) kho.set(k, tuongLo(b.p, MAU[i])); return kho.get(k); };
  const mauT = new THREE.Color(), viTri = i => n === 1 ? 0 : (i ? 1 : -1) * TW / 4;
  function datTuong(j) { // chuẩn bị tường thứ j
    mauT.set(vang(j) ? VANG : MAU_TUONG[chang(j)]); wallM.color.copy(mauT); trongM.color.copy(mauT); khungT.forEach((g, i) => { g.visible = i === n - 1; });
    nua.forEach((N, i) => { N.g.visible = i < n; if (i >= n) return; const h = lo(bai[i][j], i); N.g.position.x = viTri(i); N.mat.geometry = h.mat; N.vien.geometry = h.vien; N.mat.visible = N.vien.visible = true; N.voM.visible = N.trong.visible = false; });
  }

  const parts = [], khoi = [];
  function burst(x, y, z, m, pow, cols = RB) { if (Q.low) m >>= 1; for (let i = 0; i < m && parts.length < 178; i++) parts.push({ x: x + rnd(-.4, .4), y: y + rnd(-.3, .3), z, vx: rnd(-pow, pow), vy: rnd(0, pow * 1.5), vz: rnd(-pow, pow) * .5, l: rnd(.8, 1.5), a: rnd(0, 6), c: cols[Math.random() * cols.length | 0] }); }
  function voTuong(i) {
    const N = nua[i], x = viTri(i), m = Q.low ? 10 : 18; N.mat.visible = N.vien.visible = false; N.voM.visible = N.trong.visible = true;
    for (let k = 0; k < m && khoi.length < 44; k++) { const a = -.6 + k / m * 4.4, q = rnd(.9, 1.7); khoi.push({ x: x + Math.cos(a) * q, y: 1.5 + Math.sin(a) * q * .85, z: Z + .25, vx: Math.cos(a) * rnd(1.5, 4), vy: Math.sin(a) * 2.5 + rnd(1, 3.5), vz: rnd(-1, 2.6), a: rnd(0, 6), w: rnd(-7, 7), s: rnd(.45, 1), l: 1.9, c: mauT.clone().multiplyScalar(rnd(.75, 1.15)) }); }
  }

  // ---- trạng thái ----
  let state = 'choose', n = store.get('06-nguoi', 2), P = null, runs = [], doD = [], bai = [], t = 0, T = 0, last = performance.now(), raf, alive = true, timers = [], lostAt = 0, paused = false, pausedBy = '', sampleAt = 0, rest = 0;
  let pha = { k: '' }, w = 0, so = [6, 6, 6], tong = 18, hype = 0, shake = 0, chungM = MUC.de, choChan = 0, nhacChan = 0, thang = -1;
  const ages = store.get('06-muc', ['de', 'tb']).map(k => MUC[k] ? k : 'tb'), later = (f, ms) => { const id = setTimeout(() => alive && f(), ms); timers.push(id); return id; };
  const live = () => state === 'play' && !paused, $ = s => view.querySelector(s), muc = i => MUC[ages[i]], vang = j => j === tong - 1, phaT = () => T - pha.t0;
  const chang = j => { let a = 0, c = 0; while (c < 2 && j >= a + so[c]) a += so[c++]; return c; };
  app.colorOf = p => { const k = P?.list.findIndex(q => q.pose === p); return k >= 0 ? COLORS[k] : '#ffffff'; };
  const offPose = pose.on((list, now) => {
    if (!P) return; P.update(list, pose.aspect, now);
    P.list.forEach((p, i) => { if (p.lastSeen !== now) return; doD[i].feed(p.pose, pose.aspect, now); if (live() && runs[i] && (pha.k === 'toi' || (pha.k === 'dem' && muc(i).mau))) { const o = doD[i].cham(bai[i][w].p, muc(i)); runs[i].cham.push({ T, o }); toMau(runs[i], o); } });
  });
  function newRuns() { runs = Array.from({ length: n }, (_, i) => ({ i, pts: 0, qua: 0, tot: 0, chuoi: 0, dai: 0, cham: [], dung: [0, 0, 0, 0], kq: '', nhay: -9, nga: -9, ds: [] })); }
  newRuns();

  // ---- các màn hình ----
  const kid = c => `<g fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"><circle cx="0" cy="-34" r="10" fill="${c}"/><path d="M0-18V14M0-10l-20-16M0-10l20-16M0 14l-13 28M0 14l13 28"/></g>`;
  function choose() {
    state = 'choose'; P = null; app.cam('hide'); hand.enabled = true; audio.music(true, 0, 'menu'); over.innerHTML = ''; newRuns(); pose.setPlayers(2); wall.visible = false; thang = -1;
    view.innerHTML = `<div class="xt scr col"><button class="btn alt back" id="bk" data-hand>← Menu</button><h1 class="title">Mấy bạn chơi?</h1><div class="two">
      <button class="pick" data-n="1" data-hand><svg viewBox="-40 -50 80 100">${kid(COLORS[0])}</svg>1 bạn</button>
      <button class="pick" data-n="2" data-hand><svg viewBox="-75 -50 150 100"><g transform="translate(-35)">${kid(COLORS[0])}</g><g transform="translate(35)">${kid(COLORS[1])}</g></svg>2 bạn</button></div></div>`;
    $('#bk').onclick = app.menu; view.querySelectorAll('.pick').forEach(b => b.onclick = () => { n = +b.dataset.n; store.set('06-nguoi', n); ready(); });
  }
  function ready() {
    state = 'ready'; over.innerHTML = ''; hand.enabled = false; pose.setPlayers(n); P = new Players(n); doD = P.list.map(() => new DoDang()); newRuns(); t = 0; thang = -1; wall.visible = false; choChan = nhacChan = 0; app.cam(pose.cameraOn ? 'big' : 'hide'); audio.music(true, 0, 'tuong');
    const dr = () => {
      view.innerHTML = `<div class="xt scr col ready"><button class="btn alt back" id="bk">← Menu</button><h1 class="title">${n === 2 ? 'Mỗi bạn đứng một bên nhé' : 'Đứng vào giữa nhé'}</h1>
        <div class="slots">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b class="f" id="s${i}">Đang chờ…</b></div>`).join('')}</div>
        <div class="ages">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b>${TEN[i]}</b>${Object.keys(MUC).map(k => `<button class="${k === ages[i] ? 'on' : ''}" data-i="${i}" data-k="${k}">${MUC[k].ten}</button>`).join('')}</div>`).join('')}</div></div>`;
      $('#bk').onclick = app.menu; view.querySelectorAll('.ages button').forEach(b => b.onclick = () => { const i = +b.dataset.i; ages[i] = b.dataset.k; store.set('06-muc', ages); audio.sfx('chon'); dr(); });
    };
    dr(); audio.say(n === 2 ? 'Mỗi bạn đứng một bên, đứng xa nhau nhé' : 'Con đứng vào giữa nhé');
  }
  function tickReady(now) {
    const [a, b] = P.list, xaNhau = choChan && now - choChan > 12000 ? 1.8 : 2.5, near2 = n === 2 && a.seen(now) && b.seen(now) && (b.m.cx - a.m.cx) * pose.aspect / Math.max(a.m.torso, b.m.torso) < xaNhau; let all = true, thieu = false;
    P.list.forEach((p, i) => {
      const s = $('#s' + i), chan = doD[i].cur?.thayChan; let m = 'Sẵn sàng ✓', ok = false;
      if (!p.seen(now)) m = n === 2 ? (i ? 'Bạn bên phải đâu?' : 'Bạn bên trái đâu?') : 'Con đứng đâu rồi?';
      else if (p.tooClose) m = 'Lùi lại một chút'; else if (p.tooFar) m = 'Lại gần hơn chút'; else if (near2) m = 'Đứng xa nhau ra';
      else if (!chan && (!choChan || now - choChan < 14000)) { m = 'Lùi lại cho thấy chân'; thieu = true; } // phòng hẹp quá thì thôi, chỉ chấm nửa trên
      else if (!p.still()) m = 'Đứng yên nào…'; else ok = true;
      if (s && s.textContent !== m) s.textContent = m; all &&= ok;
    });
    if (P.list.every(p => p.seen(now))) choChan ||= now; else choChan = 0;
    if (!thieu) nhacChan = 0; else if (!nhacChan) nhacChan = now; else if (now - nhacChan > 3000) { audio.say('Lùi lại để thấy cả chân nhé'); nhacChan = now + 6000; }
    if (all) batDau();
  }
  function batDau() {
    state = 'play'; t = 0; T = 0; w = 0; lostAt = 0; paused = false; newRuns(); P.list.forEach((p, i) => { p.calibrate(performance.now()); doD[i].layMoc(); }); app.cam(pose.cameraOn ? 'small' : 'hide');
    const cs = ages.slice(0, n); chungM = MUC[[...cs].sort((a, b) => MUC[b].toi - MUC[a].toi)[0]]; so = chungM.so; tong = so.reduce((a, b) => a + b, 0); bai = xepBai(cs, tong, doD.map(d => !d.cur?.thayChan)); // khác mức: theo nhịp bạn mức thấp hơn
    for (let i = 0; i < n; i++) for (const b of bai[i]) lo(b, i); // dựng sẵn mọi lỗ tường trước khi chơi
    perf.startLog(() => live() ? t : null);
    let tt = ''; for (let j = 0; j < tong; j++) tt += `<i class="${vang(j) ? 'v' : ''}${j && chang(j) !== chang(j - 1) ? ' m' : ''}"></i>`;
    view.innerHTML = `<div class="xt hud f"><div class="keo ${n === 1 ? 'mot' : ''}">${n === 2 ? `<div class="b">${COLORS.map((c, i) => `<i id="k${i}" style="background:${c}"></i>`).join('')}</div>` : ''}<div class="tt">${tt}</div></div>
      ${runs.map((_, i) => `<div class="pl ${i ? 'r' : 'l'}" id="pl${i}" style="--c:${COLORS[i]}">${VM}<small>${TEN[i]}</small>${XU} <span id="c${i}">0</span></div><div class="mau ${i ? 'r' : 'l'}" id="m${i}" style="--c:${COLORS[i]}" hidden></div><div class="loi" id="l${i}" style="left:${n === 1 ? 50 : i ? 66 : 34}cqw"></div>`).join('')}
      <div class="so" id="so"></div><div class="nghi" id="ng" hidden></div><div class="streak" id="sk" hidden></div><div class="miss" id="miss" hidden></div><button class="pause" id="ps" aria-label="Tạm dừng">⏸</button></div>`;
    $('#ps').onclick = () => pause('tay'); audio.say('Tạo dáng giống bức tường nhé'); vao('cho', 2.2);
  }
  const hien = (e, txt, html) => { if (!e) return; e.classList.remove('show'); if (html) e.innerHTML = txt; else e.textContent = txt; void e.offsetWidth; e.classList.add('show'); };
  // Thẻ dáng mẫu: chi chưa đúng màu đỏ, đúng màu xanh lá
  function theMau(i) {
    const e = $('#m' + i); if (!e) return; const J = fk(bai[i][w].p), D = k => `${J[k][0].toFixed(3)},${(2.85 - J[k][1]).toFixed(3)}`; runs[i].dung = [0, 0, 0, 0];
    e.innerHTML = `<svg viewBox="-1.3 -.05 2.6 3">${CHI.map((c, j) => `<polyline class="c sai" points="${c.map(D).join(' ')}" stroke-width="${j < 2 ? .19 : .25}"/>`).join('')}<g class="t"><polygon points="${['v0', 'v1', 'h1', 'h0'].map(D).join(' ')}"/><circle cx="${J.dau[0]}" cy="${(2.85 - J.dau[1]).toFixed(3)}" r=".15"/></g></svg>`;
    e.classList.remove('du', 'hien'); e.hidden = false; void e.offsetWidth; e.classList.add('hien'); runs[i].chiE = [...e.querySelectorAll('.c')];
  }
  function toMau(R, o) { // có khoảng trễ để không nhấp nháy
    if (!R.chiE) return; let doi = false; o.forEach((v, j) => { const d = v > (R.dung[j] ? .42 : .55) ? 1 : 0; if (d !== R.dung[j]) { R.dung[j] = d; doi = true; } }); if (!doi) return;
    R.chiE.forEach((e, j) => { e.classList.toggle('dung', !!R.dung[j]); e.classList.toggle('sai', !R.dung[j]); }); const du = R.dung.every(Boolean), m = $('#m' + R.i); if (du && !m.classList.contains('du')) audio.sfx('qua'); m.classList.toggle('du', du);
  }
  function diemSo() { // điểm, vương miện, thanh kéo
    runs.forEach(R => { const e = $('#c' + R.i); if (e.textContent !== '' + R.pts) { e.textContent = R.pts; e.parentNode.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], 250); } });
    if (n === 2) { const [a, b] = runs.map(R => R.pts); runs.forEach((R, i) => { $('#pl' + i).classList.toggle('dan', i ? b > a : a > b); $('#k' + i).style.flex = R.pts + 120; }); }
  }

  // ---- diễn biến: cho (chờ vào) → dem (3-2-1) → toi (tường chạy) → qua (kết quả) → [nghi] → dem … ----
  function vao(k, TT) { pha = { k, t0: T, T: TT, so: -1 }; }
  function vaoDem() {
    datTuong(w); wall.visible = false; runs.forEach(R => { R.cham = []; R.kq = ''; R.dung = [0, 0, 0, 0]; R.chiE = null; $('#m' + R.i).hidden = true; if (muc(R.i).mau) theMau(R.i); });
    view.querySelectorAll('.tt i')[w].classList.add('n'); vao('dem', audio.toiPhach(NHIP) + BUOC * DEM); if (vang(w)) audio.say('Tường vàng, nhân đôi điểm');
  }
  function luat() {
    const e = phaT(), k = pha.k;
    if (k === 'cho') { if (e >= pha.T) vaoDem(); return; }
    if (k === 'dem') {
      const con = Math.ceil((pha.T - e) / BUOC); if (con !== pha.so && con <= DEM && con > 0) { pha.so = con; hien($('#so'), con); audio.sfx('dem'); if (!vang(w)) audio.say(['', 'Một', 'Hai', 'Ba'][con]); if (con === 1) doD.forEach(d => d.layMoc(true)); }
      if (e < pha.T) return;
      hien($('#so'), 'GO!'); audio.sfx('di'); wall.visible = true; vao('toi', chungM.toi); runs.forEach(R => { if (!R.chiE) theMau(R.i); }); const c = bai[0][w].p.cau; if (bai.every(b => b[w].p.cau === c)) later(() => live() && audio.say(c), 350); return;
    }
    if (k === 'toi') { if (e >= pha.T + TRE) xet(); return; }
    if (k === 'qua') {
      if (e < pha.T) return; wall.visible = false; view.querySelectorAll('.tt i')[w].classList.replace('n', 'x'); runs.forEach(R => { $('#m' + R.i).hidden = true; R.dung = [0, 0, 0, 0]; R.chiE = null; });
      if (++w >= tong) return finish(); if (chang(w) !== chang(w - 1)) { vao('nghi', NGHI); audio.say('Nghỉ một chút, lắc tay nào'); $('#sk').hidden = true; } else vaoDem(); return;
    }
    if (k === 'nghi') { const con = Math.ceil(pha.T - e), b = $('#ng'); if (con !== pha.so) { pha.so = con; b.hidden = con <= 0; b.innerHTML = `Nghỉ một chút, lắc tay nào!<b>${con}</b>`; } if (e >= pha.T) { b.hidden = true; vaoDem(); } }
  }
  function xet() { // tường vừa chạm người: lấy lúc khớp nhất
    const H = pha.t0 + pha.T, nhan = vang(w) ? 2 : 1; let coQua = false, coVo = false;
    runs.forEach(R => {
      const M = muc(R.i), b = bai[R.i][w]; let best = null; for (const c of R.cham) if (c.T >= H - M.som) { const q = ketQua(c.o, M); if (!best || q.tb + (q.kq !== 'vo') > best.tb + (best.kq !== 'vo')) best = { ...q, o: c.o }; }
      const thay = !!best; best ||= { kq: 'vo', tb: 0, o: [0, 0, 0, 0] }; R.kq = best.kq; let v = thay ? DIEM[best.kq] : 0;
      if (best.kq === 'vo') { R.chuoi = 0; R.nga = T; coVo = true; voTuong(R.i); } else { R.qua++; R.tot += best.kq === 'tot'; R.dai = Math.max(R.dai, ++R.chuoi); if (R.chuoi >= 3) v += DIEM.chuoi; R.nhay = T + .55; coQua = true; burst(viTri(R.i), 2.5, Z + .6, best.kq === 'tot' ? 50 : 24, 3.2); }
      v *= nhan; R.pts += v; R.ds.push({ t: b.t, w, kq: best.kq, tb: best.tb, o: best.o, thay });
      hien($('#l' + R.i), `${best.kq === 'tot' ? 'Giỏi quá!' : best.kq === 'dat' ? 'Qua rồi!' : thay ? 'Ối! Vỡ rồi!' : 'Con đâu rồi?'}${v ? `<small>+${v}</small>` : ''}`, true);
    });
    if (coVo) { shake = 1; audio.sfx('vo'); } if (coQua) { hype = 1; audio.sfx(vang(w) ? 'cong' : 'tim'); if (w % 3 === 2) audio.sfx('votay'); }
    if (runs.every(R => R.kq === 'tot')) audio.say('Giỏi quá'); else if (!coQua && runs.every(R => R.ds.at(-1).tb > .4)) audio.say('Gần đúng rồi');
    if (n === 1) { const e = $('#sk'), c = runs[0].chuoi; e.hidden = c < 2; e.textContent = `Liên tiếp ${c}`; }
    diemSo(); vao('qua', QUA);
  }
  function pause(by) {
    if (!live()) return; paused = true; pausedBy = by; $('#miss').hidden = true; audio.music(false); hand.enabled = by === 'tay';
    over.innerHTML = `<div class="xt scr col shade" style="z-index:20"><h1 class="title">${by === 'tay' ? 'Tạm dừng' : 'Các con đâu rồi?'}</h1>${by === 'tay' ? '' : '<div class="rest f">Đứng lại trước iPad để chơi tiếp</div>'}<div class="two"><button class="btn" id="go" ${by === 'tay' ? 'data-hand' : ''}>▶ Chơi tiếp</button><button class="btn alt" id="mn2">Về menu</button></div></div>`;
    over.querySelector('#go').onclick = resume; over.querySelector('#mn2').onclick = app.menu;
  }
  function resume() { // tường đang chạy dở thì đếm lại từ đầu cho công bằng
    paused = false; over.innerHTML = ''; hand.enabled = false; lostAt = 0; audio.music(true, 0, 'tuong'); if (pha.k === 'dem' || pha.k === 'toi') vaoDem();
  }
  function finish() {
    state = 'result'; audio.music(false); audio.sfx('het'); audio.sfx('votay'); later(() => audio.sfx('votay'), 2000); for (let i = 0; i < 5; i++) { later(() => audio.sfx('rit'), i * 700); later(() => { audio.sfx('phao'); burst(rnd(-4, 4), rnd(3.2, 4.4), -1, 34, 5); }, i * 700 + 420); }
    hand.enabled = true; app.cam('hide'); wall.visible = false; khoi.length = 0; rest = 15; const a = runs[0].pts, b = runs[1]?.pts ?? -1; thang = a > b ? 0 : b > a ? 1 : 2;
    const key = `06-diem-${n === 1 ? ages[0] : 'dau'}`, best = store.get(key, 0), cao = Math.max(a, b), rec = cao > best; if (rec) store.set(key, cao);
    const CN = ['tay trái', 'tay phải', 'chân trái', 'chân phải'], pt = v => (v * 100).toFixed(0) + '%';
    app.lastResult = `Game 06 Xuyên tường, ${n} người, ${tong} tường, ${t.toFixed(0)} giây` + runs.map(R => {
      const g = {}; R.ds.forEach(d => { const q = g[d.t] ||= [0, 0, 0]; q[0]++; q[1] += d.kq !== 'vo'; q[2] += d.tb; });
      const loi = R.ds.filter(d => d.kq === 'vo').map(d => `tường ${d.w + 1} ${DANG[d.t].ten}: ${d.thay ? d.o.map((v, j) => v < .5 ? `${CN[j]} ${pt(v)}` : '').filter(Boolean).join(', ') : 'không thấy bé'}`).join('; ');
      return `\nP${R.i + 1} (mức ${muc(R.i).ten}): ${R.pts} điểm, qua ${R.qua}/${tong}, rất khớp ${R.tot}, liên tiếp ${R.dai}, thấy chân: ${doD[R.i].cur?.thayChan ? 'có' : 'không'}\n  Từng dáng: ${Object.entries(g).map(([k, q]) => `${DANG[k].ten} ${q[1]}/${q[0]} (khớp ${pt(q[2] / q[0])})`).join(', ')}\n  Vỡ: ${loi || 'không'}`;
    }).join('');
    const ti = runs[0].qua / tong, sao = ti >= .7 ? 3 : ti >= .4 ? 2 : 1;
    view.innerHTML = `<div class="xt scr col end"><div><h1 class="title">${n === 1 ? 'Con giỏi quá!' : thang === 2 ? 'Hòa rồi!' : `${TEN[thang]} thắng rồi!`}</h1></div>
      <div><div class="foot" style="margin-bottom:2cqh">${n === 1 ? `<div class="st">${[1, 2, 3].map(i => i <= sao ? SAO : SAO.replace('<svg', '<svg class="off"')).join('')}</div>` : ''}<div class="rest f" id="rs"></div></div><div class="foot f">${runs.map(R => `<div class="rc" style="--c:${COLORS[R.i]};order:${R.i * 2}"><strong>${XU} ${R.pts}</strong>${TEN[R.i]}: qua ${R.qua}/${tong}</div>`).join('')}
      <button class="btn" id="ag" data-hand style="order:1" disabled>Chơi lại</button><button class="btn alt" id="mn3" data-hand style="order:3">Menu</button></div></div></div>`;
    $('#ag').onclick = ready; $('#mn3').onclick = app.menu; audio.say(n === 1 ? 'Con giỏi quá' : thang === 2 ? 'Hòa rồi, hai bạn giỏi quá' : thang ? 'Bạn Cam thắng rồi' : 'Bạn Xanh thắng rồi'); later(() => state === 'result' && audio.say('Giỏi quá. Nghỉ uống nước một chút nhé'), 3500);
    const go = () => { const e = $('#rs'); if (state !== 'result' || !e) return; if (rest <= 0) { e.textContent = rec ? 'Kỷ lục mới!' : `Kỷ lục: ${best}`; $('#ag').disabled = false; return; } e.textContent = `Nghỉ uống nước nhé: ${rest}`; rest--; later(go, 1000); }; go();
  }
  function tickLive(dt, now) {
    if (now - sampleAt > 1000) { sampleAt = now; perf.sample(); }
    const gone = P.list.filter(p => !p.seen(now, 1500)), miss = $('#miss');
    if (paused) { if (pausedBy === 'mat' && !gone.length) resume(); return; }
    const near = P.list.find(p => p.seen(now) && p.tooClose), goi = p => n === 1 ? 'Con' : 'Bạn ' + TEN[p.i], txt = gone.length ? `${goi(gone[0])} ơi, đứng vào khung hình nhé` : near ? `${goi(near)} ơi, lùi lại một chút` : '';
    if (miss.textContent !== txt) miss.textContent = txt; miss.hidden = !txt;
    if (gone.length === n) { lostAt ||= now; if (now - lostAt > 1500) return pause('mat'); } else lostAt = 0;
    t += dt; T += dt; luat();
  }

  // ---- vẽ ----
  const look = V(0, 1, 0), camP = V(0, 4, 13), KHONG = [0, 0, 0, 0];
  const CAM = { hai: [V(0, 5.1, 9.6), V(0, 1.35, -1.5)], mot: [V(0, 5.5, 9.1), V(0, 1.2, -1.2)], gan: [V(0, 4.3, 9.2), V(0, 1.5, 0)], show: [V(0, 2.9, 8.8), V(0, 1.75, 0)] };
  function veNguoi(i, dt, now) {
    const N = ng[i], R = runs[i]; cho[i].visible = buc[i].visible = false; if (i >= n && state !== 'choose') return N.an();
    const s = now / 1000, kq = state === 'result', q = 1 - Math.exp(-(state === 'play' ? 20 : 9) * dt); let x = viTri(i), y = .12, z = Z, ry = 0, rx = 0, rz = 0;
    if (state === 'choose') { x = (i ? 1 : -1) * 5.5; z = -1; y = .1 + Math.abs(Math.sin(s * 4 + i)) * .12; ry = Math.PI - x * .08; N.theoMau(DANG.y, q); }
    else if (kq) {
      const vui = thang === i || thang === 2, cao = vui ? 1.09 : .6; x = n === 1 ? 0 : i ? 1.5 : -1.5; z = .1; buc[i].visible = true; buc[i].position.set(x, cao, 0); y = cao + Math.abs(Math.sin(s * (vui ? 6 : 3.5) + i)) * (vui ? .22 : .06); ry = Math.PI + (n === 1 ? 0 : i ? .12 : -.12); N.theoMau(vui ? DANG.y : DANG.mot, q);
    } else {
      const e = T - R.nhay, f = T - R.nga; cho[i].visible = true; cho[i].position.x = x; if (state === 'play' && pha.k === 'qua' && phaT() < .5 && R.kq !== 'vo') N.theoMau(bai[i][w].p, q); // giữ dáng lúc chui qua, dù bé đã thả tay
      else if (doD[i]?.cur && P.list[i].seen(now, 1500)) N.theoBe(doD[i].cur, q); else N.theoMau(DANG.thang, q);
      if (e > 0 && e < .5) y += Math.sin(e / .5 * Math.PI) * .22;
      if (f < 1) { const g = Math.sin(f * Math.PI); rx = g * .3; z += g * .5; rz = Math.sin(f * 14) * .12 * (1 - f); for (let k = 0; k < 5; k++) { const a = s * 5 + k * 1.257; B.sao.put(x + Math.cos(a) * .62, y + 2.75, z + .25 + Math.sin(a) * .45, a, 1, undefined, undefined, gold); } }
    }
    N.ve(B, { x, y, z, rx, ry, rz }, state === 'play' ? R.dung : KHONG); if (!kq) B.shadow.put(x, .145, z, 0, 2, 1, 1.5);
  }
  function draw(dt, now) {
    for (const k in B) B[k].begin();
    fanU.uT.value = now / 1000 % 1000; hype = Math.max(state === 'result' ? 1 : 0, hype - dt * .55); fanU.uH.value = lerp(fanU.uH.value, Math.min(1, hype), .1); beams.forEach((b, i) => { b.rotation.x = Math.sin(now / 1600 + i * 1.7) * .16; }); beamM.opacity = .07 + hype * .06;
    let gan = 0;
    if (wall.visible) { // chạm người đúng lúc hết giờ, dừng một nhịp rồi bay lên cho thấy bé
      let z, y = .07; if (pha.k === 'toi') { const k = phaT() / pha.T; z = lerp(ZXA, Z + .1, Math.min(1, k)); gan = clamp((k - .62) / .38); } else { z = Z + .1; const k = clamp((phaT() - .42) / .5); y += k * k * 9; gan = 1 - clamp((phaT() - .6) / .5); }
      wall.position.set(0, y, z); B.shadow.put(0, .14, z - .2, 0, TW * 1.15, 1, 1.3);
    }
    for (const i of [0, 1]) veNguoi(i, dt, now);
    cup.visible = state === 'result'; if (cup.visible) cup.position.set(n === 1 ? -.8 : thang === 2 ? 0 : thang ? 2.2 : -2.2, thang === 2 ? .12 : 1.09, thang === 2 ? 1.2 : .6);
    if (state === 'result' && Math.random() < dt * 5) burst(rnd(-4.5, 4.5), rnd(3.4, 4.6), -1.5, 12, 2.4);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= dt; if (p.l <= 0) { parts[i] = parts.at(-1); parts.pop(); continue; } p.vy -= 6 * dt; p.vx *= 1 - dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += dt * 7; B.giay.put(p.x, p.y, p.z, p.a, Math.min(1, p.l * 2.5), undefined, undefined, p.c, p.a * .7); }
    for (let i = khoi.length - 1; i >= 0; i--) { const p = khoi[i]; p.l -= dt; if (p.l <= 0) { khoi[i] = khoi.at(-1); khoi.pop(); continue; } p.vy -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += p.w * dt; if (p.y < .3 && p.vy < 0) { p.y = .3; p.vy *= -.4; p.vx *= .6; p.vz *= .6; p.w *= .5; } B.khoi.put(p.x, p.y, p.z, p.a, p.s * Math.min(1, p.l * 3), undefined, undefined, p.c, p.a * .8); }
    for (const k in B) B[k].end();
    const [cp, cl] = state === 'play' ? n === 1 ? CAM.mot : CAM.hai : CAM.show, q = 1 - Math.exp(-3.2 * dt), [gp, gl] = CAM.gan; camP.y += (lerp(cp.y, gp.y, gan) - camP.y) * q; camP.z += (lerp(cp.z, gp.z, gan) - camP.z) * q; look.y += (lerp(cl.y, gl.y, gan) - look.y) * q; look.z += (lerp(cl.z, gl.z, gan) - look.z) * q;
    shake *= Math.exp(-7 * dt); cam.position.copy(camP); cam.position.x += Math.sin(now / 18) * shake * .14; cam.position.y += Math.cos(now / 21) * shake * .09; cam.lookAt(look); r.render(scene, cam);
  }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame); if (Q.bo(now, !(state === 'play' && !paused))) return; const raw = (now - last) / 1000, dt = Math.min(.1, Math.max(0, raw)); last = now; Q.frame(raw);
    if (state === 'play') tickLive(dt, now); else if (state === 'ready') tickReady(now); else T += dt;
    draw(paused ? 0 : dt, now);
  }
  choose(); wall.visible = true; await r.compileAsync?.(scene, cam).catch(() => {}); wall.visible = false; if (alive) raf = requestAnimationFrame(frame);
  const hide = () => { if (document.hidden) pause('tay'); }; document.addEventListener('visibilitychange', hide);
  return {
    get debug() { return { state, t, T, n, w, pha, bai, runs, doD, ages, calls: r.info.render.calls, tris: r.info.render.triangles, skip() { if (state === 'play') { w = tong - 1; vaoDem(); } } }; },
    destroy() {
      alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); offPose(); Q.dispose(); document.removeEventListener('visibilitychange', hide); audio.music(false); scene.background = null;
      for (const h of kho.values()) { h.mat.dispose(); h.vien.dispose(); } scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); o.isInstancedMesh && o.dispose(); }); bd.tex.dispose(); shTex.dispose(); perf.note = '';
    }
  };
}
