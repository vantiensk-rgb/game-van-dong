// Né bóng tuyết (PDF số 10): bước trái/phải đổi làn né bóng tuyết, hứng sao và rương quà bí mật.
// 1 hoặc 2 bạn cùng phe, điểm đội chung, mức riêng từng bé, không thua, không mạng sống.
import * as THREE from 'three';
import { getRenderer, Batch, Quality } from '../../shared/kit3d.js';
import { Players, COLORS } from '../../shared/players.js';
import { MUC, TONG, QUA, NhanLan, SinhVat, BocQua, DiemBe, sideTuDo, dot, saoCuoi, P_CHAM, P_RA, pVe } from './level.js';
import { taoBe, taoRuong, taoQua, texBongTuyet, hinhBong, hinhSao, hinhGiay, hinhHat, hinhBongMo, phong, basic } from './models.js';
import { NEN } from './nen-nhung.js';

if (!document.getElementById('css12')) { const l = document.createElement('link'); l.id = 'css12'; l.rel = 'stylesheet'; l.href = new URL('./game.css', import.meta.url); document.head.append(l); }
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, k) => a + (b - a) * k;
const TEN = ['Xanh', 'Cam'];
const SAO = '<svg viewBox="-1 -1 2 2"><path d="M0-.95L.27-.33.9-.29.42.12.57.75 0 .41-.57.75-.42.12-.9-.29-.27-.33z" fill="#ffd23f" stroke="#e08a00" stroke-width=".1" stroke-linejoin="round"/></svg>';
// Hình học đường tuyết: mỗi bé 3 làn, làn xa thu hẹp về giữa làng, làn gần rộng ở chân bé
const tamLan = (i, n) => n === 1 ? 0 : i ? 4.05 : -4.05;
const buocLan = n => n === 1 ? 2.5 : 2.05;
const xGan = (i, n, lan) => tamLan(i, n) + lan * buocLan(n);
const xXa = (i, n, lan) => tamLan(i, n) * .42 + lan * .78;
// Lớp vẽ theo chiều sâu (máy quay ở z = 10, bé ở z = 0): vật lăn từ làng tới nên nằm
// PHÍA TRƯỚC bé, tức xa máy quay hơn bé. Để vật ở z âm thì thân bé luôn che vật khi
// chồng hình, vật không bao giờ đè qua thân; nhân tọa độ/cỡ với K = (10 - z)/10 để
// vị trí và độ to trên màn hình giữ nguyên như ở mặt phẳng z = 0 (vẫn to rõ trên TV).
// Làn tuyết và vệt tối nằm sau vật nữa, kẻo lớp trong suốt của làn nhuộm hồng lên bóng.
const Z_VAT = -1.1, K_VAT = (10 - Z_VAT) / 10;
const Z_LAN = -1.9, K_LAN = (10 - Z_LAN) / 10;
const Z_MO = -1.75, K_MO = (10 - Z_MO) / 10;
// p ở đây là tiến trình vẽ (pVe trong level.js): tới P_CHAM thì dừng chờ chấm, chấm
// xong vật né/trượt mới đi tiếp. Qua chân bé (p > 1) vật lăn thẳng xuống theo đúng
// cột làn của nó (không trôi chéo sang làn bên), chìm nhanh ra khỏi khung dưới và
// chỉ to thêm chút ít, nên không phình ra che bé ở làn kề.
const yDat = p => p <= 1 ? lerp(-.78, -4.02, Math.pow(clamp(p, 0, 1), 1.25)) : -4.02 - (p - 1) * 5.4;
const viTriVat = (i, n, lan, p) => {
  const q = clamp(p, 0, P_RA);
  return {
    x: lerp(xXa(i, n, lan), xGan(i, n, lan), Math.pow(Math.min(q, 1), 1.12)),
    y: yDat(q), s: q <= 1 ? lerp(.34, 1.22, Math.pow(q, 1.15)) : 1.22 + (q - 1) * .5
  };
};

export async function mount(app) {
  const { view, over, audio, pose, hand, store, perf } = app, khung = app.gl.parentNode; khung.classList.add('ch12');
  const r = getRenderer(app.gl), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 16 / 9, .1, 60), Q = new Quality(r, cam, 50);
  cam.position.set(0, 0, 10);
  scene.add(new THREE.HemisphereLight(0xdceaff, 0x8fb8e8, 2.1));
  const sun = new THREE.DirectionalLight(0xfff2d8, 1.5); sun.position.set(-4, 7, 8); scene.add(sun);

  // ---- nền tranh làng Giáng sinh: một mặt phẳng phủ kín khung (4:3 cắt giữa, không méo) ----
  const nenTex = new THREE.TextureLoader().load(NEN); nenTex.colorSpace = THREE.SRGBColorSpace;
  const nenMat = new THREE.MeshBasicMaterial({ map: nenTex }); nenMat.defines = { KHONG_CONG: 1 };
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), nenMat); nen.position.z = -2.5; scene.add(nen);
  function phuNen() {
    const dist = 12.5, visH = 2 * Math.tan(cam.fov * Math.PI / 360) * dist, visW = visH * cam.aspect;
    const k = Math.max(visW / 16, visH / 9) * 1.02; nen.scale.set(k, k, 1);
  }

  // ---- làn tuyết phát sáng ----
  const lanMesh = [];
  for (let i = 0; i < 2; i++) for (let lan = -1; lan <= 1; lan++) {
    const m = new THREE.Mesh(new THREE.BufferGeometry(),
      basic({ color: COLORS[i], transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }));
    m.position.z = Z_LAN; m.scale.set(K_LAN, K_LAN, 1); m.userData = { i, lan }; scene.add(m); lanMesh.push(m);
  }
  function dungLan() {
    for (const m of lanMesh) {
      const { i, lan } = m.userData;
      m.visible = i < n;
      const xa = xXa(i, n, lan), gan = xGan(i, n, lan), wXa = .36, wGan = buocLan(n) * .46;
      const pos = new Float32Array([
        xa - wXa, -.72, 0, xa + wXa, -.72, 0, gan + wGan, -4.38, 0,
        xa - wXa, -.72, 0, gan + wGan, -4.38, 0, gan - wGan, -4.38, 0
      ]);
      m.geometry.dispose(); m.geometry = new THREE.BufferGeometry();
      m.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    }
  }

  // ---- nhân vật, rương, quà ----
  const be = [taoBe(0), taoBe(1)]; be.forEach(b => scene.add(b));
  const ruongPool = Array.from({ length: 6 }, () => { const g = taoRuong(); g.visible = false; scene.add(g); return g; });
  const quaMesh = {}; for (const q of QUA) { const g = taoQua(q.id); g.visible = false; scene.add(g); quaMesh[q.id] = g; }
  let quaHien = null; // { id, t0, x, y } quà vừa bật ra khỏi rương
  const bongBatch = new Batch(scene, hinhBong(), phong({ map: texBongTuyet() }), 14);
  const saoBatch = new Batch(scene, hinhSao(), basic({ color: 0xffd23f }), 10);
  const moBatch = new Batch(scene, hinhBongMo(), basic({ color: 0x2a4a7a, transparent: true, opacity: .28, depthWrite: false }), 20);
  moBatch.mesh.position.z = Z_MO; moBatch.mesh.scale.set(K_MO, K_MO, 1); // vệt tối trên mặt tuyết, sau vật và sau bé
  const giayBatch = new Batch(scene, hinhGiay(), basic({ side: THREE.DoubleSide }), 170);
  const hatBatch = new Batch(scene, hinhHat(), basic({ color: 0xffffff, transparent: true, opacity: .92, depthWrite: false }), 240);
  const hat = [], tuyetNo = [], saoBay = [];
  const MAU_GIAY = ['#ff6f9f', '#ffa24d', '#ffd84d', '#5fdc8f', '#4fc0ff', '#a884ff'].map(c => new THREE.Color(c));
  const VANG = new THREE.Color('#ffe14d'), TRANG = new THREE.Color('#ffffff');
  const tuyetRoi = Array.from({ length: 80 }, () => ({ x: rnd(-8.2, 8.2), y: rnd(-4.6, 4.6), v: rnd(.35, .8), s: rnd(.35, .8), ph: rnd(0, 6) }));
  function phaoGiay(x, y, so = 60) {
    for (let i = 0; i < so && hat.length < 168; i++)
      hat.push({ x: x + rnd(-.3, .3), y, z: rnd(-.55, -.15), vx: rnd(-2.6, 2.6), vy: rnd(2.2, 5.2), l: rnd(1.1, 2.0), a: rnd(0, 6), w: rnd(-7, 7), c: MAU_GIAY[Math.random() * 6 | 0] });
  }
  function saoNo(x, y, so = 8) {
    for (let i = 0; i < so && saoBay.length < 26; i++)
      saoBay.push({ x, y, z: -.35, vx: rnd(-1.3, 1.3), vy: rnd(.9, 2.3), l: rnd(.7, 1.15), a: rnd(0, 6) });
  }
  function noTuyet(x, y, s = 1) { // tuyết tung tóe to khi chạm bóng
    for (let i = 0; i < 26 && tuyetNo.length < 150; i++)
      tuyetNo.push({ x, y, z: -.35, vx: rnd(-2.4, 2.4) * s, vy: rnd(.6, 3.4) * s, l: rnd(.55, 1.05), s: rnd(.7, 1.7) * s });
  }

  // ---- trạng thái ----
  let state = 'choose', n = store.get('12-nguoi', 1), P = null, t = 0, T = 0, last = performance.now(), raf, alive = true, timers = [];
  let diem = 0, dem = 0, tap = 0, paused = false, pausedBy = '', lostAt = 0, sampleAt = 0, rest = 0, noiLuc = -9, dotCu = 1, readyLuc = 0;
  const ages = store.get('12-muc', ['de', 'tb']).map(k => MUC[k] ? k : 'tb');
  const later = (f, ms) => { const id = setTimeout(() => alive && f(), ms); timers.push(id); return id; };
  const $ = s => view.querySelector(s), muc = i => MUC[ages[i]], live = () => state === 'play' && !paused;
  const noi = (c, ep) => { if (!ep && T - noiLuc < 2.6) return; noiLuc = T; audio.say(c); };
  let runs = [], vat = [], boc = new BocQua();
  const newRuns = () => {
    runs = Array.from({ length: n }, (_, i) => ({
      i, nhan: new NhanLan(), diemBe: new DiemBe(), sinh: new SinhVat(muc(i)),
      pha: rnd(0, 6), lac: 0, xCu: null, nghieng: 0, thayChan: false
    }));
    vat = []; boc = new BocQua(); quaHien = null;
    ruongPool.forEach(g => g.visible = false);
    Object.values(quaMesh).forEach(g => g.visible = false);
  };
  newRuns();
  app.colorOf = p => { const k = P?.list.findIndex(q => q.pose === p); return k >= 0 ? COLORS[k] : '#ffffff'; };

  function popup(x, y, html, cls = '') {
    const box = $('#pop'); if (!box || box.childElementCount > 7) return;
    const d = document.createElement('div'); d.className = 'bay ' + cls;
    d.style.left = clamp((x / 16.6 + .5) * 100, 8, 92) + '%'; d.style.top = clamp((.5 - y / 9.33) * 100, 14, 88) + '%'; d.innerHTML = html;
    box.append(d); later(() => d.remove(), 1250);
  }
  function banner(txt) {
    const b = $('#bn'); if (!b) return;
    b.textContent = txt; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  }

  // ---- nhận vị trí hông -> làn ----
  const offPose = pose.on((list, now) => {
    if (!P) return; P.update(list, pose.aspect, now);
    P.list.forEach((p, i) => {
      if (p.lastSeen !== now || !p.m) return;
      const gocX = p.base ? p.base.x : (n === 1 ? .5 : i ? .75 : .25) * pose.aspect;
      const than = p.base ? p.base.torso : p.m.torso;
      runs[i].side = sideTuDo(p.m, gocX, than);
      runs[i].thayChan = p.pose ? [13, 14, 15, 16].every(k => p.pose[k].s > 0.35 && p.pose[k].y < 0.985) : false;
    });
  });
  // Giả lập ?gialap: ←/→ (P1), A/D (P2) bước đổi làn qua người giả của shared/pose.js;
  // chạm nửa trái/phải màn hình cũng bước sang bên đó một lúc.
  view.addEventListener('pointerdown', e => {
    if (!app.fake || (state !== 'play' && state !== 'ready')) return;
    const r0 = app.gl.getBoundingClientRect(), trai = (e.clientX - r0.left) / r0.width < .5;
    const i = n === 1 ? 0 : trai ? 0 : 1;
    runs[i].sideGia = trai ? -0.85 : 0.85;
    later(() => runs[i].sideGia = 0, 650);
  });

  // ---- vật tới chỗ bé: chấm né / chạm / hứng ----
  // Vật đã dừng ở điểm chạm (P_CHAM, ngay phía trước chân bé) suốt lúc chờ ham; chấm
  // xong ghi v.ket để phần vẽ biết: 'cham' bóng vỡ tại chỗ, 'hung' sao biến mất/rương
  // mở tại chỗ, 'ne'/'truot' vật mới lăn tiếp qua bên cạnh ra khỏi khung dưới.
  function chamVat(v) {
    const R = runs[v.i], dungLan = R.nhan.lan === v.lan;
    const x = xGan(v.i, n, v.lan), vt = viTriVat(v.i, n, v.lan, P_CHAM);
    if (v.loai === 'bong') {
      if (dungLan) {
        v.ket = 'cham';
        R.diemBe.chamBong(); R.lac = 1;
        noTuyet(vt.x, vt.y + .5 * vt.s, 1.15); audio.sfx('vo');
        popup(x, -1.7, 'Tuyết tung tóe!<small>mất combo</small>', 'tuyet');
        noi('Ôi, tuyết tung tóe');
      } else {
        v.ket = 'ne';
        const d = R.diemBe.neDuoc(); diem += d;
        saoNo(vt.x, vt.y + .45, 4); audio.sfx('qua');
        popup(x, -2.2, `+${d}${R.diemBe.combo % 5 === 0 ? `<small>Combo ×${R.diemBe.combo}!</small>` : ''}`);
        if (R.diemBe.combo === 5) noi('Combo');
      }
    } else if (!dungLan) {
      v.ket = 'truot';
      return; // sao/rương lăn qua bên cạnh, không phạt
    } else if (v.loai === 'sao') {
      v.ket = 'hung';
      diem += R.diemBe.hungSao(); saoNo(vt.x, vt.y + .85 * vt.s, 10); audio.sfx('xu');
      popup(x, -1.9, '+50<small>Ngôi sao!</small>');
    } else { // rương quà bí mật bật mở ngay tại điểm chạm, quà bật lên phía trên rương
      v.ket = 'hung';
      diem += R.diemBe.moRuong();
      const qua = boc.mo();
      v.moLuc = t; quaHien = { id: qua.id, t0: T, x: vt.x, y: vt.y + 1.2, dir: n === 1 ? 1 : v.i ? -1 : 1 };
      saoNo(vt.x, vt.y + 1.15, 12); phaoGiay(vt.x, vt.y + 1.25, 30); audio.sfx('vang');
      popup(x, -1.35, `+100<small>${qua.ten}</small>`);
      noiLuc = T; audio.doc(['Mở được quà rồi', qua.cau]);
    }
    hud();
  }
  function tickVat(dt) {
    // sinh vật mới cho từng bé (luôn còn làn an toàn, xem level.js)
    for (const R of runs) {
      const cuaBe = vat.filter(v => v.i === R.i && !v.xet);
      for (const s of R.sinh.buoc(t, cuaBe)) {
        const v = { ...s, i: R.i, sinhLuc: t, di: s.toi - t, xet: false, ket: null, pv: 0, moLuc: 0, mesh: null };
        if (s.loai === 'ruong') {
          v.mesh = ruongPool.find(g => !g.visible) || null;
          if (v.mesh) { v.mesh.visible = true; v.mesh.userData.nap.rotation.x = 0; v.mesh.userData.hoi.visible = true; }
        }
        vat.push(v); cuaBe.push(v);
      }
    }
    for (let k = vat.length - 1; k >= 0; k--) {
      const v = vat[k], p = (t - v.sinhLuc) / v.di;
      v.p = p;
      if (!v.xet && t >= v.toi + muc(v.i).ham) { v.xet = true; chamVat(v); }
      // tiến trình vẽ: chưa chấm thì dừng ở điểm chạm; né/trượt mới lăn tiếp ra khung dưới,
      // chạm/hứng thì đứng yên tại điểm chạm (bóng/sao đã ẩn, rương mở nắp tại chỗ)
      v.pv = v.xet && (v.ket === 'ne' || v.ket === 'truot')
        ? pVe(p, t - (v.toi + muc(v.i).ham), v.di) : pVe(p);
      const xong = v.xet && ((v.ket === 'ne' || v.ket === 'truot')
        ? v.pv >= P_RA
        : t - v.toi > (v.loai === 'ruong' ? 1.15 : .45));
      if (xong) {
        if (v.mesh) v.mesh.visible = false;
        vat.splice(k, 1);
      }
    }
  }

  // ---- các màn hình ----
  const kid = c => `<g fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"><circle cx="0" cy="-34" r="10" fill="${c}"/><path d="M0-18V14M0-10l-24-14M0-10l24-14M0 14l-13 28M0 14l13 28"/></g>`;
  function choose() {
    state = 'choose'; P = null; app.cam('hide'); hand.enabled = true; audio.music(true, 0, 'menu'); over.innerHTML = ''; newRuns(); pose.setPlayers(2); dungLan();
    view.innerHTML = `<div class="nb scr col"><button class="btn alt back" id="bk" data-hand>← Menu</button><h1 class="title">Mấy bạn chơi?</h1><div class="two">
      <button class="pick" data-n="1" data-hand><svg viewBox="-40 -50 80 100">${kid(COLORS[0])}</svg>1 bạn</button>
      <button class="pick" data-n="2" data-hand><svg viewBox="-75 -50 150 100"><g transform="translate(-35)">${kid(COLORS[0])}</g><g transform="translate(35)">${kid(COLORS[1])}</g></svg>2 bạn</button></div></div>`;
    $('#bk').onclick = app.menu;
    view.querySelectorAll('.pick').forEach(b => b.onclick = () => { n = +b.dataset.n; store.set('12-nguoi', n); ready(); });
  }
  function ready() {
    state = 'ready'; over.innerHTML = ''; hand.enabled = false; pose.setPlayers(n); P = new Players(n); newRuns(); tap = 0; readyLuc = T; dungLan();
    app.cam(pose.cameraOn ? 'big' : 'hide'); audio.music(true, 0, 'menu');
    const canTap = n === 1 ? 3 : 5;
    const dr = () => {
      view.innerHTML = `<div class="nb scr ready"><button class="btn alt back" id="bk">← Menu</button><h1 class="title tieu">Bước sang trái, sang phải nào!</h1>
        <div class="slots ${pose.cameraOn ? '' : 'nocam'}">${runs.map((_, i) => `<div style="--c:${COLORS[i]}"><b class="f" id="s${i}">Đang chờ…</b></div>`).join('')}</div>
        <div class="tap f" id="tap">Tập bước đổi làn: 0 / ${canTap}</div>
        <div class="goiy f">Rương quà bí mật — hứng để mở quà bất ngờ!</div>
        ${runs.map((_, i) => `<div class="the ${n === 1 ? 'mot' : i ? 'r' : 'l'}" style="--c:${COLORS[i]}"><h3>${n === 1 ? 'Mức chơi' : 'Bạn ' + TEN[i]}</h3><div class="muc">${Object.keys(MUC).map(k => `<button class="${k === ages[i] ? 'on' : ''}" data-i="${i}" data-k="${k}">${MUC[k].ten}</button>`).join('')}</div></div>`).join('')}
        <div id="pop"></div></div>`;
      $('#bk').onclick = app.menu;
      view.querySelectorAll('.muc button').forEach(b => b.onclick = () => { ages[+b.dataset.i] = b.dataset.k; store.set('12-muc', ages); audio.sfx('chon'); dr(); });
    };
    dr(); noi('Bước sang bên nào', true);
    if (n === 2) later(() => state === 'ready' && noi('Mỗi bạn đứng một bên, đứng xa nhau nhé', true), 1900);
  }
  function tickReady(now, dt) {
    let du = true;
    P.list.forEach((p, i) => {
      const s = $('#s' + i); let m = 'Bước sang bên nào!';
      if (!p.seen(now)) { m = n === 2 ? (i ? 'Bạn bên phải đâu?' : 'Bạn bên trái đâu?') : 'Con đứng đâu rồi?'; du = false; }
      else if (p.tooClose) { m = 'Lùi lại một chút'; du = false; }
      else if (p.tooFar) { m = 'Lại gần hơn chút'; du = false; }
      if (s && s.textContent !== m) s.textContent = m;
    });
    tap = runs.reduce((s, R) => s + R.nhan.doi, 0);
    const canTap = n === 1 ? 3 : 5, e = $('#tap');
    if (e) { const txt = `Tập bước đổi làn: ${Math.min(tap, canTap)} / ${canTap}`; if (e.textContent !== txt) e.textContent = txt; }
    // tập đủ bước, hoặc đứng yên chờ quá lâu (bé chưa quen) thì vẫn vào chơi
    if ((tap >= canTap || T - readyLuc > 14) && (du || !pose.cameraOn)) batDauDem();
  }
  function batDauDem() {
    state = 'dem'; dem = 3.0;
    P.list.forEach(p => p.calibrate(performance.now())); // khóa đúng từng bé + mốc đứng giữa từ lúc đếm ngược
    runs.forEach(R => R.nhan.reset());
    app.cam(pose.cameraOn ? 'small' : 'hide');
    view.innerHTML = `<div class="nb scr col"><h1 class="title tieu2">Chuẩn bị…</h1><div class="demso" id="demso">3</div><div id="pop"></div></div>`;
  }
  function batDau() {
    state = 'play'; t = 0; diem = 0; paused = false; lostAt = 0; dotCu = 1; newRuns();
    for (const k in cu) delete cu[k];
    perf.startLog(() => live() ? t : null);
    view.innerHTML = `<div class="nb hud f">
      <div class="banner" id="bn">NÉ BÓNG TUYẾT!</div>
      <div class="chip">ĐIỂM ĐỘI <b id="diem">0</b></div>
      <div class="bang"><div>Thời gian: <b id="gio">1:15</b></div>
        <div>Đợt: <b id="dot">1</b></div><div>Sao: <b id="sao">0</b> · Rương: <b id="ruong">0</b></div></div>
      ${runs.map((_, i) => `<div class="combo ${n === 1 ? 'mot' : i ? 'r' : 'l'}" id="cb${i}" style="background:${COLORS[i]}">Combo ×0</div>`).join('')}
      <div class="miss" id="miss" hidden></div><div id="pop"></div>
      <button class="pause" id="ps" aria-label="Tạm dừng">⏸</button></div>`;
    $('#ps').onclick = () => pause('tay');
    audio.music(true, 0, 'chay'); audio.sfx('di'); noi('Né bóng tuyết nào', true); hud();
  }
  const cu = {}; const dat = (id, v, f) => { if (cu[id] === v) return; cu[id] = v; const e = $('#' + id); if (e) f(e, v); };
  function hud() {
    if (state !== 'play') return;
    dat('diem', diem, (e, v) => e.textContent = v.toLocaleString('vi-VN'));
    dat('sao', runs.reduce((s, R) => s + R.diemBe.sao, 0), (e, v) => e.textContent = v);
    dat('ruong', runs.reduce((s, R) => s + R.diemBe.ruong, 0), (e, v) => e.textContent = v);
    runs.forEach((R, i) => dat('cb' + i, R.diemBe.combo, (e, v) => e.textContent = `Combo ×${v}`));
  }
  function pause(by) {
    if (!live()) return; paused = true; pausedBy = by; const m = $('#miss'); if (m) m.hidden = true;
    audio.music(false); hand.enabled = by === 'tay';
    over.innerHTML = `<div class="nb scr col shade" style="z-index:20"><h1 class="title">${by === 'tay' ? 'Tạm dừng' : 'Các con đâu rồi?'}</h1>${by === 'tay' ? '' : '<div class="rest f">Đứng lại trước iPad để chơi tiếp</div>'}<div class="two"><button class="btn" id="go" ${by === 'tay' ? 'data-hand' : ''}>▶ Chơi tiếp</button><button class="btn alt" id="mn2">Về menu</button></div></div>`;
    over.querySelector('#go').onclick = resume; over.querySelector('#mn2').onclick = app.menu;
  }
  function resume() { paused = false; over.innerHTML = ''; hand.enabled = false; lostAt = 0; audio.music(true, dot(t).so - 1, 'chay'); }
  function finish() {
    state = 'result';
    audio.music(false); audio.sfx('het'); audio.sfx('votay');
    for (let i = 0; i < 3; i++) { later(() => audio.sfx('rit'), i * 650); later(() => { audio.sfx('phao'); phaoGiay(rnd(-4, 1), rnd(1.6, 3), 46); }, i * 650 + 400); }
    hand.enabled = true; app.cam('hide'); rest = 10;
    vat.forEach(v => { if (v.mesh) v.mesh.visible = false; }); vat = []; quaHien = null;
    const key = `12-diem-${n}`, best = store.get(key, 0), moi = diem > best && diem > 0;
    if (moi) store.set(key, diem);
    const tongSao = runs.reduce((s, R) => s + R.diemBe.sao, 0), tongRuong = runs.reduce((s, R) => s + R.diemBe.ruong, 0);
    const quaTen = boc.daMo.map(id => QUA.find(q => q.id === id).ten.replace('!', '')).join(', ') || 'chưa mở được quà';
    app.lastResult = `Game 12 Né bóng tuyết, ${n} người cùng phe, ${t.toFixed(0)} giây\nĐiểm đội: ${diem}, sao ${tongSao}, rương đã mở ${tongRuong} (${quaTen})` +
      runs.map(R => `\nP${R.i + 1} (mức ${muc(R.i).ten}): né ${R.diemBe.ne}, chạm bóng ${R.diemBe.cham}, sao ${R.diemBe.sao}, rương ${R.diemBe.ruong}, combo cao nhất ×${R.diemBe.cao}`).join('');
    const ke = QUA.map(q => boc.daMo.includes(q.id)
      ? `<div class="o">${q.ten.replace('!', '')}</div>`
      : `<div class="o chua">Bí mật…</div>`).join('');
    view.innerHTML = `<div class="nb scr end"><h1 class="title tieu">${n === 1 ? 'Giỏi quá!' : 'Hai bạn giỏi quá!'}</h1>
      <div class="kq"><div class="sao3">${SAO.repeat(saoCuoi(diem, n))}${SAO.repeat(3 - saoCuoi(diem, n)).replaceAll('#ffd23f', '#d8d2f2')}</div>
      <div class="so">${diem.toLocaleString('vi-VN')}</div><div class="nhan">điểm của đội</div>
      <ul><li>Ngôi sao: ${tongSao}</li><li>Rương đã mở: ${tongRuong}</li></ul>
      <div class="ke"><h4>Bộ sưu tập quà</h4><div class="hang">${ke}</div></div>
      <span class="vm">${moi ? 'Kỷ lục mới!' : `Kỷ lục: ${Math.max(best, diem).toLocaleString('vi-VN')}`}</span></div>
      <div class="rest f" id="rs"></div>
      <div class="nut2"><button class="btn" id="ag" data-hand disabled>Chơi lại</button><button class="btn alt" id="mn3" data-hand>Menu</button></div><div id="pop"></div></div>`;
    $('#ag').onclick = ready; $('#mn3').onclick = app.menu;
    noi(n === 2 ? 'Hai bạn giỏi quá' : 'Giỏi quá', true);
    later(() => state === 'result' && noi('Nghỉ uống nước nhé', true), 3000);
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
    const d = dot(t);
    if (d.so !== dotCu) {
      dotCu = d.so; banner(d.so === 2 ? 'NHANH HƠN NÀO!' : 'ĐỢT CUỐI, CỐ LÊN!');
      audio.music(true, d.so - 1, 'chay'); noi('Bước sang bên nào', true);
      later(() => state === 'play' && banner('NÉ BÓNG TUYẾT!'), 2600);
    }
    tickVat(dt);
    const con = Math.max(0, TONG - t);
    dat('gio', Math.ceil(con), (e, v) => e.textContent = `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`);
    dat('dot', d.so, (e, v) => e.textContent = v);
    hud();
    if (t >= TONG) finish();
  }

  // ---- vẽ ----
  function veBe(i, dt) {
    const b = be[i], R = runs[i];
    b.visible = i < n || state === 'choose';
    if (!b.visible || !R) return null;
    const anMung = state === 'result' || state === 'choose';
    const ketQua = state === 'result';
    // kết quả: hai bé to, đứng cao ở vùng trái-giữa (thẻ điểm + nút ở phải), mặt không bị che;
    // vị trí theo bề rộng khung nhìn để khổ 4:3 cũng không tràn
    const visW = 9.33 * cam.aspect;
    const x = ketQua ? -visW * .215 + (n === 1 ? 0 : (i ? 1 : -1) * clamp(visW * .087, 1.15, 1.5))
      : anMung ? (i ? -.6 : -3.1) : tamLan(i, n) + R.nhan.x * buocLan(n);
    const yDatBe = ketQua ? -2.70 : -4.02;
    const dangBuoc = Math.abs(R.nhan.lan - R.nhan.x) > .06;
    if (!paused) R.pha += dt * (dangBuoc ? 11 : 5);
    const nhun = anMung ? Math.abs(Math.sin(T * 5 + i * 1.7)) * .32 : Math.abs(Math.sin(R.pha)) * (dangBuoc ? .11 : .045);
    R.lac *= Math.exp(-5 * dt);
    const vx = R.xCu == null || dt <= 0 ? 0 : (x - R.xCu) / dt; R.xCu = x;
    R.nghieng += (clamp(-vx * .045, -.24, .24) - R.nghieng) * Math.min(1, dt * 8);
    b.position.set(x, yDatBe + nhun, 0);
    b.scale.setScalar(ketQua ? 1.2 : 1.08);
    b.rotation.y = anMung ? Math.sin(T * 2.2 + i) * .2 : Math.PI + clamp(vx * .05, -.3, .3);
    b.rotation.z = R.nghieng + Math.sin(T * 26) * .09 * R.lac;
    const phan = b.userData.phan, swing = dangBuoc ? Math.sin(R.pha) : Math.sin(R.pha) * .25;
    phan.chanL.rotation.x = anMung ? -.25 : swing * .8;
    phan.chanR.rotation.x = anMung ? .25 : -swing * .8;
    phan.tayL.rotation.x = anMung ? -2.95 + Math.sin(T * 6 + i) * .3 : -swing * .7;
    phan.tayR.rotation.x = anMung ? -2.95 - Math.sin(T * 6 + i) * .3 : swing * .7;
    const dang = anMung ? .85 : .62 + Math.abs(R.nghieng) * 1.6;   // dang tay giữ thăng bằng khi bước
    phan.tayL.rotation.z = dang; phan.tayR.rotation.z = -dang;
    phan.dau.rotation.z = dangBuoc ? Math.sin(R.pha) * .07 : 0;
    return { x, y: yDatBe };
  }
  function draw(dt) {
    phuNen();
    const vs = [veBe(0, dt), veBe(1, dt)];
    // làn: làn nguy hiểm sáng hồng (theo mức từng bé), làn bé đang đứng sáng màu của bé
    for (const m of lanMesh) {
      m.visible = m.userData.i < n && state !== 'result'; // kết quả: tắt làn, sân tuyết sạch + bớt lần vẽ
      if (!m.visible) continue;
      const { i, lan } = m.userData;
      const nguy = vat.some(v => v.i === i && v.loai === 'bong' && v.lan === lan && !v.xet && v.p >= muc(i).canh);
      const dangDung = runs[i] && runs[i].nhan.lan === lan && (state === 'play' || state === 'ready');
      m.material.color.set(nguy ? '#ff4d7e' : COLORS[i]);
      m.material.opacity = nguy ? .42 + Math.sin(T * 9) * .18 : dangDung ? .34 : .15;
    }
    // vật đang tới
    bongBatch.begin(); saoBatch.begin(); moBatch.begin();
    vs.forEach((v, i) => { if (v && be[i].visible) moBatch.put(v.x, v.y + .04, .05, 0, 1.25, .55, 1); });
    for (const v of vat) {
      const pv = v.pv ?? 0, vt = viTriVat(v.i, n, v.lan, pv);
      if (v.loai === 'bong') {
        if (v.ket !== 'cham') { // chạm là vỡ thành tuyết tại điểm chạm, không hiện lại nữa
          bongBatch.put(vt.x * K_VAT, (vt.y + .5 * vt.s) * K_VAT, Z_VAT, 0, vt.s * K_VAT, vt.s * K_VAT, vt.s * K_VAT, null, -pv * 9, 0);
          moBatch.put(vt.x, vt.y + .04, .02, 0, vt.s * 1.05, vt.s * .42, 1);
        }
      } else if (v.loai === 'sao') {
        if (v.ket !== 'hung') { // hứng được là biến mất tại điểm chạm; trượt thì lăn qua bên cạnh
          saoBatch.put(vt.x * K_VAT, (vt.y + .85 * vt.s + Math.sin(T * 4 + v.toi) * .07) * K_VAT, Z_VAT, Math.sin(T * 3 + v.toi) * .5, vt.s * K_VAT, vt.s * K_VAT, vt.s * K_VAT, VANG);
          moBatch.put(vt.x, vt.y + .04, .02, 0, vt.s * .7, vt.s * .3, 1);
        }
      } else if (v.mesh) {
        const mo = v.moLuc ? clamp((t - v.moLuc) / .35, 0, 1) : 0;
        v.mesh.position.set(vt.x * K_VAT, vt.y * K_VAT, Z_VAT);
        v.mesh.scale.setScalar(vt.s * K_VAT * (v.moLuc ? 1 + Math.sin(mo * Math.PI) * .18 : 1 + Math.sin(T * 5 + v.toi) * .03));
        v.mesh.rotation.y = Math.sin(T * 2.2 + v.toi) * .12;
        v.mesh.userData.nap.rotation.x = -1.9 * mo;
        v.mesh.userData.hoi.visible = !v.moLuc;
        v.mesh.userData.hoi.scale.setScalar(1 + Math.sin(T * 6 + v.toi) * .1);
        moBatch.put(vt.x, vt.y + .04, .02, 0, vt.s * 1.1, vt.s * .45, 1);
      }
    }
    bongBatch.end(); saoBatch.end(); moBatch.end();
    // quà vừa bật ra: phóng to, xoay, lơ lửng rồi mờ dần (ẩn sau 1,7 giây)
    if (quaHien && state === 'play') {
      const g = quaMesh[quaHien.id], k = (T - quaHien.t0) / 1.7;
      if (k >= 1) { g.visible = false; quaHien = null; }
      else {
        g.visible = true;
        const pop = k < .22 ? .3 + (k / .22) * .95 : 1.25 - (k - .22) * .25;
        // quà bật từ rương ở phía trước bé (lớp sau bé như rương), tung lên và lệch
        // sang phía giữa sân, cạnh đầu bé: thấy rõ món quà mà không che thân bé
        const lech = quaHien.dir * 1.18 * Math.sin(Math.min(k * 1.7, 1) * Math.PI / 2);
        g.position.set((quaHien.x + lech) * K_VAT, (quaHien.y + Math.sin(k * Math.PI) * 1.0) * K_VAT, Z_VAT);
        g.scale.setScalar(pop * K_VAT);
        g.rotation.y = Math.sin(T * 3.2) * .45;
      }
    }
    // màn kết quả: kệ quà 3D trọn trong khung dưới chân hai bé (vùng trái-giữa),
    // món chưa mở là rương đóng dấu ?; khoảng cách món co theo khổ 4:3
    if (state === 'result') {
      const visW = 9.33 * cam.aspect, tamKe = -visW * .215, cach = clamp(visW * .064, .82, 1.08);
      QUA.forEach((q, k) => {
        const x = tamKe + (k - 2.5) * cach;
        if (boc.daMo.includes(q.id)) {
          const g = quaMesh[q.id]; g.visible = true;
          g.position.set(x, -3.88 + Math.abs(Math.sin(T * 3 + k)) * .08, .3);
          g.scale.setScalar(.74); g.rotation.y = Math.sin(T * 1.8 + k * 1.3) * .4;
        } else {
          quaMesh[q.id].visible = false;
          const g = ruongPool[k % ruongPool.length];
          if (k < ruongPool.length) {
            g.visible = true; g.position.set(x, -3.88, .3); g.scale.setScalar(.66);
            g.rotation.y = Math.sin(T * 1.6 + k) * .15;
            g.userData.nap.rotation.x = 0; g.userData.hoi.visible = true;
          }
        }
      });
      if (Math.random() < dt * 1.6) phaoGiay(tamKe + rnd(-2.2, 2.2), rnd(1.4, 3.2), 26);
    }
    // hạt: pháo giấy, sao lấp lánh, tuyết tung, tuyết rơi (pool dùng lại, 2 lần vẽ)
    giayBatch.begin();
    for (let i = hat.length - 1; i >= 0; i--) {
      const p = hat[i]; p.l -= dt; if (p.l <= 0) { hat[i] = hat.at(-1); hat.pop(); continue; }
      p.vy -= 4.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
      giayBatch.put(p.x, p.y, p.z, p.a, Math.min(1, p.l), 1, 1, p.c, p.a * 1.3, p.a * .7);
    }
    giayBatch.end();
    hatBatch.begin();
    for (const s of tuyetRoi) {
      s.y -= s.v * dt; s.x += Math.sin(T * 1.4 + s.ph) * dt * .35;
      if (s.y < -4.7) { s.y = 4.7; s.x = rnd(-8.2, 8.2); }
      hatBatch.put(s.x, s.y, -.4, 0, s.s, s.s, s.s, TRANG);
    }
    for (let i = tuyetNo.length - 1; i >= 0; i--) {
      const p = tuyetNo[i]; p.l -= dt; if (p.l <= 0) { tuyetNo[i] = tuyetNo.at(-1); tuyetNo.pop(); continue; }
      p.vy -= 5.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      hatBatch.put(p.x, p.y, p.z, 0, p.s * Math.min(1, p.l * 1.8), p.s, p.s, TRANG);
    }
    for (let i = saoBay.length - 1; i >= 0; i--) {
      const p = saoBay[i]; p.l -= dt; if (p.l <= 0) { saoBay[i] = saoBay.at(-1); saoBay.pop(); continue; }
      p.vy -= 3.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      hatBatch.put(p.x, p.y, p.z, 0, Math.min(1, p.l * 1.6) * 1.15, 1.15, 1.15, VANG);
    }
    hatBatch.end();
    cam.position.set(0, 0, 10); cam.lookAt(0, 0, 0);
    r.render(scene, cam);
  }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (Q.bo(now, !(state === 'play' && !paused))) return;
    const raw = (now - last) / 1000, dt = Math.min(.1, Math.max(0, raw)); last = now; Q.frame(raw); T += dt;
    // cập nhật làn từ hông mỗi khung vẽ (AI chạy riêng, vòng vẽ chỉ đọc số đo mới nhất)
    if ((state === 'play' || state === 'ready' || state === 'dem') && !paused)
      runs.forEach(R => R.nhan.feed(R.sideGia || R.side || 0, dt));
    if (state === 'play') tickLive(dt, now);
    else if (state === 'ready') tickReady(now, dt);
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
        state, t, T, n, ages, diem, tap,
        runs: runs.map(R => ({ i: R.i, lan: R.nhan.lan, x: R.nhan.x, combo: R.diemBe.combo, ne: R.diemBe.ne, cham: R.diemBe.cham, sao: R.diemBe.sao, ruong: R.diemBe.ruong })),
        vat: vat.map(v => ({ i: v.i, loai: v.loai, lan: v.lan, p: v.p ?? 0, pv: v.pv ?? 0, ket: v.ket, toi: v.toi })),
        quaDaMo: [...boc.daMo],
        calls: r.info.render.calls, tris: r.info.render.triangles,
        skip(s) { if (state === 'play') t = s ?? TONG - .3; else if (state === 'ready') { tap = 99; readyLuc = T - 99; } }
      };
    },
    destroy() {
      alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); offPose(); Q.dispose();
      document.removeEventListener('visibilitychange', hide);
      audio.music(false); khung.classList.remove('ch12');
      scene.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose?.(); o.material?.dispose?.(); o.isInstancedMesh && o.dispose(); });
      nenTex.dispose(); perf.note = '';
    }
  };
}
