// Cắt hoa quả (PDF số 12): vung tay cắt trái cây bay lên trong sân đình, tránh quả ớt cay.
// 1 hoặc 2 bạn cùng phe, điểm đội chung, mỗi bé một nửa sân và mức riêng. Không kiếm, chỉ vệt sáng theo tay.
import * as THREE from 'three';
import { getRenderer, Batch, Quality } from '../../shared/kit3d.js';
import { Players, COLORS } from '../../shared/players.js';
import { MUC, RONG, TONG, SO_DOT, dot, vung, tungQua, buocQua, catDuoc, Combo, sao } from './level.js';
import { taoQua, taoNua, VetSang, MAU_NUOC } from './models.js';
import { NEN } from './nen-nhung.js';

if (!document.getElementById('css10')) { const l = document.createElement('link'); l.id = 'css10'; l.rel = 'stylesheet'; l.href = new URL('./game.css', import.meta.url); document.head.append(l); }
const S = 9.33; // chiều cao khung nhìn ở z=0 (máy quay z=10, fov 50): tọa độ chơi y 0..1 → thế giới
const W = (x, y) => [(x - RONG / 2) * S, (y - .5) * S];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a);
const TEN = ['Xanh', 'Cam'];
const SAO = '<svg viewBox="-1 -1 2 2"><path d="M0-.95L.27-.33.9-.29.42.12.57.75 0 .41-.57.75-.42.12-.9-.29-.27-.33z" fill="#ffd23f" stroke="#e08a00" stroke-width=".1" stroke-linejoin="round"/></svg>';

export async function mount(app) {
  const { view, over, audio, pose, hand, store, perf } = app, khung = app.gl.parentNode; khung.classList.add('ch10');
  const r = getRenderer(app.gl), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 16 / 9, .1, 60), Q = new Quality(r, cam, 50);
  cam.position.set(0, 0, 10);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffe0b8, 2.0));
  const sun = new THREE.DirectionalLight(0xfff2d8, 1.6); sun.position.set(-4, 7, 8); scene.add(sun);

  // ---- nền tranh sân đình: một mặt phẳng phủ kín khung (4:3 thì cắt giữa, không méo) ----
  const nenTex = new THREE.TextureLoader().load(NEN);
  nenTex.colorSpace = THREE.SRGBColorSpace;
  const nenMat = new THREE.MeshBasicMaterial({ map: nenTex }); nenMat.defines = { KHONG_CONG: 1 };
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), nenMat); nen.position.z = -3; scene.add(nen);
  function phuNen() {
    const dist = 13, visH = 2 * Math.tan(cam.fov * Math.PI / 360) * dist, visW = visH * cam.aspect;
    const k = Math.max(visW / 16, visH / 9) * 1.02; nen.scale.set(k, k, 1);
  }

  // ---- kho quả/nửa quả dùng lại, hạt nước ép vẽ một lô ----
  const kho = {}, khoNua = {};
  const lay = (bang, loai, tao) => { const o = (bang[loai] ||= []).pop() || tao(loai); o.visible = true; scene.add(o); return o; };
  const tra = (bang, o) => { o.visible = false; scene.remove(o); (bang[o.userData.loai] ||= []).push(o); };
  const hatBatch = new Batch(scene, new THREE.OctahedronGeometry(.085), (() => { const m = new THREE.MeshBasicMaterial({}); m.defines = { KHONG_CONG: 1 }; return m; })(), 240);
  const hat = [], MAU = {};
  for (const k in MAU_NUOC) MAU[k] = new THREE.Color(MAU_NUOC[k]);
  function nuocEp(x, y, loai, so = 22) {
    const [wx, wy] = W(x, y), c = MAU[loai];
    for (let i = 0; i < so && hat.length < 240; i++) {
      const a = rnd(0, 6.28), v = rnd(.8, 3.4);
      hat.push({ x: wx, y: wy, z: rnd(-.2, .5), vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1.2, l: rnd(.45, .95), c });
    }
  }

  // ---- trạng thái ----
  let state = 'choose', n = store.get('10-nguoi', 1), P = null, t = 0, T = 0, last = performance.now(), raf, alive = true, timers = [];
  let diem = 0, combo = new Combo(), qua = [], nua = [], runs = [], tap = 0, dem = 0, dotCu = -1, paused = false, pausedBy = '', lostAt = 0, sampleAt = 0, rest = 0, shake = 0, noiLuc = -9, vutLuc = 0;
  const ages = store.get('10-muc', ['de', 'tb']).map(k => MUC[k] ? k : 'tb');
  const later = (f, ms) => { const id = setTimeout(() => alive && f(), ms); timers.push(id); return id; };
  const $ = s => view.querySelector(s), muc = i => MUC[ages[i]], live = () => state === 'play' && !paused;
  const noi = (c, ep) => { if (!ep && T - noiLuc < 2.4) return; noiLuc = T; audio.say(c); };
  // tay[i][h]: vị trí trong tọa độ chơi + tọa độ theo thân để tính tốc độ
  let tay = [];
  const tayMoi = () => Array.from({ length: n }, () => [0, 1].map(() => ({ x: 0, y: 0, dx: 0, dy: 9, luc: -1e9, thay: false })));
  const vet = [0, 1].map(i => [0, 1].map(() => new VetSang(scene, COLORS[i])));
  app.colorOf = p => { const k = P?.list.findIndex(q => q.pose === p); return k >= 0 ? COLORS[k] : '#ffffff'; };
  function newRuns() { runs = Array.from({ length: n }, (_, i) => ({ i, vung: vung(n, i), cat: 0, truot: 0, ot: 0, tungLuc: 0 })); }
  newRuns(); tay = tayMoi();

  // ---- cắt quả ----
  function popup(x, y, html, cls = '') {
    const box = $('#pop'); if (!box || box.childElementCount > 7) return;
    const d = document.createElement('div'); d.className = 'bay ' + cls;
    d.style.left = clamp(x / RONG * 100, 7, 93) + '%'; d.style.top = clamp((1 - y) * 100, 14, 88) + '%'; d.innerHTML = html;
    box.append(d); later(() => d.remove(), 950);
  }
  function voQua(q, huong) {
    for (const ben of [-1, 1]) {
      const o = lay(khoNua, q.loai, l => taoNua(l, ben));
      nua.push({ o, loai: q.loai, x: q.x, y: q.y, vx: q.vx + ben * rnd(.22, .4) + huong * .12, vy: q.vy * .55 + rnd(.1, .35), goc: q.goc, vr: ben * rnd(2.2, 4.2), tuoi: 0, r: q.r });
    }
    nuocEp(q.x, q.y, q.loai, q.loai === 'hau' ? 30 : 20);
  }
  function catMot(q, i, huong) {
    qua = qua.filter(x => x !== q); tra(kho, q.o); voQua(q, huong);
    if (state === 'ready') { tap++; audio.sfx('qua'); popup(q.x, q.y + .08, 'Giỏi!'); return; }
    const R = runs[i];
    if (q.ot) {
      R.ot++; combo.ot(); shake = 1; audio.sfx('va'); noi('Cẩn thận, quả cay', true);
      popup(q.x, q.y + .08, 'Cay quá!', 'cay'); hud(); return;
    }
    R.cat++; const kq = combo.cat(t); diem += kq.diem;
    audio.sfx(kq.moc ? 'vang' : 'qua');
    popup(q.x, q.y + .08, `+${kq.diem}${kq.chuoi >= 3 ? `<small>Combo ×${kq.chuoi}</small>` : ''}`);
    if (kq.moc) noi('Combo', true);
    hud();
  }
  // Một đoạn vệt tay a→b (tọa độ chơi) với tốc độ theo thân/giây, của bé i
  function vetCat(i, a, b, toc) {
    if (state !== 'play' && state !== 'ready') return;
    const M = state === 'ready' ? MUC.de : muc(i);
    for (const q of [...qua]) if (q.ben === i && catDuoc(a, b, q, q.r * 1.12, toc, M.toc)) catMot(q, i, Math.sign(b.x - a.x) || 1);
  }

  const offPose = pose.on((list, now) => {
    if (!P) return; P.update(list, pose.aspect, now);
    P.list.forEach((p, i) => {
      if (p.lastSeen !== now || !p.pose) return;
      const v = runs[i].vung;
      for (let h = 0; h < 2; h++) {
        const w = p.pose[9 + h], tr = tay[i][h];
        if (w.s < .3) { tr.thay = false; continue; }
        const dx = (w.x * pose.aspect - p.m.x) / p.m.torso, dy = (w.y - p.m.sy) / p.m.torso;
        const gx = v.x0 + clamp(.5 + dx / 2.7, -.08, 1.08) * v.w, gy = 1 - (.78 + dy * .52);
        const dt = (now - tr.luc) / 1000;
        if (tr.thay && dt > .01 && dt < .35) {
          const toc = Math.hypot(dx - tr.dx, dy - tr.dy) / dt;
          vetCat(i, tr, { x: gx, y: gy }, toc);
          if (toc > 2.3 && T - vutLuc > .18 && live()) { vutLuc = T; audio.sfx('vut'); }
        }
        Object.assign(tr, { x: gx, y: gy, dx, dy, luc: now, thay: dy < .85 });
      }
    });
  });
  // Chuột/cảm ứng kéo để thử trên máy tính (không có camera vẫn chơi thử được)
  let chuot = null;
  view.addEventListener('pointerdown', e => { chuot = diemChuot(e); });
  view.addEventListener('pointerup', () => chuot = null);
  view.addEventListener('pointermove', e => {
    if (!chuot || (state !== 'play' && state !== 'ready')) return;
    const c = diemChuot(e), dt = Math.max(.008, (c.luc - chuot.luc) / 1000);
    const toc = Math.hypot(c.x - chuot.x, c.y - chuot.y) / dt / 1.15; // đổi sang cỡ "thân/giây" gần đúng
    for (let i = 0; i < n; i++) vetCat(i, chuot, c, Math.max(toc, state === 'ready' ? 1 : 0));
    chuot = c;
  });
  function diemChuot(e) {
    const r0 = app.gl.getBoundingClientRect();
    return { x: clamp((e.clientX - r0.left) / r0.width, 0, 1) * RONG, y: 1 - clamp((e.clientY - r0.top) / r0.height, 0, 1), luc: performance.now() };
  }

  // ---- tung quả ----
  function tung(i, k, tapThu = false) {
    const R = runs[i], M = tapThu ? MUC.de : muc(i);
    if (qua.filter(q => q.ben === i).length >= (tapThu ? 1 : M.max)) return;
    for (const q of tungQua(M, k, R.vung)) {
      if (tapThu) { q.ot = false; q.x = R.vung.x0 + R.vung.w / 2; q.vx = 0; q.vy = 1.18; q.r *= 1.15; }
      q.ben = i; q.o = lay(kho, q.loai, taoQua); qua.push(q);
    }
  }
  function donQua() { for (const q of qua) tra(kho, q.o); qua = []; for (const q of nua) tra(khoNua, q.o); nua = []; }

  // ---- các màn hình ----
  const kid = c => `<g fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"><circle cx="0" cy="-34" r="10" fill="${c}"/><path d="M0-18V14M0-10H-28M0-10H28M0 14l-13 28M0 14l13 28"/></g>`;
  function choose() {
    state = 'choose'; P = null; donQua(); app.cam('hide'); hand.enabled = true; audio.music(true, 0, 'menu'); over.innerHTML = ''; newRuns(); pose.setPlayers(2);
    view.innerHTML = `<div class="ch scr col"><button class="btn alt back" id="bk" data-hand>← Menu</button><h1 class="title">Mấy bạn chơi?</h1><div class="two">
      <button class="pick" data-n="1" data-hand><svg viewBox="-40 -50 80 100">${kid(COLORS[0])}</svg>1 bạn</button>
      <button class="pick" data-n="2" data-hand><svg viewBox="-75 -50 150 100"><g transform="translate(-35)">${kid(COLORS[0])}</g><g transform="translate(35)">${kid(COLORS[1])}</g></svg>2 bạn</button></div></div>`;
    $('#bk').onclick = app.menu;
    view.querySelectorAll('.pick').forEach(b => b.onclick = () => { n = +b.dataset.n; store.set('10-nguoi', n); ready(); });
  }
  function ready() {
    state = 'ready'; over.innerHTML = ''; hand.enabled = false; pose.setPlayers(n); P = new Players(n); newRuns(); tay = tayMoi(); tap = 0; donQua();
    app.cam(pose.cameraOn ? 'big' : 'hide'); audio.music(true, 0, 'menu');
    runs.forEach(R => R.tungLuc = T + .8);
    const dr = () => {
      view.innerHTML = `<div class="ch scr ready"><button class="btn alt back" id="bk">← Menu</button><h1 class="title tieu">Vung tay cắt thử 3 quả nào!</h1>
        <div class="slots ${pose.cameraOn ? '' : 'nocam'}">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b class="f" id="s${i}">Đang chờ…</b></div>`).join('')}</div>
        <div class="tap f" id="tap">Đã cắt thử: 0 / 3</div>
        ${runs.map((_, i) => `<div class="the ${n === 1 ? 'mot' : i ? 'r' : 'l'}" style="--c:${COLORS[i]}"><h3>${n === 1 ? 'Mức chơi' : 'Bạn ' + TEN[i]}</h3><div class="muc">${Object.keys(MUC).map(k => `<button class="${k === ages[i] ? 'on' : ''}" data-i="${i}" data-k="${k}">${MUC[k].ten}</button>`).join('')}</div></div>`).join('')}
        <div id="pop"></div></div>`;
      $('#bk').onclick = app.menu;
      view.querySelectorAll('.muc button').forEach(b => b.onclick = () => { ages[+b.dataset.i] = b.dataset.k; store.set('10-muc', ages); audio.sfx('chon'); dr(); });
    };
    dr(); noi('Vung tay nào', true);
    if (n === 2) later(() => state === 'ready' && noi('Mỗi bạn đứng một bên, đứng xa nhau nhé', true), 1600);
  }
  function tickReady(now) {
    let du = true;
    P.list.forEach((p, i) => {
      const s = $('#s' + i); let m = 'Cắt quả bay lên nhé!';
      if (!p.seen(now)) { m = n === 2 ? (i ? 'Bạn bên phải đâu?' : 'Bạn bên trái đâu?') : 'Con đứng đâu rồi?'; du = false; }
      else if (p.tooClose) { m = 'Lùi lại một chút'; du = false; }
      else if (p.tooFar) { m = 'Lại gần hơn chút'; du = false; }
      if (s && s.textContent !== m) s.textContent = m;
    });
    const e = $('#tap'); if (e) { const txt = `Đã cắt thử: ${Math.min(tap, 3)} / 3`; if (e.textContent !== txt) e.textContent = txt; }
    if (tap < 3) { runs.forEach(R => { if (T >= R.tungLuc && !qua.some(q => q.ben === R.i)) { tung(R.i, 0, true); R.tungLuc = T + 1.2; } }); return; }
    if (du || !pose.cameraOn) batDauDem();
  }
  function batDauDem() {
    state = 'dem'; dem = 3.2; donQua(); const now = performance.now();
    P.list.forEach(p => p.calibrate(now)); // khóa đúng từng bé từ lúc đếm ngược
    app.cam(pose.cameraOn ? 'small' : 'hide');
    view.innerHTML = `<div class="ch scr col"><h1 class="title tieu2">Chuẩn bị…</h1><div class="demso" id="demso">3</div><div id="pop"></div></div>`;
  }
  function batDau() {
    state = 'play'; t = 0; diem = 0; combo = new Combo(); dotCu = 0; paused = false; lostAt = 0; donQua(); newRuns();
    runs.forEach(R => R.tungLuc = .7); for (const k in cu) delete cu[k];
    perf.startLog(() => live() ? t : null); audio.music(true, 0, 'chay'); audio.sfx('di'); noi('Cắt nào', true);
    view.innerHTML = `<div class="ch hud f">
      <div class="diem"><small>ĐIỂM ĐỘI</small><b id="diem">0</b><span id="combo"></span></div>
      ${runs.map((_, i) => `<div class="chip ${i ? 'r' : 'l'}" style="--c:${COLORS[i]}">${n === 1 ? 'Đã cắt' : 'Bạn ' + TEN[i]}: <b id="cat${i}">0</b></div>`).join('')}
      <div class="gio" id="gio"><b id="gs">${TONG}</b></div><div class="dot" id="dot">${'<i></i>'.repeat(SO_DOT)}</div>
      <div class="banner" id="bn"></div><div class="miss" id="miss" hidden></div><div id="pop"></div>
      <button class="pause" id="ps" aria-label="Tạm dừng">⏸</button></div>`;
    $('#ps').onclick = () => pause('tay'); hud();
  }
  const cu = {}; const dat = (id, v, f) => { if (cu[id] === v) return; cu[id] = v; const e = $('#' + id); if (e) f(e, v); };
  function hud() {
    dat('diem', diem, (e, v) => { e.textContent = v.toLocaleString('vi-VN'); e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], 240); });
    dat('combo', combo.chuoi, (e, v) => e.textContent = v >= 2 ? `COMBO ×${v}` : '');
    runs.forEach(R => dat('cat' + R.i, R.cat, (e, v) => e.textContent = v));
    const con = Math.max(0, Math.ceil(TONG - t));
    dat('gs', con, (e, v) => { e.textContent = v; e.parentNode.style.setProperty('--k', (v / TONG * 100).toFixed(1) + '%'); });
    dat('dot', dot(t), e => e.querySelectorAll('i').forEach((x, j) => x.classList.toggle('on', j <= dot(t))));
  }
  function banner(html) { const b = $('#bn'); if (!b) return; b.innerHTML = html; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
  function luat(dt) {
    const k = dot(t);
    if (k !== dotCu) {
      dotCu = k; audio.music(true, k, 'chay'); audio.sfx('cong');
      banner(`Đợt ${k + 1}<small>${k === 1 ? 'Nhanh hơn nào!' : 'Siêu nhanh!'}</small>`);
      if (k === 2) noi('Tuyệt vời');
    }
    combo.hetHan(t);
    for (const R of runs) {
      if (t >= R.tungLuc && t < TONG - 1.2) { tung(R.i, k); R.tungLuc = t + muc(R.i).gap[k] * rnd(.88, 1.12); }
    }
    if (t >= TONG) finish();
  }
  function pause(by) {
    if (!live()) return; paused = true; pausedBy = by; const m = $('#miss'); if (m) m.hidden = true;
    audio.music(false); hand.enabled = by === 'tay';
    over.innerHTML = `<div class="ch scr col shade" style="z-index:20"><h1 class="title">${by === 'tay' ? 'Tạm dừng' : 'Các con đâu rồi?'}</h1>${by === 'tay' ? '' : '<div class="rest f">Đứng lại trước iPad để cắt tiếp</div>'}<div class="two"><button class="btn" id="go" ${by === 'tay' ? 'data-hand' : ''}>▶ Chơi tiếp</button><button class="btn alt" id="mn2">Về menu</button></div></div>`;
    over.querySelector('#go').onclick = resume; over.querySelector('#mn2').onclick = app.menu;
  }
  function resume() { paused = false; over.innerHTML = ''; hand.enabled = false; lostAt = 0; audio.music(true, dot(t), 'chay'); }
  function finish() {
    state = 'result'; audio.music(false); audio.sfx('het'); audio.sfx('votay');
    for (let i = 0; i < 3; i++) { later(() => audio.sfx('rit'), i * 650); later(() => { audio.sfx('phao'); nuocEp(rnd(.3, RONG - .3), rnd(.65, .9), ['hau', 'cam', 'thom'][i], 34); }, i * 650 + 400); }
    hand.enabled = true; app.cam('hide'); rest = 10;
    const key = `10-diem-${n}`, best = store.get(key, 0), moi = diem > best && diem > 0;
    if (moi) store.set(key, diem);
    const tongCat = runs.reduce((s, R) => s + R.cat, 0), soSao = sao(diem, n);
    app.lastResult = `Game 10 Cắt hoa quả, ${n} người cùng phe, ${t.toFixed(0)} giây\nĐiểm đội: ${diem}, cắt ${tongCat} quả, combo cao nhất ×${combo.cao}` +
      runs.map(R => `\nP${R.i + 1} (mức ${muc(R.i).ten}): cắt ${R.cat}, trượt ${R.truot}, trúng ớt cay ${R.ot}`).join('');
    view.innerHTML = `<div class="ch scr end"><h1 class="title tieu">${n === 1 ? 'Giỏi quá!' : 'Hai bạn giỏi quá!'}</h1>
      <div class="kq"><div class="sao3">${SAO.repeat(soSao)}${SAO.repeat(3 - soSao).replaceAll('#ffd23f', '#d8d2f2')}</div>
      <div class="so">${diem.toLocaleString('vi-VN')}</div><div class="nhan">điểm của đội</div>
      <ul><li>Đã cắt ${tongCat} quả</li><li>Combo cao nhất ×${combo.cao}</li></ul>
      <span class="vm">${moi ? 'Kỷ lục mới!' : `Kỷ lục: ${Math.max(best, diem).toLocaleString('vi-VN')}`}</span></div>
      <div class="rest f" id="rs"></div>
      <div class="nut2"><button class="btn" id="ag" data-hand disabled>Chơi lại</button><button class="btn alt" id="mn3" data-hand>Menu</button></div><div id="pop"></div></div>`;
    $('#ag').onclick = ready; $('#mn3').onclick = app.menu;
    noi(n === 1 ? 'Giỏi quá' : 'Hai bạn giỏi quá', true);
    later(() => state === 'result' && noi('Giỏi quá. Nghỉ uống nước một chút nhé', true), 3200);
    const go = () => { const e = $('#rs'); if (state !== 'result' || !e) return; if (rest <= 0) { e.hidden = true; $('#ag').disabled = false; return; } e.textContent = `Nghỉ uống nước nhé: ${rest}`; rest--; later(go, 1000); }; go();
  }
  function tickLive(dt, now) {
    if (now - sampleAt > 1000) { sampleAt = now; perf.sample(); }
    const gone = P.list.filter(p => !p.seen(now, 1500)), miss = $('#miss');
    if (paused) { if (pausedBy === 'mat' && !gone.length) resume(); return; }
    const near = P.list.find(p => p.seen(now) && p.tooClose), goi = p => n === 1 ? 'Con' : 'Bạn ' + TEN[p.i];
    const txt = gone.length ? `${goi(gone[0])} ơi, đứng vào khung hình nhé` : near ? `${goi(near)} ơi, lùi lại một chút` : '';
    if (miss && miss.textContent !== txt) miss.textContent = txt; if (miss) miss.hidden = !txt;
    if (gone.length === n) { lostAt ||= now; if (now - lostAt > 1500) return pause('mat'); } else lostAt = 0;
    t += dt; luat(dt); hud();
  }

  // ---- vẽ ----
  function draw(dt, now) {
    phuNen();
    const dangChoi = state === 'play' || state === 'ready' || state === 'dem';
    if (!paused) {
      // quả bay
      for (const q of [...qua]) {
        if (!buocQua(q, dt)) {
          qua = qua.filter(x => x !== q); tra(kho, q.o);
          if (state === 'play' && !q.ot) runs[q.ben].truot++;
          if (state === 'ready') runs[q.ben].tungLuc = T + .5;
        }
      }
      for (const q of qua) { const [x, y] = W(q.x, q.y); q.o.position.set(x, y, 0); q.o.rotation.z = q.goc; q.o.scale.setScalar(q.r * S); }
      for (let i = nua.length - 1; i >= 0; i--) {
        const q = nua[i]; q.tuoi += dt; q.vy -= 1.35 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.goc += q.vr * dt;
        if (q.y < -.18 || q.tuoi > 1.6) { tra(khoNua, q.o); nua.splice(i, 1); continue; }
        const [x, y] = W(q.x, q.y); q.o.position.set(x, y, .15); q.o.rotation.z = q.goc; q.o.scale.setScalar(q.r * S);
      }
      // vệt sáng theo tay: thêm điểm mỗi khung cho mượt (AI chỉ 20 lần/giây)
      for (let i = 0; i < 2; i++) for (let h = 0; h < 2; h++) {
        const tr = i < n ? tay[i][h] : null;
        if (dangChoi && tr?.thay) { const [x, y] = W(tr.x, tr.y); const d = vet[i][h].diem[0]; if (!d || Math.hypot(x - d.x, y - d.y) > .07) vet[i][h].them(x, y, .55); }
        vet[i][h].ve(dt);
      }
      // hạt nước ép
      hatBatch.begin();
      for (let i = hat.length - 1; i >= 0; i--) {
        const p = hat[i]; p.l -= dt; if (p.l <= 0) { hat[i] = hat.at(-1); hat.pop(); continue; }
        p.vy -= 7.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        hatBatch.put(p.x, p.y, p.z, p.l * 9, Math.min(1, p.l * 2.4), undefined, undefined, p.c, p.l * 6);
      }
      hatBatch.end();
      if (state === 'result' && Math.random() < dt * 2.5) nuocEp(rnd(.3, RONG - .3), rnd(.6, .92), ['hau', 'cam', 'tao', 'thom'][Math.random() * 4 | 0], 16);
    }
    shake *= Math.exp(-7 * dt);
    cam.position.set(Math.sin(now / 16) * shake * .14, Math.cos(now / 21) * shake * .09, 10);
    cam.lookAt(0, 0, 0); r.render(scene, cam);
  }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (Q.bo(now, !(state === 'play' && !paused))) return;
    const raw = (now - last) / 1000, dt = Math.min(.1, Math.max(0, raw)); last = now; Q.frame(raw); T += dt;
    if (state === 'play') tickLive(dt, now);
    else if (state === 'ready') tickReady(now);
    else if (state === 'dem') {
      dem -= dt; const so = Math.ceil(dem), e = $('#demso');
      if (e && so >= 1 && e.textContent !== String(so)) { e.textContent = so; audio.sfx('dem'); }
      if (dem <= 0) batDau();
    }
    draw(paused ? 0 : dt, now);
  }
  choose(); await r.compileAsync?.(scene, cam).catch(() => {}); if (alive) raf = requestAnimationFrame(frame);
  const hide = () => { if (document.hidden) pause('tay'); }; document.addEventListener('visibilitychange', hide);
  return {
    get debug() {
      return {
        state, t, T, n, runs, ages, diem, combo: combo.chuoi, comboCao: combo.cao, tap,
        qua: qua.map(q => ({ loai: q.loai, ot: q.ot, ben: q.ben, x: q.x, y: q.y })),
        calls: r.info.render.calls, tris: r.info.render.triangles,
        skip() { if (state === 'play') t = TONG - .3; else if (state === 'ready') tap = 3; }
      };
    },
    destroy() {
      alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); offPose(); Q.dispose();
      document.removeEventListener('visibilitychange', hide); audio.music(false); khung.classList.remove('ch10');
      for (let i = 0; i < 2; i++) for (let h = 0; h < 2; h++) vet[i][h].bo(scene);
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); o.isInstancedMesh && o.dispose(); });
      nenTex.dispose(); perf.note = '';
    }
  };
}
