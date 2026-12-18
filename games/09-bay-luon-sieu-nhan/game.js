// Bay lượn siêu nhân: dang tay như cánh, nghiêng người để lượn, giơ/hạ tay để bay cao thấp, bay xuyên vòng vàng. 1 hoặc 2 bạn cùng bay.
import * as THREE from 'three';
import { getRenderer, Batch, Quality } from '../../shared/kit3d.js';
import { Players, COLORS } from '../../shared/players.js';
import { fake } from '../../shared/pose.js';
import { MUC, CHANG_S, NGHI_S, TONG, XA, SO_CHANG, chang, vung, Y, DieuKhien, vongMoi } from './level.js';
import { sieuNhan, tuThe, boHinh, doanCanh, mayDoan, mayGeo, beMay, vongGeo, vienGeo, diaGeo, giongGeo, saoGeo, CHANG } from './models.js';

if (!document.getElementById('css09')) { const l = document.createElement('link'); l.id = 'css09'; l.rel = 'stylesheet'; l.href = new URL('./game.css', import.meta.url); document.head.append(l); }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a);
const TEN = ['Xanh', 'Cam'], LD = 110, CANH_DUNG = 18; // CANH_DUNG: chỗ đặt cảnh ở màn xếp chỗ, kết quả (cầu vồng ở xa, không che) // LD: chiều dài một đoạn cảnh lặp lại
const RB = ['#ff6f9f', '#ffa24d', '#ffd84d', '#5fdc8f', '#4fc0ff', '#a884ff', '#ffffff'].map(c => new THREE.Color(c));
const SAO = '<svg viewBox="-1 -1 2 2"><path d="M0-.95L.27-.33.9-.29.42.12.57.75 0 .41-.57.75-.42.12-.9-.29-.27-.33z" fill="#ffd23f" stroke="#e08a00" stroke-width=".1" stroke-linejoin="round"/></svg>';
const MUI = '<svg viewBox="0 0 10 10"><path d="M2 1l4 4-4 4M5 1l4 4-4 4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const VONG = '<svg viewBox="-1 -1 2 2"><circle r=".72" fill="none" stroke="#ffc21f" stroke-width=".26"/></svg>';
const SET = '<svg viewBox="-1 -1 2 2"><circle r=".9" fill="#7f84a6"/><path d="M-.1-.6L-.35.05h.25L-.25.6.35-.1H.1L.3-.6z" fill="#ffe14d"/></svg>';

export async function mount(app) {
  const { view, over, audio, pose, hand, store, perf } = app, khung = app.gl.parentNode; khung.classList.add('bl09');
  const r = getRenderer(app.gl), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 16 / 9, .1, 140), Q = new Quality(r, cam, 50);
  const flat = m => { m.defines = { ...m.defines, KHONG_CONG: 1 }; return m; }, basic = o => flat(new THREE.MeshBasicMaterial(o));
  const lam = flat(new THREE.MeshLambertMaterial({ vertexColors: true })), lam2 = flat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9a8fd0, 2.1), sun = new THREE.DirectionalLight(0xfff2d8, 1.5); sun.position.set(-3, 8, 5); scene.add(hemi, sun);
  scene.fog = new THREE.Fog(0xcdeeff, 32, 125);

  // ---- trời: ảnh dải màu 2×256 làm nền, đổi dần theo chặng ----
  const bgc = document.createElement('canvas'); bgc.width = 2; bgc.height = 256; const bgT = new THREE.CanvasTexture(bgc); bgT.colorSpace = THREE.SRGBColorSpace; scene.background = bgT;
  const c1 = new THREE.Color(), c2 = new THREE.Color(); let troiDang = '';
  function troi(a, b = a, k = 0) {
    const key = a + '' + b + (k * 20 | 0); if (key === troiDang) return; troiDang = key; // chỉ vẽ lại khi đổi (20 bước mỗi lần chuyển)
    const g = bgc.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256), m = j => c1.set(CHANG[a].troi[j]).lerp(c2.set(CHANG[b].troi[j]), k).getStyle();
    gr.addColorStop(0, m(0)); gr.addColorStop(.55, m(1)); gr.addColorStop(1, m(2)); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); bgT.needsUpdate = true;
    scene.fog.color.set(CHANG[a].fog).lerp(c2.set(CHANG[b].fog), k); hemi.color.set(CHANG[a].den).lerp(c2.set(CHANG[b].den), k);
  }

  // ---- cảnh: 2 đoạn nối nhau, dời theo quãng đã bay ----
  const canhG = doanCanh(LD), mayL = mayDoan(LD), puffG = mayGeo(), puffM = flat(new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a6a80 })), M4 = new THREE.Matrix4(), Qn = new THREE.Quaternion();
  const doan = [0, 1].map(() => {
    const g = new THREE.Group(), im = new THREE.InstancedMesh(puffG, puffM, mayL.length); g.add(new THREE.Mesh(canhG, lam), im);
    mayL.forEach((m, i) => im.setMatrixAt(i, M4.compose(V(m[0], m[1], m[2]), Qn, V(m[3], m[4], m[5])))); im.computeBoundingSphere(); scene.add(g); return g;
  });

  // ---- vẽ theo lô ----
  const ringM = flat(new THREE.MeshPhongMaterial({ color: 0xffc21f, emissive: 0x7a4a00, shininess: 90, specular: 0xffffff })), lineM = basic({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false });
  const B = {
    vong: new Batch(scene, vongGeo(), ringM, 30), vien: new Batch(scene, vienGeo(), basic({}), 30),
    dia: new Batch(scene, diaGeo(), basic({ color: 0xfff3a0, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false }), 30),
    sao: new Batch(scene, saoGeo(.38, .14), flat(new THREE.MeshPhongMaterial({ color: 0xffe14d, emissive: 0x8a5a00, shininess: 80, specular: 0xffffff })), 60),
    giong: new Batch(scene, giongGeo(), lam, 8), be: new Batch(scene, puffG, puffM, 12),
    hat: new Batch(scene, new THREE.OctahedronGeometry(.1), basic({}), 160), gio: new Batch(scene, new THREE.BoxGeometry(.025, .025, 3), lineM, 30)
  };
  B.dia.mesh.renderOrder = B.gio.mesh.renderOrder = 2;

  // ---- nhân vật ----
  const toc = store.get('09-toc', [0, 1]), H = [0, 1].map(i => taoNV(i));
  function taoNV(i) { const h = sieuNhan(i, toc[i], lam, lam2); scene.add(h); return h; }
  function doiToc(i) { toc[i] = 1 - toc[i]; store.set('09-toc', toc); scene.remove(H[i]); boHinh(H[i]); H[i] = taoNV(i); }

  // ---- trạng thái ----
  let state = 'choose', n = store.get('09-nguoi', 1), P = null, dk = [], runs = [], t = 0, T = 0, last = performance.now(), raf, alive = true, timers = [], lostAt = 0, paused = false, pausedBy = '', sampleAt = 0, rest = 0;
  let chDang = -1, nghiDang = false, dist = 0, prog = [0, 0], soDem = -1, noiLuc = -9, daNoi = {}, nhacDen = 0, shake = 0, demRa = 0;
  const ages = store.get('09-muc', ['de', 'tb']).map(k => MUC[k] ? k : 'tb'), later = (f, ms) => { const id = setTimeout(() => alive && f(), ms); timers.push(id); return id; };
  const live = () => state === 'play' && !paused, $ = s => view.querySelector(s), muc = i => MUC[ages[i]];
  const noi = (c, ep) => { if (!ep && T - noiLuc < 2.2) return; noiLuc = T; audio.say(c); }, motLan = (k, c) => { if (daNoi[k]) return; daNoi[k] = 1; noi(c, true); };
  app.colorOf = p => { const k = P?.list.findIndex(q => q.pose === p); return k >= 0 ? COLORS[k] : '#ffffff'; };
  if (app.fake) fake.forEach(f => { f.tay = 0; f.nghieng = 0; }); // người giả dang tay sẵn

  const offPose = pose.on((list, now) => {
    if (!P) return; P.update(list, pose.aspect, now);
    P.list.forEach((p, i) => {
      if (p.lastSeen !== now) return; const D = dk[i];
      if (state === 'ready') D.mau(p.pose, pose.aspect);
      else if (live()) { D.feed(p.pose, p.m, pose.aspect, muc(i)); const R = runs[i]; if (D.thay) R.tay[D.dy > .38 ? 0 : D.dy < -.38 ? 2 : 1]++; R.lMin = Math.min(R.lMin, D.L); R.lMax = Math.max(R.lMax, D.L); }
    });
  });
  function newRuns() {
    runs = Array.from({ length: n }, (_, i) => ({ i, vung: vung(n, i), pts: 0, qua: 0, tong: 0, sao: 0, saoTong: 0, va: 0, tang: 0, tangMax: 0, chuoi: 0, dai: 0, sieuT: 0, x: vung(n, i).cx, y: Y.giua, px: 0, py: Y.giua, tx: 0, ty: 0,
      dist: 0, v: MUC[ages[i]].v[0], ra: 0, vongs: [], saos: [], mays: [], so: 0, rung: 0, tay: [0, 0, 0], lMin: 0, lMax: 0, truotCao: 0, truotNgang: 0, kq: '' }));
  }
  newRuns();

  // ---- các màn hình ----
  const kid = c => `<g fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"><circle cx="0" cy="-34" r="10" fill="${c}"/><path d="M0-18V14M0-10H-28M0-10H28M0 14l-13 28M0 14l13 28"/></g>`;
  function choose() {
    state = 'choose'; P = null; app.cam('hide'); hand.enabled = true; audio.music(true, 0, 'menu'); over.innerHTML = ''; newRuns(); pose.setPlayers(2); troi(0);
    view.innerHTML = `<div class="bl scr col"><button class="btn alt back" id="bk" data-hand>← Menu</button><h1 class="title">Mấy bạn chơi?</h1><div class="two">
      <button class="pick" data-n="1" data-hand><svg viewBox="-40 -50 80 100">${kid(COLORS[0])}</svg>1 bạn</button>
      <button class="pick" data-n="2" data-hand><svg viewBox="-75 -50 150 100"><g transform="translate(-35)">${kid(COLORS[0])}</g><g transform="translate(35)">${kid(COLORS[1])}</g></svg>2 bạn</button></div></div>`;
    $('#bk').onclick = app.menu; view.querySelectorAll('.pick').forEach(b => b.onclick = () => { n = +b.dataset.n; store.set('09-nguoi', n); ready(); });
  }
  function ready() {
    state = 'ready'; over.innerHTML = ''; hand.enabled = false; pose.setPlayers(n); P = new Players(n); dk = P.list.map(() => new DieuKhien()); newRuns(); t = 0; prog = [0, 0]; soDem = -1; nhacDen = T + 3; troi(0); dist = CANH_DUNG;
    app.cam(pose.cameraOn ? 'big' : 'hide'); audio.music(true, 0, 'menu');
    const dr = () => {
      view.innerHTML = `<div class="bl scr ready"><button class="btn alt back" id="bk">← Menu</button><h1 class="title tieu">Dang tay như đôi cánh!</h1>
        <div class="slots ${pose.cameraOn ? '' : 'nocam'}">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b class="f" id="s${i}">Đang chờ…</b></div>`).join('')}</div>
        <div class="vong3" id="vg" style="--k:0%"><b id="vgs">3</b></div>
        ${runs.map((_, i) => `<div class="the ${i ? 'r' : 'l'}" style="--c:${COLORS[i]}"><h3>${n === 1 ? 'Siêu nhân' : 'Bạn ' + TEN[i]}</h3><div class="muc">${Object.keys(MUC).map(k => `<button class="${k === ages[i] ? 'on' : ''}" data-i="${i}" data-k="${k}">${MUC[k].ten}</button>`).join('')}</div><button class="doitoc" data-t="${i}">Đổi kiểu tóc</button></div>`).join('')}</div>`;
      $('#bk').onclick = app.menu;
      view.querySelectorAll('.muc button').forEach(b => b.onclick = () => { const i = +b.dataset.i; ages[i] = b.dataset.k; store.set('09-muc', ages); audio.sfx('chon'); dr(); });
      view.querySelectorAll('.doitoc').forEach(b => b.onclick = () => { doiToc(+b.dataset.t); audio.sfx('chon'); });
    };
    dr(); noi(n === 2 ? 'Mỗi bạn đứng một bên, đứng xa nhau nhé' : 'Con đứng vào giữa nhé', true);
  }
  function tickReady(dt, now) {
    const [a, b] = P.list, near2 = n === 2 && a.seen(now) && b.seen(now) && (b.m.cx - a.m.cx) * pose.aspect / Math.max(a.m.torso, b.m.torso) < 2.6; let thieuTay = false;
    P.list.forEach((p, i) => {
      const s = $('#s' + i); let m = 'Giữ yên nào…', ok = false;
      if (!p.seen(now)) m = n === 2 ? (i ? 'Bạn bên phải đâu?' : 'Bạn bên trái đâu?') : 'Con đứng đâu rồi?';
      else if (p.tooClose) m = 'Lùi lại một chút'; else if (p.tooFar) m = 'Lại gần hơn chút'; else if (near2) m = 'Đứng xa nhau ra';
      else if (!dk[i].dangCanh(p.pose, p.m, pose.aspect)) { m = 'Dang tay ra nào'; thieuTay = true; } else ok = true;
      prog[i] = clamp(prog[i] + (ok ? dt : -dt * 1.5), 0, 3); if (prog[i] >= 3) m = 'Sẵn sàng ✓';
      if (s && s.textContent !== m) s.textContent = m;
    });
    const k = Math.min(...prog.slice(0, n)), so = 3 - Math.floor(k), vg = $('#vg');
    if (vg) { vg.style.setProperty('--k', (k / 3 * 100).toFixed(1) + '%'); vg.classList.toggle('on', k > 0); if (so !== soDem && k > 0) { soDem = so; if (so > 0) { $('#vgs').textContent = so; audio.sfx('dem'); } } if (k === 0) soDem = -1; }
    if (thieuTay && T > nhacDen) { noi('Dang tay ra như đôi cánh nào'); nhacDen = T + 8; }
    if (k >= 3) batDau();
  }
  function batDau() {
    state = 'play'; t = 0; lostAt = 0; paused = false; chDang = 0; nghiDang = false; daNoi = {}; demRa = 0; newRuns(); const now = performance.now();
    P.list.forEach((p, i) => { p.calibrate(now); dk[i].layMoc(p.base); runs[i].spawnAt = 1.6; runs[i].dist = dist; }); app.cam(pose.cameraOn ? 'small' : 'hide'); troi(0);
    perf.startLog(() => live() ? t : null); audio.music(true, 0, 'chay'); audio.sfx('di'); noi('Cất cánh', true); later(() => live() && noi('Nghiêng người để lượn nhé', true), 2000);
    const ben = i => n === 1 ? 'style="left:calc(2cqw + 28cqh)"' : i ? 'style="right:2cqw"' : 'style="left:calc(2cqw + 28cqh)"';
    view.innerHTML = `<div class="bl hud f ${n === 2 ? 'hai' : ''}">${runs.map((_, i) => `<div class="bang" ${ben(i)} style="--c:${COLORS[i]}"><div class="d">${SAO}<span id="d${i}">0</span></div><div class="toc" id="tc${i}"><i>${MUI}</i><i>${MUI}</i><i>${MUI}</i><b>SIÊU TỐC</b></div></div>`).join('')}
      <div class="gio" id="gio"><b id="gs">${TONG}</b></div><div class="chang" id="ch">${'<i></i>'.repeat(SO_CHANG)}</div><div class="banner" id="bn"></div><div class="nhac" id="nh" hidden></div><div class="miss" id="miss" hidden></div><div id="pop"></div><button class="pause" id="ps" aria-label="Tạm dừng">⏸</button></div>`;
    $('#ps').onclick = () => pause('tay'); hud();
  }
  // Sửa chữ trên màn hình chỉ khi giá trị đổi
  const cu = {}; const dat = (id, v, f) => { if (cu[id] === v) return; cu[id] = v; const e = $('#' + id); if (e) f(e, v); };
  function hud() {
    runs.forEach(R => {
      dat('d' + R.i, R.pts, (e, v) => { e.textContent = v.toLocaleString('vi-VN'); e.parentNode.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], 240); });
      dat('tc' + R.i, R.tang, (e, v) => e.querySelectorAll('i').forEach((x, j) => { x.className = j < v ? 'on' : j === v && v === 2 ? 'max' : j === v ? 'on' : ''; e.classList.toggle('max', v === 2); }));
    });
    const con = Math.max(0, Math.ceil(TONG - t)); dat('gs', con, (e, v) => { e.textContent = v; e.parentNode.style.setProperty('--k', (v / TONG * 100).toFixed(1) + '%'); });
    dat('ch', chDang, e => e.querySelectorAll('i').forEach((x, j) => x.classList.toggle('on', j <= chDang)));
  }
  function popup(x, y, z, html, cls = '') {
    const p = V(x, y, z).project(cam), box = $('#pop'); if (!box || p.z > 1 || box.childElementCount > 6) return;
    const d = document.createElement('div'); d.className = 'bay ' + cls; d.style.left = clamp((p.x + 1) * 50, 8, 92) + '%'; d.style.top = clamp((1 - p.y) * 50, 18, 85) + '%'; d.innerHTML = html; box.append(d); later(() => d.remove(), 950);
  }
  function nhac(html, s = 2.5) { const e = $('#nh'); if (!e) return; e.innerHTML = html; e.hidden = false; later(() => { if (e.innerHTML === html) e.hidden = true; }, s * 1000); }

  // ---- luật bay ----
  const hat = [];
  function burst(x, y, z, m, pow, cols = RB) { if (Q.low) m >>= 1; for (let i = 0; i < m && hat.length < 160; i++) hat.push({ x, y, z, vx: rnd(-pow, pow), vy: rnd(-pow * .6, pow), vz: rnd(-pow, pow) * .6, l: rnd(.5, 1), c: cols[Math.random() * cols.length | 0] }); }
  function sinh(R, M, k) { // thêm một vòng (và sao, có thể mây giông) phía trước
    const o = vongMoi(R, M, k, R.so), d = R.dist + XA, rr = M.R; R.so++;
    R.vongs.push({ d, x: o.x, y: o.y, r: rr, lac: o.lac, ph: rnd(0, 6), xet: 0, ok: 0 }); R.tong++;
    if (R.so > 1) { const pd = R.pd; for (const f of [.3, .5, .7]) R.saos.push({ d: lerp(pd, d, f), x: lerp(R.px, o.x, f), y: lerp(R.py, o.y, f) + Math.sin(f * Math.PI) * .35, an: 0 }); R.saoTong += 3;
      if (R.so > 2 && !R.mayVua && Math.random() < M.giong[k]) { const s = Math.random() < .5 ? -1 : 1, mx = lerp(R.px, o.x, .5) + s * .5; R.mays.push({ d: lerp(pd, d, .5), x: clamp(mx, -R.vung.xm, R.vung.xm), y: lerp(R.py, o.y, .5) + .2, xet: 0 }); R.mayVua = 1; motLan('giong', 'Tránh mây giông nhé'); if (!daNoi.giongNhac) { daNoi.giongNhac = 1; nhac(SET + 'Tránh mây giông!'); } } else R.mayVua = 0;
    }
    if (o.y > Y.giua + .6) motLan('cao', 'Giơ tay lên để bay cao'); else if (o.y < Y.giua - .45) motLan('thap', 'Hạ tay xuống để bay thấp');
    R.px = o.x; R.py = o.y; R.pd = d;
  }
  function luat(dt) {
    const c = chang(t);
    if (c.k !== chDang) { chDang = c.k; runs.forEach(R => { R.spawnAt = t + .4; }); }
    if (c.nghi !== nghiDang) { nghiDang = c.nghi; if (c.nghi) { const k = c.k + 1, b = $('#bn'); if (b) { b.innerHTML = `Chặng ${k + 1}<small>${CHANG[k].ten}</small>`; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); } noi(k === 1 ? 'Bay qua cầu vồng nào' : 'Bay về phía hoàng hôn nào', true); audio.sfx('cong'); } }
    if (c.nghi) { troi(c.k, c.k + 1, clamp((c.e - CHANG_S) / NGHI_S)); if (Math.random() < dt * 6) runs.forEach(R => burst(R.x + rnd(-2, 2), R.y + rnd(.5, 2.5), rnd(-14, -6), 14, 2.2)); }
    for (const R of runs) {
      const M = muc(R.i), D = dk[R.i], k = c.k, ux = R.vung.cx;
      // tốc độ theo nấc, quãng bay
      const vt = M.v[k] * M.nhan[R.tang]; R.v += (vt - R.v) * (1 - Math.exp(-1.5 * dt)); R.dist += R.v * dt; if (R.tang === 2) R.sieuT += dt;
      if (!c.nghi && t >= R.spawnAt && t < c.het - XA / R.v - .4) { sinh(R, M, k); R.spawnAt = t + M.gap[k]; }
      // điều khiển: lượn theo L, cao thấp theo tay; mức Dễ thì vòng hút nhẹ
      let tx = ux + D.L * R.vung.xm, ty = M.haiTang ? (D.cao ? Y.cao : Y.thap) : Y.giua + (D.A > 0 ? D.A * Y.len : D.A * Y.xuong);
      const toi = R.vongs.find(o => !o.xet); if (toi && M.hut) { const z = toi.d - R.dist; if (z < 12) { const h = M.hut * (1 - z / 12); tx = lerp(tx, ux + toi.x + toi.lac * Math.sin(t * 1.6 + toi.ph), h); ty = lerp(ty, toi.y, h); } }
      R.tx = tx; R.ty = ty; R.x += (tx - R.x) * (1 - Math.exp(-6 * dt)); R.y += (ty - R.y) * (1 - Math.exp(-5 * dt)); R.rung = Math.max(0, R.rung - dt * 2);
      // vòng tới người
      for (const o of R.vongs) {
        if (o.xet || o.d > R.dist) continue; o.xet = 1; const ox = ux + o.x + o.lac * Math.sin(t * 1.6 + o.ph), dx = R.x - ox, dy = R.y - o.y, lech = Math.hypot(dx, dy);
        if (lech < o.r * 1.15 * M.trung) {
          o.ok = 1; R.qua++; R.chuoi++; R.dai = Math.max(R.dai, R.chuoi); const v = 100 * (R.tang === 2 ? 2 : 1); R.pts += v; audio.sfx('vang'); burst(ox, o.y, 0, 26, 3.2);
          popup(ox, o.y + 1.3, o.d - R.dist, `+${v}${R.tang === 2 ? '<small>×2 Siêu tốc</small>' : ''}`);
          if (R.chuoi % M.tang === 0 && R.tang < 2) { R.tang++; R.tangMax = Math.max(R.tangMax, R.tang); audio.sfx('cong'); if (R.tang === 2) noi('Siêu tốc', true); else if (Math.random() < .5) noi('Tuyệt vời'); if (runs.every(q => q.tang === runs[0].tang)) audio.music(true, R.tang, 'chay'); }
        } else {
          R.chuoi = 0; if (R.tang) { R.tang--; audio.music(true, Math.max(...runs.map(q => q.tang)), 'chay'); } audio.sfx('hut');
          if (Math.abs(dy) > Math.abs(dx)) { R.truotCao++; noi(dy < 0 ? 'Giơ tay lên để bay cao' : 'Hạ tay xuống để bay thấp'); } else { R.truotNgang++; noi('Nghiêng người để lượn nhé'); }
        }
      }
      for (const s of R.saos) { if (s.an || s.d > R.dist + .4 || s.d < R.dist - .6) continue; if (Math.hypot(R.x - ux - s.x, R.y - s.y) < (M.haiTang ? 1.1 : .85)) { s.an = 1; R.sao++; R.pts += 50; audio.sfx('xu'); burst(R.x, R.y + .3, 0, 8, 1.6); } }
      for (const m of R.mays) { if (m.xet || m.d > R.dist) continue; m.xet = 1; if (Math.hypot(R.x - ux - m.x, R.y - m.y) < .95) { R.va++; R.chuoi = 0; R.tang = Math.max(0, R.tang - 1); R.rung = 1; shake = n === 1 ? 1 : .5; audio.sfx('va'); popup(R.x, R.y + 1.2, 0, 'Ối!', 'oi'); } }
      R.vongs = R.vongs.filter(o => o.d - R.dist > -8); R.saos = R.saos.filter(s => s.d - R.dist > -6 && !s.an); R.mays = R.mays.filter(m => m.d - R.dist > -8);
    }
    dist = runs.reduce((s, R) => s + R.dist, 0) / runs.length;
    if (t >= TONG) finish();
  }

  function pause(by) {
    if (!live()) return; paused = true; pausedBy = by; $('#miss').hidden = true; audio.music(false); hand.enabled = by === 'tay';
    over.innerHTML = `<div class="bl scr col shade" style="z-index:20"><h1 class="title">${by === 'tay' ? 'Tạm dừng' : 'Các con đâu rồi?'}</h1>${by === 'tay' ? '' : '<div class="rest f">Đứng lại trước iPad để bay tiếp</div>'}<div class="two"><button class="btn" id="go" ${by === 'tay' ? 'data-hand' : ''}>▶ Chơi tiếp</button><button class="btn alt" id="mn2">Về menu</button></div></div>`;
    over.querySelector('#go').onclick = resume; over.querySelector('#mn2').onclick = app.menu;
  }
  function resume() { paused = false; over.innerHTML = ''; hand.enabled = false; lostAt = 0; audio.music(true, Math.max(...runs.map(q => q.tang)), 'chay'); }
  function finish() {
    state = 'result'; audio.music(false); audio.sfx('het'); audio.sfx('votay'); for (let i = 0; i < 4; i++) { later(() => audio.sfx('rit'), i * 700); later(() => { audio.sfx('phao'); burst(rnd(-4, 4), rnd(2, 3.5), -3, 34, 4); }, i * 700 + 420); }
    hand.enabled = true; app.cam('hide'); troi(2); rest = 15; dist = CANH_DUNG;
    const ky = runs.map(R => { const key = `09-diem-${ages[R.i]}`, best = store.get(key, 0), moi = R.pts > best && R.pts > 0; if (moi) store.set(key, R.pts); return { best, moi }; });
    const pt = (a, b) => b ? Math.round(a / b * 100) + '%' : '–', tayS = R => { const s = R.tay[0] + R.tay[1] + R.tay[2]; return `giơ cao ${pt(R.tay[0], s)}, ngang ${pt(R.tay[1], s)}, hạ ${pt(R.tay[2], s)}`; };
    app.lastResult = `Game 09 Bay lượn siêu nhân, ${n} người, ${t.toFixed(0)} giây` + runs.map(R => `\nP${R.i + 1} (mức ${muc(R.i).ten}): ${R.pts} điểm, qua ${R.qua}/${R.tong} vòng, sao ${R.sao}/${R.saoTong}, đụng mây ${R.va}, liên tiếp ${R.dai}, nấc tốc độ cao nhất ${R.tangMax + 1}, Siêu tốc ${R.sieuT.toFixed(0)} giây\n  Trượt vì cao thấp ${R.truotCao}, vì lệch ngang ${R.truotNgang}. Tay: ${tayS(R)}. Lượn từ ${R.lMin.toFixed(2)} tới ${R.lMax.toFixed(2)}`).join('');
    const card = (R, i) => `<div class="kq ${n === 1 ? 'mot' : i ? 'r' : 'l'}" style="--c:${COLORS[i]}"><h3>${n === 1 ? 'Siêu nhân' : 'Bạn ' + TEN[i]}</h3><div class="so">${R.pts.toLocaleString('vi-VN')}</div><ul><li>${VONG}${R.qua} / ${R.tong} vòng</li><li>${SAO}${R.sao} sao</li></ul><span class="vm">${ky[i].moi ? 'Kỷ lục mới!' : `Kỷ lục: ${Math.max(ky[i].best, R.pts).toLocaleString('vi-VN')}`}</span></div>`;
    view.innerHTML = `<div class="bl scr end"><h1 class="title tieu">${n === 1 ? 'Siêu nhân giỏi quá!' : 'Hai siêu nhân giỏi quá!'}</h1>${runs.map(card).join('')}
      <div class="rest f" id="rs"></div><div class="nut2"><button class="btn" id="ag" data-hand disabled>Chơi lại</button><button class="btn alt" id="mn3" data-hand>Menu</button></div></div>`;
    $('#ag').onclick = ready; $('#mn3').onclick = app.menu; noi(n === 1 ? 'Siêu nhân giỏi quá' : 'Hai bạn giỏi quá', true); later(() => state === 'result' && noi('Giỏi quá. Nghỉ uống nước một chút nhé', true), 3500);
    const go = () => { const e = $('#rs'); if (state !== 'result' || !e) return; if (rest <= 0) { e.hidden = true; $('#ag').disabled = false; return; } e.textContent = `Nghỉ uống nước nhé: ${rest}`; rest--; later(go, 1000); }; go();
  }
  function tickLive(dt, now) {
    if (now - sampleAt > 1000) { sampleAt = now; perf.sample(); }
    const gone = P.list.filter(p => !p.seen(now, 1500)), miss = $('#miss');
    if (paused) { if (pausedBy === 'mat' && !gone.length) resume(); return; }
    const near = P.list.find(p => p.seen(now) && p.tooClose), goi = p => n === 1 ? 'Con' : 'Bạn ' + TEN[p.i], txt = gone.length ? `${goi(gone[0])} ơi, đứng vào khung hình nhé` : near ? `${goi(near)} ơi, lùi lại một chút` : '';
    if (miss.textContent !== txt) miss.textContent = txt; miss.hidden = !txt;
    if (gone.length === n) { lostAt ||= now; if (now - lostAt > 1500) return pause('mat'); } else lostAt = 0;
    t += dt; luat(dt); hud();
  }

  // ---- vẽ ----
  const camP = V(0, 3, 6), look = V(0, .3, -8), MAUP = COLORS.map(c => new THREE.Color(c)), white = new THREE.Color('#ffffff'), lines = Array.from({ length: 30 }, () => ({ x: 0, y: 0, z: -99 }));
  function veNV(i, dt, s) {
    const h = H[i], R = runs[i]; h.visible = true;
    if (state === 'choose') { tuThe(h, false, 0, Math.sin(s * 1.3 + i) * .25, -.05); h.position.set((i ? 1 : -1) * 2.6, .4 + Math.sin(s * 2 + i * 2) * .25, -1); return; }
    if (state === 'ready') { if (i >= n) return h.visible = false; const x = n === 1 ? 4.4 : i ? 4.6 : -4.6; tuThe(h, true, n === 1 ? -.35 : i ? -.35 : .35); h.position.set(x, -.9 + Math.sin(s * 2.4 + i) * .06, -1); for (const m of beMay(x, -2.3, -1, .9)) B.be.put(m[0], m[1], m[2], 0, m[3], m[4], m[5]); return; }
    if (state === 'result') {
      if (i >= n) return h.visible = false; const x = n === 1 ? 1.4 : i ? 1.25 : -1.25, y = (n === 1 ? .1 : i ? -.1 : .25) + Math.abs(Math.sin(s * 3 + i)) * .12;
      tuThe(h, true, n === 1 ? -.2 : i ? -.25 : .25, n === 1 ? .06 : i ? .1 : -.1); h.position.set(x, y, 0); for (const m of beMay(x, -2 + (y - .1) * .2, 0, .8)) B.be.put(m[0], m[1], m[2], 0, m[3], m[4], m[5]); return;
    }
    if (i >= n || !R) return h.visible = false;
    const rz = -(R.tx - R.x) * .35 - dk[i].L * .25 + Math.sin(s * 30) * R.rung * .3, rx = clamp((R.ty - R.y) * .3, -.35, .35) + Math.sin(s * 3 + i) * .03;
    tuThe(h, false, 0, rz, rx); h.position.set(R.x, R.y + Math.sin(s * 2.2 + i) * .05, 0); h.userData.cape.rotation.x = Math.sin(s * (R.tang === 2 ? 16 : 9)) * .05;
  }
  function draw(dt, now) {
    const s = now / 1000; for (const k in B) B[k].begin();
    const vC = state === 'play' ? 0 : state === 'choose' ? 4 : state === 'ready' ? 1.5 : .6;
    if (state !== 'play') dist += vC * dt; const off = dist % LD; doan[0].position.z = off; doan[1].position.z = off - LD;
    for (const i of [0, 1]) veNV(i, dt, s);
    if (state === 'play') for (const R of runs) {
      const ux = R.vung.cx, mau = n === 2 ? MAUP[R.i] : white;
      for (const o of R.vongs) {
        const z = -(o.d - R.dist), x = ux + o.x + o.lac * Math.sin(t * 1.6 + o.ph), k = o.ok ? 1 + clamp(z / 1.2) * .5 : 1, sc = o.r * k;
        if (z > 1.2) continue; // vòng đã qua người thì thôi vẽ, khỏi che máy quay B.vong.put(x, o.y, z, 0, sc); if (!o.xet || o.ok) { B.dia.put(x, o.y, z + .01, 0, sc); B.vien.put(x, o.y, z + .02, 0, sc, sc, sc, mau); }
      }
      for (const q of R.saos) B.sao.put(ux + q.x, q.y, -(q.d - R.dist), s * 3 + q.d, 1);
      for (const m of R.mays) B.giong.put(ux + m.x, m.y, -(m.d - R.dist), 0, 1);
    }
    // vệt gió khi Siêu tốc
    const sieu = state === 'play' && runs.some(R => R.tang === 2);
    for (const l of lines) { if (l.z > 6) l.z = -99; if (l.z < -60 && sieu && Math.random() < dt * 8) { const a = rnd(0, 6.28), d = rnd(2.4, 5); Object.assign(l, { x: Math.cos(a) * d * 1.5, y: .6 + Math.sin(a) * d * .8, z: -30 }); } if (l.z > -60) { l.z += dt * 40; B.gio.put(l.x, l.y, l.z, 0, 1, 1, 1); } }
    for (let i = hat.length - 1; i >= 0; i--) { const p = hat[i]; p.l -= dt; if (p.l <= 0) { hat[i] = hat.at(-1); hat.pop(); continue; } p.vy -= 3 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + (state === 'play' ? dt * 6 : 0); B.hat.put(p.x, p.y, p.z, p.l * 9, Math.min(1, p.l * 2.5) * (state === 'play' ? .7 : 1.3), undefined, undefined, p.c, p.l * 6); }
    if (state === 'result' && Math.random() < dt * 4) burst(rnd(-4, 4), rnd(2.2, 3.6), -3, 12, 2.2);
    for (const k in B) B[k].end();
    // máy quay
    let cp, cl; const R0 = runs[0];
    if (state === 'play') { if (n === 1) { cp = [R0.x * .45, 2.7 + (R0.y - Y.giua) * .35, 4.6]; cl = [R0.x * .3, .35 + (R0.y - Y.giua) * .4, -8]; } else { const yy = (runs[0].y + runs[1].y) / 2 - Y.giua; cp = [0, 3.1 + yy * .25, 7.6]; cl = [0, yy * .3, -8]; } }
    else if (state === 'ready') { cp = [0, .6, 8]; cl = [0, .3, 0]; } else if (state === 'result') { cp = [0, .7, 6.4]; cl = [0, .5, 0]; } else { cp = [0, 2.2, 7]; cl = [0, .4, -6]; }
    const q = state === 'play' ? 1 - Math.exp(-4 * dt) : 1 - Math.exp(-3 * dt); camP.x += (cp[0] - camP.x) * q; camP.y += (cp[1] - camP.y) * q; camP.z += (cp[2] - camP.z) * q; look.x += (cl[0] - look.x) * q; look.y += (cl[1] - look.y) * q; look.z += (cl[2] - look.z) * q;
    shake *= Math.exp(-6 * dt); cam.position.copy(camP); cam.position.x += Math.sin(now / 17) * shake * .12; cam.position.y += Math.cos(now / 23) * shake * .08; cam.lookAt(look); r.render(scene, cam);
  }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame); if (Q.bo(now, !(state === 'play' && !paused))) return; const raw = (now - last) / 1000, dt = Math.min(.1, Math.max(0, raw)); last = now; Q.frame(raw);
    T += dt; if (state === 'play') tickLive(dt, now); else if (state === 'ready') tickReady(dt, now);
    draw(paused ? 0 : dt, now);
  }
  choose(); camP.set(0, 2.2, 7); await r.compileAsync?.(scene, cam).catch(() => {}); if (alive) raf = requestAnimationFrame(frame);
  const hide = () => { if (document.hidden) pause('tay'); }; document.addEventListener('visibilitychange', hide);
  return {
    get debug() { return { state, t, T, n, runs, dk, ages, calls: r.info.render.calls, tris: r.info.render.triangles, skip() { if (state === 'play') t = TONG - .3; } }; },
    destroy() {
      alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); offPose(); Q.dispose(); document.removeEventListener('visibilitychange', hide); audio.music(false); khung.classList.remove('bl09'); scene.background = null; scene.fog = null;
      if (app.fake) fake.forEach(f => { delete f.tay; f.nghieng = 0; });
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); o.isInstancedMesh && o.dispose(); }); bgT.dispose(); perf.note = '';
    }
  };
}
