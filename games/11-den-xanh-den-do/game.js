// Đèn xanh đèn đỏ (PDF số 16): đèn xanh chạy tại chỗ nâng gối về đích, đèn đỏ đóng băng.
// 1 hoặc 2 bạn cùng phe, điểm đội chung, mức riêng từng bé, không thua, không về vạch xuất phát.
import * as THREE from 'three';
import { getRenderer, Batch, Quality } from '../../shared/kit3d.js';
import { Players, COLORS } from '../../shared/players.js';
import { MUC, TONG, DICH, LUI, Den, NhanBuoc, mauTuPose, doDongDay, diemDungIm, saoCuoi, mucChung, conLai, tienDo } from './level.js';
import { taoBe, taoBupBe, taoRuong, taoCotDen, hinhSao, hinhGiay, hinhBui } from './models.js';
import { NEN } from './nen-nhung.js';

if (!document.getElementById('css11')) { const l = document.createElement('link'); l.id = 'css11'; l.rel = 'stylesheet'; l.href = new URL('./game.css', import.meta.url); document.head.append(l); }
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, k) => a + (b - a) * k;
const TEN = ['Xanh', 'Cam'];
const SAO = '<svg viewBox="-1 -1 2 2"><path d="M0-.95L.27-.33.9-.29.42.12.57.75 0 .41-.57.75-.42.12-.9-.29-.27-.33z" fill="#ffd23f" stroke="#e08a00" stroke-width=".1" stroke-linejoin="round"/></svg>';
const CHU_DEN = { xanh: 'ĐÈN XANH!', vang: 'ĐÈN VÀNG!', do: 'ĐÈN ĐỎ!' };
const MAU_DEN = { xanh: '#2ee66b', vang: '#ffb800', do: '#ff3b30' };
// Vị trí trên đường chạy trong tranh nền (x theo khung 16,6 đơn vị, y mặt đất, cỡ nhân vật) theo tiến độ 0→1
const LAN = [[0.0, 1.75], [3.15, 2.62]];           // làn P1/P2: [x lúc xuất phát, x lúc đích]
const LAN_MOT = [1.55, 2.18];                       // 1 người chạy làn giữa
const viTri = (i, n, p) => {
  const [x0, x1] = n === 1 ? LAN_MOT : LAN[i], k = Math.pow(p, 0.82);
  return { x: lerp(x0, x1, k), y: lerp(-3.62, -0.62, k), s: lerp(1.16, 0.44, k) };
};

export async function mount(app) {
  const { view, over, audio, pose, hand, store, perf } = app, khung = app.gl.parentNode; khung.classList.add('ch11');
  const r = getRenderer(app.gl), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 16 / 9, .1, 60), Q = new Quality(r, cam, 50);
  cam.position.set(0, 0, 10);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffe0b8, 2.0));
  const sun = new THREE.DirectionalLight(0xfff2d8, 1.7); sun.position.set(-4, 7, 8); scene.add(sun);

  // ---- nền tranh sân chơi: một mặt phẳng phủ kín khung (4:3 cắt giữa, không méo) ----
  const nenTex = new THREE.TextureLoader().load(NEN); nenTex.colorSpace = THREE.SRGBColorSpace;
  const nenMat = new THREE.MeshBasicMaterial({ map: nenTex }); nenMat.defines = { KHONG_CONG: 1 };
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), nenMat); nen.position.z = -2.5; scene.add(nen);
  function phuNen() {
    const dist = 12.5, visH = 2 * Math.tan(cam.fov * Math.PI / 360) * dist, visW = visH * cam.aspect;
    const k = Math.max(visW / 16, visH / 9) * 1.02; nen.scale.set(k, k, 1);
  }

  // ---- nhân vật và vật ở đích ----
  const be = [taoBe(0), taoBe(1)]; be.forEach(b => scene.add(b));
  const bupBe = taoBupBe(); bupBe.position.set(5.72, -1.18, -0.6); bupBe.scale.setScalar(.94); scene.add(bupBe);
  const ruong = taoRuong(); ruong.position.set(2.16, -0.78, -0.4); ruong.scale.setScalar(.82); scene.add(ruong);
  const cotDen = taoCotDen(); cotDen.position.set(4.28, -1.02, -0.5); cotDen.scale.setScalar(.8); scene.add(cotDen);
  const flatBasic = o => { const m = new THREE.MeshBasicMaterial(o); m.defines = { KHONG_CONG: 1 }; return m; };
  const bongBatch = new Batch(scene, new THREE.CircleGeometry(.62, 18).rotateX(-Math.PI / 2.6), flatBasic({ color: 0x1c4a1c, transparent: true, opacity: .30, depthWrite: false }), 6);
  const saoBatch = new Batch(scene, hinhSao(), flatBasic({}), 28);
  const giayBatch = new Batch(scene, hinhGiay(), flatBasic({ side: THREE.DoubleSide }), 170);
  const buiBatch = new Batch(scene, hinhBui(), flatBasic({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false }), 70);
  const hat = [], bui = [], saoBay = [];
  const MAU_GIAY = ['#ff6f9f', '#ffa24d', '#ffd84d', '#5fdc8f', '#4fc0ff', '#a884ff'].map(c => new THREE.Color(c));
  const VANG = new THREE.Color('#ffe14d');
  function phaoGiay(x, y, so = 60) {
    for (let i = 0; i < so && hat.length < 168; i++)
      hat.push({ x: x + rnd(-.3, .3), y, z: rnd(-.2, .6), vx: rnd(-2.6, 2.6), vy: rnd(2.2, 5.2), l: rnd(1.1, 2.0), a: rnd(0, 6), w: rnd(-7, 7), c: MAU_GIAY[Math.random() * 6 | 0] });
  }
  function saoNo(x, y, so = 7) {
    for (let i = 0; i < so && saoBay.length < 26; i++)
      saoBay.push({ x, y, z: .5, vx: rnd(-1.1, 1.1), vy: rnd(.8, 2.0), l: rnd(.7, 1.15), a: rnd(0, 6) });
  }
  function buiChan(x, y, s) {
    if (bui.length > 66) return;
    bui.push({ x: x + rnd(-.25, .25) * s, y: y + .06, z: .1, vx: rnd(-.25, .25), vy: rnd(.25, .6), l: rnd(.4, .8), s: s * rnd(.5, 1) });
  }

  // ---- trạng thái ----
  let state = 'choose', n = store.get('11-nguoi', 1), P = null, t = 0, T = 0, last = performance.now(), raf, alive = true, timers = [];
  let diem = 0, den = null, dem = 0, tap = 0, paused = false, pausedBy = '', lostAt = 0, sampleAt = 0, rest = 0, noiLuc = -9, veDich = false;
  const ages = store.get('11-muc', ['de', 'tb']).map(k => MUC[k] ? k : 'tb');
  const later = (f, ms) => { const id = setTimeout(() => alive && f(), ms); timers.push(id); return id; };
  const $ = s => view.querySelector(s), muc = i => MUC[ages[i]], live = () => state === 'play' && !paused;
  const noi = (c, ep) => { if (!ep && T - noiLuc < 2.2) return; noiLuc = T; audio.say(c); };
  let runs = [];
  const newRuns = () => {
    runs = Array.from({ length: n }, (_, i) => ({
      i, xa: 0, buoc: 0, dungIm: 0, chuoi: 0, bat: 0, pha: rnd(0, 6), tocHien: 0,
      nhan: new NhanBuoc(), mau: null, mauLuc: -1e9, thayChan: false, moc: null, daBat: false, hamDen: 0, lac: 0, buocLuc: []
    }));
  };
  newRuns();
  app.colorOf = p => { const k = P?.list.findIndex(q => q.pose === p); return k >= 0 ? COLORS[k] : '#ffffff'; };

  function popup(x, y, html, cls = '') {
    const box = $('#pop'); if (!box || box.childElementCount > 7) return;
    const d = document.createElement('div'); d.className = 'bay ' + cls;
    d.style.left = clamp((x / 16.6 + .5) * 100, 8, 92) + '%'; d.style.top = clamp((.5 - y / 9.33) * 100, 14, 88) + '%'; d.innerHTML = html;
    box.append(d); later(() => d.remove(), 1150);
  }

  // ---- bước chạy và động đậy ----
  function tinhBuoc(i, so) {
    if (!so || paused) return;
    const R = runs[i];
    if (state === 'ready') { tap += so; R.pha += so * 1.7; return; }
    if (state !== 'play') return;
    if (den.den === 'do') { if (t >= R.hamDen) batDongDay(i); return; } // chạy lúc đèn đỏ = động đậy
    if (R.xa >= DICH) return;
    R.buoc += so; R.xa = Math.min(DICH, R.xa + so * muc(i).buoc); diem += Math.round(so * muc(i).buoc * 10);
    R.pha += so * 1.7;
    for (let k = 0; k < so; k++) R.buocLuc.push(t);
    const v = viTri(i, n, tienDo(R.xa)); buiChan(v.x, v.y, v.s);
    if (R.xa >= DICH) { audio.sfx('vang'); saoNo(v.x, v.y + 1.6 * v.s, 9); popup(v.x, v.y + 2.2 * v.s, 'Về đích!'); }
    hud();
  }
  function batDongDay(i) {
    const R = runs[i];
    if (R.daBat || state !== 'play') return;
    R.daBat = true; R.bat++; R.chuoi = 0; R.lac = 1;
    const v = viTri(i, n, tienDo(R.xa));
    if (ages[i] === 'de') popup(v.x, v.y + 2.3 * v.s, 'Ôi, động đậy rồi!', 'cay');
    else { R.xa = Math.max(0, R.xa - LUI); popup(v.x, v.y + 2.3 * v.s, 'Ôi, động đậy rồi!<small>lùi một bước nhỏ</small>', 'cay'); }
    audio.sfx('hut'); noi('Ôi, động đậy rồi');
    hud();
  }
  const offPose = pose.on((list, now) => {
    if (!P) return; P.update(list, pose.aspect, now);
    P.list.forEach((p, i) => {
      if (p.lastSeen !== now || !p.pose) return;
      const mau = mauTuPose(p.pose, pose.aspect, p.m), R = runs[i];
      if (!mau) return;
      R.mau = mau; R.mauLuc = now; R.thayChan = mau.thayChan;
      tinhBuoc(i, R.nhan.feed(mau, T, muc(i)));
      if (live() && den.den === 'do' && t >= R.hamDen && !R.daBat) {
        if (!R.moc) R.moc = mau;
        else if (doDongDay(R.moc, mau) > muc(i).nguong) batDongDay(i);
      }
    });
  });
  // Giả lập ?gialap: bấm ↑/→ (P1), W/D (P2) mỗi lần một bước, giữ →/D để chạy đều; chạm nửa màn hình cũng tính bước
  const phimGiu = new Set();
  const phimBuoc = { ArrowUp: 0, ArrowRight: 0, w: 1, d: 1, Enter: 0, e: 1 };
  const keydown = e => {
    if (!app.fake) return;
    const i = phimBuoc[e.key]; if (i == null || i >= n) return;
    phimGiu.add(e.key);
    if (!e.repeat) tinhBuoc(i, 1);
  };
  const keyup = e => phimGiu.delete(e.key);
  addEventListener('keydown', keydown); addEventListener('keyup', keyup);
  view.addEventListener('pointerdown', e => {
    if (!app.fake || (state !== 'play' && state !== 'ready')) return;
    const r0 = app.gl.getBoundingClientRect();
    tinhBuoc(n === 1 ? 0 : (e.clientX - r0.left) / r0.width < .5 ? 0 : 1, 1);
  });

  // ---- đèn ----
  function datDen(d) {
    khung.style.setProperty('--den', MAU_DEN[d]);
    const { den: lamps, quang } = cotDen.userData;
    for (const k in lamps) {
      const on = k === d;
      lamps[k].mat.color.copy(lamps[k].mau).multiplyScalar(on ? 1.6 : 0.28);
      if (on) { quang.position.y = lamps[k].y; quang.material.color.set(MAU_DEN[d]); }
    }
    const b = $('#bn');
    if (b) { b.textContent = CHU_DEN[d]; b.className = 'banner f ' + d + ' pop'; }
    const tt = $('#tt'); if (tt) tt.className = 'trangthai f ' + d;
    const dc = $('#denchu'); if (dc) { dc.textContent = CHU_DEN[d].replace('!', ''); dc.className = 'denchu ' + d; }
  }
  function chuyenDen(d) {
    datDen(d);
    if (d === 'xanh') {
      // chấm lần đèn đỏ vừa qua: ai không động đậy được sao tượng đá + điểm đội
      if (t > 0) for (const R of runs) {
        if (!R.daBat && R.moc) {
          R.dungIm++; R.chuoi++; const d1 = diemDungIm(R.chuoi); diem += d1;
          const v = viTri(R.i, n, tienDo(R.xa));
          saoNo(v.x, v.y + 2.45 * v.s, 6);
          popup(v.x, v.y + 2.6 * v.s, `+${d1}<small>Đứng im giỏi!</small>`);
          audio.sfx('xu');
        }
        R.moc = null; R.daBat = false;
      }
      audio.music(true, t > TONG * .66 ? 2 : t > TONG * .33 ? 1 : 0, 'chay');
      audio.sfx('di'); noi('Đèn xanh, chạy nào', true);
    } else if (d === 'vang') {
      audio.music(false); audio.sfx('dem'); noi('Đèn vàng, chuẩn bị dừng', true);
    } else {
      audio.music(false); audio.sfx('hut'); noi('Đèn đỏ, đứng im', true);
      for (const R of runs) { R.hamDen = t + muc(R.i).ham; R.moc = null; R.daBat = false; }
    }
    hud();
  }

  // ---- các màn hình ----
  const kid = c => `<g fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"><circle cx="0" cy="-34" r="10" fill="${c}"/><path d="M0-18V14M0-10l-24-14M0-10l24-14M0 14l-13 28M0 14l13 28"/></g>`;
  function choose() {
    state = 'choose'; P = null; app.cam('hide'); hand.enabled = true; audio.music(true, 0, 'menu'); over.innerHTML = ''; newRuns(); pose.setPlayers(2);
    datDen('xanh'); ruong.userData.nap.rotation.x = 0; ruong.userData.saoTrong.visible = false;
    view.innerHTML = `<div class="dx scr col"><button class="btn alt back" id="bk" data-hand>← Menu</button><h1 class="title">Mấy bạn chơi?</h1><div class="two">
      <button class="pick" data-n="1" data-hand><svg viewBox="-40 -50 80 100">${kid(COLORS[0])}</svg>1 bạn</button>
      <button class="pick" data-n="2" data-hand><svg viewBox="-75 -50 150 100"><g transform="translate(-35)">${kid(COLORS[0])}</g><g transform="translate(35)">${kid(COLORS[1])}</g></svg>2 bạn</button></div></div>`;
    $('#bk').onclick = app.menu;
    view.querySelectorAll('.pick').forEach(b => b.onclick = () => { n = +b.dataset.n; store.set('11-nguoi', n); ready(); });
  }
  let choChan = 0;
  function ready() {
    state = 'ready'; over.innerHTML = ''; hand.enabled = false; pose.setPlayers(n); P = new Players(n); newRuns(); tap = 0; choChan = 0;
    app.cam(pose.cameraOn ? 'big' : 'hide'); audio.music(true, 0, 'menu'); datDen('xanh');
    ruong.userData.nap.rotation.x = 0; ruong.userData.saoTrong.visible = false;
    const dr = () => {
      view.innerHTML = `<div class="dx scr ready"><button class="btn alt back" id="bk">← Menu</button><h1 class="title tieu">Chạy tại chỗ nâng gối nào!</h1>
        <div class="slots ${pose.cameraOn ? '' : 'nocam'}">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b class="f" id="s${i}">Đang chờ…</b></div>`).join('')}</div>
        <div class="tap f" id="tap">Chạy thử: 0 / 6 bước</div>
        ${runs.map((_, i) => `<div class="the ${n === 1 ? 'mot' : i ? 'r' : 'l'}" style="--c:${COLORS[i]}"><h3>${n === 1 ? 'Mức chơi' : 'Bạn ' + TEN[i]}</h3><div class="muc">${Object.keys(MUC).map(k => `<button class="${k === ages[i] ? 'on' : ''}" data-i="${i}" data-k="${k}">${MUC[k].ten}</button>`).join('')}</div></div>`).join('')}
        <div id="pop"></div></div>`;
      $('#bk').onclick = app.menu;
      view.querySelectorAll('.muc button').forEach(b => b.onclick = () => { ages[+b.dataset.i] = b.dataset.k; store.set('11-muc', ages); audio.sfx('chon'); dr(); });
    };
    dr(); noi('Đèn xanh, chạy nào', true);
    if (n === 2) later(() => state === 'ready' && noi('Mỗi bạn đứng một bên, đứng xa nhau nhé', true), 1700);
  }
  function tickReady(now) {
    let du = true;
    P.list.forEach((p, i) => {
      const s = $('#s' + i); let m = 'Chạy nâng gối nhé!';
      if (!p.seen(now)) { m = n === 2 ? (i ? 'Bạn bên phải đâu?' : 'Bạn bên trái đâu?') : 'Con đứng đâu rồi?'; du = false; }
      else if (p.tooClose) { m = 'Lùi lại một chút'; du = false; }
      else if (p.tooFar) { m = 'Lại gần hơn chút'; du = false; }
      else if (!runs[i].thayChan && (!choChan || now - choChan < 14000)) { m = 'Lùi lại cho thấy cả chân'; du = false; }
      if (s && s.textContent !== m) s.textContent = m;
    });
    if (P.list.every(p => p.seen(now))) choChan ||= now; else choChan = 0;
    const e = $('#tap'); if (e) { const txt = `Chạy thử: ${Math.min(tap, 6)} / 6 bước`; if (e.textContent !== txt) e.textContent = txt; }
    if (tap >= 6 && (du || !pose.cameraOn)) batDauDem();
  }
  function batDauDem() {
    state = 'dem'; dem = 3.2;
    P.list.forEach(p => p.calibrate(performance.now())); // khóa đúng từng bé từ lúc đếm ngược
    app.cam(pose.cameraOn ? 'small' : 'hide');
    view.innerHTML = `<div class="dx scr col"><h1 class="title tieu2">Chuẩn bị…</h1><div class="demso" id="demso">3</div><div id="pop"></div></div>`;
  }
  function batDau() {
    state = 'play'; t = 0; diem = 0; paused = false; lostAt = 0; veDich = false; newRuns();
    den = new Den(mucChung(ages.slice(0, n)));
    for (const k in cu) delete cu[k];
    perf.startLog(() => live() ? t : null);
    view.innerHTML = `<div class="dx hud f">
      <div class="banner xanh" id="bn">ĐÈN XANH!</div>
      <div class="tiendo"><i id="td"></i><b>ĐÍCH ${DICH}m</b></div>
      <div class="trangthai xanh" id="tt"><span id="tt1">ĐANG CHẠY!</span><small id="tt2">0.0 m/s</small></div>
      <div class="chip">ĐIỂM ĐỘI <b id="diem">0</b></div>
      <div class="bang"><div class="denchu xanh" id="denchu">ĐÈN XANH</div>
        <div>Còn: <b id="con">${DICH}m</b></div><div>Thời gian: <b id="gio">1:20</b></div>
        <div>Sao tượng đá: <b id="sao">0</b></div></div>
      <div class="miss" id="miss" hidden></div><div id="pop"></div>
      <button class="pause" id="ps" aria-label="Tạm dừng">⏸</button></div>`;
    $('#ps').onclick = () => pause('tay');
    chuyenDen('xanh'); hud();
  }
  const cu = {}; const dat = (id, v, f) => { if (cu[id] === v) return; cu[id] = v; const e = $('#' + id); if (e) f(e, v); };
  function hud() {
    if (state !== 'play') return;
    dat('diem', diem, (e, v) => e.textContent = v.toLocaleString('vi-VN'));
    const cham = Math.min(...runs.map(R => R.xa));
    dat('con', Math.ceil(conLai(cham)), (e, v) => e.textContent = v + 'm');
    dat('td', Math.round(tienDo(cham) * 100), (e, v) => e.style.width = v + '%');
    dat('sao', runs.reduce((s, R) => s + R.dungIm, 0), (e, v) => e.textContent = v);
  }
  function pause(by) {
    if (!live()) return; paused = true; pausedBy = by; const m = $('#miss'); if (m) m.hidden = true;
    audio.music(false); hand.enabled = by === 'tay';
    over.innerHTML = `<div class="dx scr col shade" style="z-index:20"><h1 class="title">${by === 'tay' ? 'Tạm dừng' : 'Các con đâu rồi?'}</h1>${by === 'tay' ? '' : '<div class="rest f">Đứng lại trước iPad để chạy tiếp</div>'}<div class="two"><button class="btn" id="go" ${by === 'tay' ? 'data-hand' : ''}>▶ Chơi tiếp</button><button class="btn alt" id="mn2">Về menu</button></div></div>`;
    over.querySelector('#go').onclick = resume; over.querySelector('#mn2').onclick = app.menu;
  }
  function resume() { paused = false; over.innerHTML = ''; hand.enabled = false; lostAt = 0; if (den.den === 'xanh') audio.music(true, 0, 'chay'); }
  function finish() {
    state = 'result'; veDich = runs.every(R => R.xa >= DICH);
    audio.music(false); audio.sfx('het'); audio.sfx('votay');
    for (let i = 0; i < 3; i++) { later(() => audio.sfx('rit'), i * 650); later(() => { audio.sfx('phao'); phaoGiay(rnd(-1, 3.4), rnd(1.6, 3), 46); }, i * 650 + 400); }
    hand.enabled = true; app.cam('hide'); rest = 10; datDen('xanh');
    const key = `11-diem-${n}`, best = store.get(key, 0), moi = diem > best && diem > 0;
    if (moi) store.set(key, diem);
    const tongSao = runs.reduce((s, R) => s + R.dungIm, 0), xaNhat = Math.max(...runs.map(R => R.xa));
    app.lastResult = `Game 11 Đèn xanh đèn đỏ, ${n} người cùng phe, ${t.toFixed(0)} giây, ${veDich ? 'về đích' : 'chưa về đích'}\nĐiểm đội: ${diem}, sao tượng đá ${tongSao}, chạy xa nhất ${xaNhat.toFixed(1)}m/${DICH}m` +
      runs.map(R => `\nP${R.i + 1} (mức ${muc(R.i).ten}): ${R.xa.toFixed(1)}m, ${R.buoc} bước, đứng im giỏi ${R.dungIm}, động đậy ${R.bat}`).join('');
    view.innerHTML = `<div class="dx scr end"><h1 class="title tieu">${veDich ? (n === 1 ? 'Về đích rồi!' : 'Hai bạn về đích rồi!') : 'Giỏi quá!'}</h1>
      <div class="kq"><div class="sao3">${SAO.repeat(saoCuoi(diem, veDich, n))}${SAO.repeat(3 - saoCuoi(diem, veDich, n)).replaceAll('#ffd23f', '#d8d2f2')}</div>
      <div class="so">${diem.toLocaleString('vi-VN')}</div><div class="nhan">điểm của đội</div>
      <ul><li>Chạy được ${xaNhat.toFixed(0)}m / ${DICH}m</li><li>Sao tượng đá: ${tongSao}</li></ul>
      <span class="vm">${moi ? 'Kỷ lục mới!' : `Kỷ lục: ${Math.max(best, diem).toLocaleString('vi-VN')}`}</span></div>
      <div class="rest f" id="rs"></div>
      <div class="nut2"><button class="btn" id="ag" data-hand disabled>Chơi lại</button><button class="btn alt" id="mn3" data-hand>Menu</button></div><div id="pop"></div></div>`;
    $('#ag').onclick = ready; $('#mn3').onclick = app.menu;
    noi(veDich && n === 2 ? 'Hai bạn về đích rồi' : 'Giỏi quá', true);
    later(() => state === 'result' && noi('Giỏi quá. Nghỉ uống nước một chút nhé', true), 3000);
    const go = () => { const e = $('#rs'); if (state !== 'result' || !e) return; if (rest <= 0) { e.hidden = true; $('#ag').disabled = false; return; } e.textContent = `Nghỉ uống nước nhé: ${rest}`; rest--; later(go, 1000); }; go();
  }
  function tickLive(dt, now) {
    if (now - sampleAt > 1000) { sampleAt = now; perf.sample(); }
    const gone = P.list.filter(p => !p.seen(now, 1500)), miss = $('#miss');
    if (paused) { if (pausedBy === 'mat' && !gone.length) resume(); return; }
    const near = P.list.find(p => p.seen(now) && p.tooClose), goi = p => n === 1 ? 'Con' : 'Bạn ' + TEN[p.i];
    const txt = gone.length ? `${goi(gone[0])} ơi, đứng vào khung hình nhé` : near ? `${goi(near)} ơi, lùi lại một chút` : '';
    if (miss && miss.textContent !== txt) miss.textContent = txt; if (miss) miss.hidden = !txt;
    if (gone.length === n && pose.cameraOn) { lostAt ||= now; if (now - lostAt > 1500) return pause('mat'); } else lostAt = 0;
    t += dt;
    const d = den.buoc(dt, t); if (d) chuyenDen(d);
    // giữ phím giả lập để chạy đều
    if (app.fake) {
      if (phimGiu.has('ArrowRight')) tinhBuoc(0, Math.random() < dt * 2.2 ? 1 : 0);
      if (n > 1 && phimGiu.has('d')) tinhBuoc(1, Math.random() < dt * 2.2 ? 1 : 0);
    }
    const con = Math.max(0, TONG - t);
    dat('gio', Math.ceil(con), (e, v) => e.textContent = `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`);
    // nhãn trạng thái dưới khung camera: tốc độ của bạn chạy nhanh nhất / đứng yên
    let toc = 0;
    for (const R of runs) { R.buocLuc = R.buocLuc.filter(x => t - x < 2); toc = Math.max(toc, R.buocLuc.length * muc(R.i).buoc / 2); }
    const tt1 = den.den === 'do' ? 'ĐỨNG YÊN!' : den.den === 'vang' ? 'CHUẨN BỊ DỪNG!' : 'ĐANG CHẠY!';
    dat('tt1', tt1, (e, v) => e.textContent = v);
    dat('tt2', den.den === 'do' ? '0.0 m/s' : toc.toFixed(1) + ' m/s', (e, v) => e.textContent = v);
    hud();
    if (runs.every(R => R.xa >= DICH) || t >= TONG) finish();
  }

  // ---- vẽ ----
  let quayBupBe = Math.PI; // đèn xanh: búp bê quay lưng; đèn đỏ: quay mặt lại
  function veBe(i, dt) {
    const b = be[i], R = runs[i] || { xa: 0, pha: i * 2, lac: 0, nhan: { toc: 0 } }, phan = b.userData.phan;
    b.visible = i < n || state === 'choose';
    if (!b.visible) return;
    const dangChay = (state === 'play' && den.den !== 'do' && R.xa < DICH) || state === 'ready';
    const anMung = state === 'result' || state === 'choose' || (state === 'play' && R.xa >= DICH);
    if (dangChay && !paused) R.pha += dt * (state === 'ready' ? 7 : 2.2 + R.nhan.toc * 2.4);
    const v = state === 'result' || state === 'choose'
      ? { x: i ? 0.9 : -1.9, y: -3.62, s: 1.16 }
      : viTri(i, n, state === 'play' || state === 'dem' ? tienDo(R.xa) : 0);
    const nhay = anMung ? Math.abs(Math.sin(T * 5 + i * 1.7)) * .34 : dangChay ? Math.abs(Math.sin(R.pha)) * .13 : 0;
    R.lac *= Math.exp(-5 * dt);
    b.position.set(v.x, v.y + nhay * v.s, 0);
    b.scale.setScalar(v.s);
    b.rotation.y = anMung || state === 'ready' ? Math.sin(T * 2.2 + i) * .22 : Math.PI + Math.sin(R.pha) * (dangChay ? .07 : 0);
    b.rotation.z = Math.sin(T * 26) * .09 * R.lac;
    const swing = dangChay ? Math.sin(R.pha) : 0;
    phan.chanL.rotation.x = anMung ? -.25 : swing * .95;
    phan.chanR.rotation.x = anMung ? .25 : -swing * .95;
    phan.tayL.rotation.x = anMung ? -2.6 + Math.sin(T * 6 + i) * .35 : -swing * .85;
    phan.tayR.rotation.x = anMung ? -2.6 - Math.sin(T * 6 + i) * .35 : swing * .85;
    phan.tayL.rotation.z = anMung ? .5 : .12; phan.tayR.rotation.z = anMung ? -.5 : -.12;
    phan.dau.rotation.z = dangChay ? Math.sin(R.pha) * .06 : 0;
    return v;
  }
  function draw(dt) {
    phuNen();
    const vs = [veBe(0, dt), veBe(1, dt)];
    // búp bê quay lưng/mặt theo đèn, vẫy tay khi kết quả
    const dichQuay = state === 'play' && den.den === 'do' ? 0 : state === 'play' && den.den === 'vang' ? Math.PI * .45 : Math.PI;
    quayBupBe += (dichQuay - quayBupBe) * Math.min(1, dt * 5.5);
    bupBe.rotation.y = state === 'result' ? Math.sin(T * 1.6) * .18 : quayBupBe;
    const bp = bupBe.userData.phan;
    bp.tayR.rotation.z = state === 'result' ? -2.5 + Math.sin(T * 7) * .45 : -.16;
    bp.tayL.rotation.z = .16;
    bp.dau.rotation.z = state === 'play' && den.den === 'do' ? Math.sin(T * 2.4) * .045 : 0;
    cotDen.userData.quang.material.opacity = .75 + Math.sin(T * 6) * .25;
    // rương sao mở khi kết quả
    const nap = ruong.userData.nap, mo = state === 'result' ? -1.85 : 0;
    nap.rotation.x += (mo - nap.rotation.x) * Math.min(1, dt * 3.5);
    ruong.userData.saoTrong.visible = state === 'result';
    if (state === 'result' && Math.random() < dt * 1.6) phaoGiay(rnd(-2.4, 3.2), rnd(1.4, 3.2), 26);
    // bóng mờ dưới chân
    bongBatch.begin();
    vs.forEach((v, i) => { if (v && be[i].visible) bongBatch.put(v.x, v.y + .03, .05, 0, v.s * 1.15, v.s * .5, 1); });
    bongBatch.put(5.72, -1.16, -.5, 0, 1.5, .62, 1);
    bongBatch.put(2.16, -.76, -.35, 0, .95, .42, 1);
    bongBatch.end();
    // hạt: pháo giấy, sao, bụi chân (pool dùng lại)
    giayBatch.begin();
    for (let i = hat.length - 1; i >= 0; i--) {
      const p = hat[i]; p.l -= dt; if (p.l <= 0) { hat[i] = hat.at(-1); hat.pop(); continue; }
      p.vy -= 4.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
      giayBatch.put(p.x, p.y, p.z, p.a, Math.min(1, p.l), 1, 1, p.c, p.a * 1.3, p.a * .7);
    }
    giayBatch.end();
    saoBatch.begin();
    for (let i = saoBay.length - 1; i >= 0; i--) {
      const p = saoBay[i]; p.l -= dt; if (p.l <= 0) { saoBay[i] = saoBay.at(-1); saoBay.pop(); continue; }
      p.vy -= 3.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 5;
      saoBatch.put(p.x, p.y, p.z, p.a, Math.min(1, p.l * 1.6), 1.3, .45, VANG);
    }
    saoBatch.end();
    buiBatch.begin();
    for (let i = bui.length - 1; i >= 0; i--) {
      const p = bui[i]; p.l -= dt; if (p.l <= 0) { bui[i] = bui.at(-1); bui.pop(); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      buiBatch.put(p.x, p.y, p.z, 0, p.s * (1.6 - p.l), p.s * .6, 1);
    }
    buiBatch.end();
    cam.position.set(0, 0, 10); cam.lookAt(0, 0, 0);
    r.render(scene, cam);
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
    draw(paused ? 0 : dt);
  }
  choose(); await r.compileAsync?.(scene, cam).catch(() => {}); if (alive) raf = requestAnimationFrame(frame);
  const hide = () => { if (document.hidden) pause('tay'); }; document.addEventListener('visibilitychange', hide);
  return {
    get debug() {
      return {
        state, t, T, n, runs, ages, diem, den: den?.den, tap,
        calls: r.info.render.calls, tris: r.info.render.triangles,
        skip(s) { if (state === 'play') t = s ?? TONG - .3; else if (state === 'ready') tap = 99; }
      };
    },
    destroy() {
      alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); offPose(); Q.dispose();
      document.removeEventListener('visibilitychange', hide);
      removeEventListener('keydown', keydown); removeEventListener('keyup', keyup);
      audio.music(false); khung.classList.remove('ch11'); khung.style.removeProperty('--den');
      scene.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose?.(); o.material?.dispose?.(); o.isInstancedMesh && o.dispose(); });
      nenTex.dispose(); perf.note = '';
    }
  };
}
