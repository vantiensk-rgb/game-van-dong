// Học tiếng Anh: chọn chủ đề, rồi Chọn đáp án (nghe tiếng Việt, chọn từ tiếng Anh) hoặc Xếp chữ (nghe tiếng Anh, chạm chữ cái theo thứ tự).
import * as THREE from 'three';
import { getRenderer, Batch, Quality } from '../../shared/kit3d.js';
import { Players, COLORS } from '../../shared/players.js';
import { TayChon } from '../../shared/tay-chon.js';
import { CHU_DE, MAU_TU } from './tu-vung.js';
import { MUC, KIEU, LUOT, NHAC, NHAY, tienDo, soThuoc, ghiTienDo, BoCau, saoLuot } from './luat.js';
import { vuon, buc, CON, sonSvg, sonVe, hoiVe } from './models.js';

const taiCss = document.getElementById('css08') ? null : new Promise(f => { const l = document.createElement('link'); l.id = 'css08'; l.rel = 'stylesheet'; l.href = new URL('./game.css', import.meta.url); l.onload = l.onerror = f; document.head.append(l); });
const U = f => new URL(f, import.meta.url).href, rnd = (a, b) => a + Math.random() * (b - a), HOA = t => t.en.toUpperCase(), TEN = ['Xanh', 'Cam'], ABC = 'abcdefghijklmnopqrstuvwxyz';
const SAO = '<svg class="s" viewBox="0 0 48 46"><path d="M24 2l6.6 13.6 15 2.1-10.9 10.5 2.6 14.9L24 36l-13.3 7.1 2.6-14.9L2.4 17.7l15-2.1z" fill="#ffc21f" stroke="#e09600" stroke-width="3" stroke-linejoin="round"/></svg>';
const LOA = '<svg viewBox="0 0 50 40"><path d="M3 14h9L24 4v32L12 26H3z" fill="currentColor"/><path d="M31 13q5 7 0 14M38 7q10 13 0 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
const MAU_O = ['#2ec4ff', '#ff6f9f', '#a879ff', '#ff8a2b'], MAU_CHU = ['#ff6f9f', '#2ec4ff', '#ff8a2b', '#a879ff', '#22b86a', '#ff4d6d', '#3f7bff', '#d154c9'];
// Chỗ đặt ô đáp án và chữ cái, tính theo phần của vùng mỗi bé
const CHO_O = { 2: [[.2, .45], [.8, .45]], 3: [[.19, .45], [.5, .22], [.81, .45]], 4: [[.19, .34], [.81, .34], [.19, .6], [.81, .6]] }, CHO_CHU = [[.27, .42], [.73, .42], [.1, .42], [.9, .42], [.27, .61], [.73, .61], [.1, .61], [.9, .61]];
const hinhTu = t => `<span class="ht">${MAU_TU[t.en] ? sonSvg(MAU_TU[t.en]) : `<img src="${U(`./hinh/${t.en}.webp`)}" alt="">`}</span>`;
const BIA = { // hình thẻ chủ đề vẽ sẵn
  'mau-sac': `<svg viewBox="0 0 120 80">${[['#f5333f', 4, 4], ['#ffd21f', 42, 0], ['#1f7bff', 78, 6], ['#22b455', 22, 38], ['#8b46e0', 60, 38]].map(([c, x, y]) => `<g transform="translate(${x} ${y}) scale(.4)">${sonSvg(c).replace(/<\/?svg[^>]*>/g, '')}</g>`).join('')}</svg>`,
  'xe-co': '<svg viewBox="0 0 120 80"><path d="M10 54V40q0-6 7-7l14-3 12-14q3-4 9-4h22q6 0 10 4l12 14 10 3q6 2 6 8v13z" fill="#ff4d6d"/><path d="M42 30l9-11h10v11zM66 19h10l10 11H66z" fill="#d6f5ff"/><circle cx="34" cy="55" r="12" fill="#2a2257"/><circle cx="88" cy="55" r="12" fill="#2a2257"/><circle cx="34" cy="55" r="5" fill="#fff"/><circle cx="88" cy="55" r="5" fill="#fff"/></svg>',
  'nghe-nghiep': '<svg viewBox="0 0 120 80"><circle cx="60" cy="40" r="17" fill="#f2bd94"/><path d="M30 78q2-22 30-22t30 22z" fill="#2ec4ff"/><path d="M40 33q0-23 20-23t20 23z" fill="#ffd23f"/><rect x="34" y="30" width="52" height="6" rx="3" fill="#e0a100"/><circle cx="54" cy="43" r="2.4" fill="#2a2257"/><circle cx="66" cy="43" r="2.4" fill="#2a2257"/></svg>',
  'co-the': '<svg viewBox="0 0 120 80"><g fill="none" stroke="#f2a878" stroke-width="11" stroke-linecap="round"><path d="M60 44V18M48 45L44 22M72 45L78 24M38 52L30 34M81 56L94 46"/></g><rect x="38" y="40" width="44" height="36" rx="16" fill="#f2a878"/></svg>',
  'do-dung': '<svg viewBox="0 0 120 80"><path d="M46 6h28l12 30H34z" fill="#ffd23f"/><path d="M60 36v30" stroke="#8a5230" stroke-width="6"/><rect x="42" y="66" width="36" height="8" rx="4" fill="#8a5230"/></svg>'
};

export async function mount(app) {
  const { view, over, audio, pose, hand, store, perf, stage } = app;
  const r = getRenderer(app.gl), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 16 / 9, .1, 120), Q = new Quality(r, cam, 32); cam.position.set(0, 2.3, 9); cam.lookAt(0, 1.75, 0);
  const flat = m => { m.defines = { ...m.defines, KHONG_CONG: 1 }; return m; }, basic = o => flat(new THREE.MeshBasicMaterial(o)), bo = []; // bo: ảnh cần xóa khi thoát
  const anh = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; bo.push(t); return t; };
  { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#3db5ff'); q.addColorStop(.62, '#d6f5ff'); g.fillStyle = q; g.fillRect(0, 0, 4, 256); scene.background = anh(c); }
  scene.add(new THREE.HemisphereLight(0xffffff, 0xbfe0a0, 2)); const nang = new THREE.DirectionalLight(0xfff2da, 2); nang.position.set(-3, 6, 7); scene.add(nang);
  const shiny = flat(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 40, specular: 0x333333 })); scene.add(new THREE.Mesh(vuon(), flat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))));
  const bongC = document.createElement('canvas'); bongC.width = bongC.height = 64; { const g = bongC.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, '#12401c'); q.addColorStop(1, '#12401c00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const B = { bong: new Batch(scene, new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), basic({ map: anh(bongC), transparent: true, opacity: .5, depthWrite: false }), 6), giay: new Batch(scene, new THREE.BoxGeometry(.13, .13, .02), basic({}), 120) };
  const gB = buc(), bucs = [0, 1].map(() => { const m = new THREE.Mesh(gB, shiny); scene.add(m); return m; });
  const gH = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), hinh = [0, 1].map(() => { const m = new THREE.Mesh(gH, basic({ transparent: true, alphaTest: .02 })); m.visible = false; m.renderOrder = 3; scene.add(m); return m; });
  const ban = ['meo', 'vit'].map(k => { const g = new THREE.Group(), a = new THREE.Mesh(CON[k](false), shiny), b = new THREE.Mesh(CON[k](true), shiny); b.visible = false; g.add(a, b); scene.add(g); return { g, a, b }; });
  const RB = ['#ff6f9f', '#ffa24d', '#ffd84d', '#5fdc8f', '#4fc0ff', '#a884ff'].map(c => new THREE.Color(c)), parts = [];
  const burst = (x, y, z, m, v) => { for (let i = 0; i < m && parts.length < 118; i++) parts.push({ x: x + rnd(-.4, .4), y: y + rnd(-.2, .3), z, vx: rnd(-v, v), vy: rnd(v * .4, v * 1.6), a: rnd(0, 6), l: rnd(.7, 1.3), c: RB[Math.random() * 6 | 0] }); };

  // ---- trạng thái ----
  let state = 'chude', n = store.get('08-nguoi', 1) === 2 ? 2 : 1, cd = null, kieu = 'chon', P = null, runs = [], tay = [], t = 0, last = performance.now(), raf, alive = true, timers = [], paused = false, pausedBy = '', lostAt = 0, sampleAt = 0, rest = 0, vui = 0, nap = null, napLuc = 0, hang = [], ranh = 0, demNhay = 0, W = 1, H = 1, vach = -1;
  const muc = store.get('08-muc', ['tb', 'tb']).map(k => MUC[k] ? k : 'tb'), later = (f, ms) => { const id = setTimeout(() => alive && f(), ms); timers.push(id); }, $ = s => view.querySelector(s), M = i => MUC[muc[i]], live = () => state === 'play' && !paused;
  const tien = c => tienDo(c, store.get('08-tien', {})[c.id]), luuTien = (c, v) => store.set('08-tien', { ...store.get('08-tien', {}), [c.id]: v }), tam = i => n === 1 ? 0 : i ? 2.3 : -2.3;
  app.colorOf = p => { const k = P?.list.findIndex(q => q.pose === p); return k >= 0 ? COLORS[k] : '#ffffff'; };
  const offPose = pose.on((list, now) => { if (!P) return; P.update(list, pose.aspect, now); if (live()) P.list.forEach((p, i) => { if (p.lastSeen === now) tay[i]?.feed(p.pose, pose.aspect, now); }); });

  // ---- tiếng: đọc lần lượt, không chồng; câu hết hạn thì bỏ. gap: bỏ câu đang chờ của bé đó, chơi 1 bạn thì cắt luôn câu đang đọc ----
  const noi = (ds, con = () => true, R = null, gap = false) => { if (gap) { hang = hang.filter(h => h.R !== R); if (n === 1) ranh = 0; } hang.push({ ds, con, R }); };
  function tiengTick(now) {
    while (now >= ranh && hang.length) { const h = hang.shift(); if (!h.con()) continue; ranh = now + audio.doc(h.ds) * 1000 + 130; if (h.R) { const e = $('#h' + h.R.i); e.classList.remove('noi'); void e.offsetWidth; e.classList.add('noi'); } }
  }

  // ---- nạp giọng và hình của chủ đề ----
  const tex = new Map(), texHoi = anh(hoiVe());
  function napChuDe() {
    const td = tien(cd), viec = cd.nhom.flat().flatMap(q => [audio.nap('en-' + q.en, U(`./giong/en-${q.en}.wav`)), audio.nap('vi-' + q.en, U(`./giong/vi-${q.en}.wav`))]);
    if (kieu === 'xep') for (const c of ABC) viec.push(audio.nap('chu-' + c, U(`./giong/chu-${c}.wav`)));
    for (const q of cd.nhom.slice(0, td.mo).flat()) if (!tex.has(q.en)) {
      if (MAU_TU[q.en]) { const x = anh(sonVe(MAU_TU[q.en])); tex.set(q.en, x); r.initTexture(x); }
      else viec.push(new THREE.TextureLoader().loadAsync(U(`./hinh/${q.en}.webp`)).then(x => { if (!alive) return x.dispose(); x.colorSpace = THREE.SRGBColorSpace; bo.push(x); tex.set(q.en, x); r.initTexture(x); }).catch(() => console.warn('Không tải được hình', q.en)));
    }
    const p = { xong: false }; Promise.all(viec).then(() => { p.xong = true; }); return p;
  }

  // ---- các màn chọn ----
  function chuDe() {
    state = 'chude'; P = null; hang = []; app.cam('hide'); hand.enabled = true; pose.setPlayers(2); over.innerHTML = ''; audio.music(true, 0, 'menu');
    view.innerHTML = `<div class="ta scr"><button class="btn alt back" id="bk" data-hand>← Menu</button><h1 class="title">Học tiếng Anh</h1><div class="cds">${CHU_DE.map(c => {
      if (!c.nhom) return `<button class="cd" disabled><em>Sắp có</em><div>${BIA[c.id]}</div>${c.ten}</button>`;
      const tong = c.nhom.flat().length, th = soThuoc(c, tien(c)); return `<button class="cd" data-cd="${c.id}" data-hand><div>${BIA[c.id] || `<img src="${U(`./hinh/${c.bia}.webp`)}" alt="">`}</div>${c.ten}<i><u style="width:${th / tong * 100}%"></u></i><small>Thuộc ${th}/${tong} từ</small></button>`;
    }).join('')}</div></div>`;
    $('#bk').onclick = app.menu; view.querySelectorAll('[data-cd]').forEach(b => b.onclick = () => { cd = CHU_DE.find(c => c.id === b.dataset.cd); chonKieu(); }); audio.say('Con chọn chủ đề nhé');
  }
  function chonKieu() {
    state = 'kieu'; P = null; hand.enabled = true; pose.setPlayers(2); app.cam('hide'); const td = tien(cd), vd = cd.nhom[0];
    const ve = () => {
      view.innerHTML = `<div class="ta scr"><button class="btn alt back" id="bk" data-hand>← Chủ đề</button><h1 class="title">${cd.ten}</h1><div class="kis">
        <button class="ki" data-kieu="chon" data-hand><div class="vd">${LOA}${vd[0].vi}</div><div class="o2">${[1, 0, 2].map(i => `<b class="${i ? '' : 'd'}" style="--c:${MAU_O[i]}">${HOA(vd[i])}</b>`).join('')}</div>${KIEU.chon}</button>
        <button class="ki" data-kieu="xep" data-hand><div class="vd">${LOA}${hinhTu(vd[0])}</div><div class="o2">${[...HOA(vd[0])].reverse().map((c, i) => `<b class="ch" style="--c:${MAU_CHU[i]}">${c}</b>`).join('')}</div>${KIEU.xep}</button></div>
        <div class="sn">${[1, 2].map(k => `<button class="btn ${k === n ? '' : 'alt'}" data-n="${k}" data-hand>${k} bạn</button>`).join('')}<span>Nhóm từ ${td.mo}/${cd.nhom.length}</span></div></div>`;
      $('#bk').onclick = chuDe; view.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { n = +b.dataset.n; store.set('08-nguoi', n); audio.sfx('chon'); ve(); }); view.querySelectorAll('[data-kieu]').forEach(b => b.onclick = () => { kieu = b.dataset.kieu; ready(); });
    }; ve(); audio.say('Con chọn cách chơi nhé');
  }
  function ready() {
    state = 'ready'; over.innerHTML = ''; hand.enabled = false; pose.setPlayers(n); P = new Players(n); runs = []; hang = []; app.cam(pose.cameraOn ? 'big' : 'hide'); audio.music(true, 0, 'menu'); nap = napChuDe(); napLuc = performance.now();
    const ve = () => {
      view.innerHTML = `<div class="ta scr ready"><button class="btn alt back" id="bk">← Quay lại</button><h1 class="title">${n === 2 ? 'Mỗi bạn đứng một bên nhé' : 'Đứng vào giữa nhé'}</h1><div class="slots">${P.list.map((_, i) => `<div style="--c:${COLORS[i]}"><b class="f" id="s${i}">Đang chờ…</b></div>`).join('')}</div>
        <div class="ages">${P.list.map((_, i) => `<div style="--c:${COLORS[i]}"><b>${TEN[i]}</b>${Object.keys(MUC).map(k => `<button class="${k === muc[i] ? 'on' : ''}" data-i="${i}" data-k="${k}">${MUC[k].ten}</button>`).join('')}</div>`).join('')}</div></div>`;
      $('#bk').onclick = chonKieu; view.querySelectorAll('.ages button').forEach(b => b.onclick = () => { muc[+b.dataset.i] = b.dataset.k; store.set('08-muc', muc); audio.sfx('chon'); ve(); });
    }; ve(); audio.say(n === 2 ? 'Mỗi bạn đứng một bên, đứng xa nhau nhé' : 'Con đứng vào giữa nhé');
  }
  function tickReady(now) {
    const [a, b] = P.list, gan = n === 2 && a.seen(now) && b.seen(now) && (b.m.cx - a.m.cx) * pose.aspect / Math.max(a.m.torso, b.m.torso) < 2.3, cho = !nap.xong && now - napLuc < 12000; let all = !cho;
    P.list.forEach((p, i) => {
      let m = 'Sẵn sàng ✓', ok = false;
      if (!p.seen(now)) m = n === 2 ? (i ? 'Bạn bên phải đâu?' : 'Bạn bên trái đâu?') : 'Con đứng đâu rồi?';
      else if (p.tooClose) m = 'Lùi lại một chút'; else if (p.tooFar) m = 'Lại gần hơn chút'; else if (gan) m = 'Đứng xa nhau ra'; else if (!p.still()) m = 'Đứng yên nào…'; else if (cho) m = 'Đang tải tiếng…'; else ok = true;
      const s = $('#s' + i); if (s && s.textContent !== m) s.textContent = m; all &&= ok;
    });
    if (all) demNguoc();
  }
  function demNguoc() {
    state = 'dem'; P.list.forEach(p => p.calibrate(performance.now())); app.cam(pose.cameraOn ? 'small' : 'hide'); let k = 3;
    const go = () => { if (state !== 'dem') return; if (!k) return batDau(); view.innerHTML = `<div class="ta scr"><div class="num title f">${k}</div></div>`; audio.sfx('dem'); audio.say(['', 'Một', 'Hai', 'Ba'][k]); k--; later(go, 900); }; go();
  }

  // ---- chơi ----
  function batDau() {
    state = 'play'; t = 0; paused = false; lostAt = 0; demNhay = 0; hang = []; ranh = 0; vach = -1; audio.sfx('di'); perf.startLog(() => live() ? t : null); const td = tien(cd);
    runs = P.list.map((p, i) => { p.calibrate(performance.now()); return { i, pts: 0, bo: new BoCau(cd, td, kieu), q: null, pha: '', t0: 0, sai: 0, tu: {}, nhay: -9, lac: -9, so: 0, nhayLan: 0, caNhan: 0, sua: 0 }; });
    view.innerHTML = `<div class="ta hud f ${n === 2 ? 'hai' : ''}"><div class="gio"><i><u id="tg"></u></i></div>${n === 2 ? '<div class="vach"></div>' : ''}${runs.map((_, i) => `<div class="sao ${i ? 'r' : ''}" style="--c:${n === 2 ? COLORS[i] : '#fff'}">${SAO}<span id="d${i}">0</span></div>
      <div class="vung" style="left:${i * 50}%;width:${100 / n}%"><div class="cau" id="c${i}"></div><div class="nhay" id="n${i}">Nhảy nào! <b>+1</b>${SAO}</div><div class="hoi" id="h${i}"></div></div>`).join('')}
      ${runs.map((_, i) => `<div class="tay" id="t${i}" style="--t:${n === 2 ? COLORS[i] : '#37d67a'}"><i></i><b>✋</b></div>`).join('')}<div class="miss" id="miss" hidden></div><button class="pause" id="ps" aria-label="Tạm dừng"><i></i><i></i></button></div>`;
    $('#ps').onclick = () => pause('tay'); tay = runs.map((_, i) => new TayChon($('#t' + i), { x: i / 2, w: 1 / n })); noi([kieu === 'chon' ? 'Nghe và chọn từ đúng nhé' : 'Nghe và xếp chữ nhé']); runs.forEach(ra);
  }
  const conHoi = R => { const so = R.so; return () => R.so === so && R.pha === 'hoi'; }, doc = R => noi([(kieu === 'chon' ? 'vi-' : 'en-') + R.q.en], conHoi(R), R), hoi = (R, h) => { $('#h' + R.i).innerHTML = h; };
  function ra(R) { // câu mới
    const q = R.q = R.bo.tiep(), m = M(R.i), c = $('#c' + R.i), rw = 100 / n, vW = W / n; R.pha = 'hoi'; R.t0 = R.noiLuc = R.lac = t; R.sai = R.lsai = R.caNhan = 0; R.so++; $('#n' + R.i).classList.remove('hien');
    R.tu[q.en] ||= { q, hoi: 0, xong: 0, ngay: 0, sai: [], giay: 0 }; R.tu[q.en].hoi++; hoi(R, `${LOA}<span>${q.vi}</span>`); $('#h' + R.i).onclick = () => { if (R.pha === 'hoi') { R.noiLuc = t; doc(R); } };
    const h = hinh[R.i]; h.material.map = kieu === 'chon' && !m.hinh ? texHoi : tex.get(q.en) || texHoi; h.visible = true;
    if (kieu === 'chon') {
      const ds = R.bo.dapAn(q, m), cho = CHO_O[ds.length], dai = Math.max(...ds.map(x => x.en.length)), bw = .34, bh = n === 2 ? 15 : 19, fs = `min(${n === 2 ? 9.5 : 13}cqh,${((rw * bw - 4) / (dai * .7)).toFixed(2)}cqw)`;
      c.innerHTML = ds.map((x, k) => `<div class="bien" style="left:${cho[k][0] * 100}%;top:${cho[k][1] * 100}%;width:${bw * 100}%;height:${bh}cqh;--c:${MAU_O[k]};font-size:${fs}"><span>${HOA(x)}</span></div>`).join('');
      R.o = ds.map((x, k) => { const o = { x: cho[k][0], y: cho[k][1], w: bw, h: bh / 100, giu: m.giu, el: c.children[k], tu: x, dung: x === q }; o.chon = () => { if (live() && R.pha === 'hoi') x === q ? dung(R, o) : saiTu(R, o); }; return o; });
    } else {
      const tu = HOA(q), L = R.bo.chuCai(q, m), cho = CHO_CHU.slice(0, Math.max(4, L.length + L.length % 2)).sort(() => Math.random() - .5), bs = Math.min(.18 * H, .15 * vW); R.vt = m.san;
      c.innerHTML = `<div class="o" style="--s:min(16cqh,calc(${(rw * .94 / tu.length).toFixed(2)}cqw - 1.4cqh))">${[...tu].map((x, k) => `<b class="${k < m.san ? 'co san' : k === m.san ? 'ke' : ''}">${k < m.san ? x : m.mo ? `<s>${x}</s>` : ''}</b>`).join('')}</div>` + L.map((x, k) => `<div class="bb" style="left:${cho[k][0] * 100}%;top:${cho[k][1] * 100}%;--b:${(bs / H * 100).toFixed(2)}cqh;--c:${MAU_CHU[(k + R.so) % 8]}"><span>${x}</span></div>`).join('');
      R.slot = [...c.querySelectorAll('.o b')]; const E = c.querySelectorAll('.bb'); R.o = L.map((x, k) => { const o = { x: cho[k][0], y: cho[k][1], w: bs / vW, h: bs * 1.12 / H, giu: m.chu, el: E[k], chu: x }; o.chon = () => { if (live() && R.pha === 'hoi') chamChu(R, o); }; return o; });
    }
    tay[R.i].dat(R.o, performance.now()); doc(R);
  }
  const rung = e => { e.classList.remove('rung'); void e.offsetWidth; e.classList.add('rung'); };
  function saiTu(R, o) {
    R.sai++; R.sua++; R.tu[R.q.en].sai.push(o.tu.en); o.tat = true; audio.sfx('hut'); o.el.classList.add('mo'); rung(o.el); R.noiLuc = t; noi(['en-' + o.tu.en, 'Thử lại nhé', 'vi-' + R.q.en], conHoi(R), R, true);
    if (R.sai >= 2 || R.o.filter(x => !x.tat).length === 1) R.o.find(x => x.dung).el.classList.add('goi');
  }
  function chamChu(R, o) {
    const tu = HOA(R.q), can = tu[R.vt]; R.noiLuc = t;
    if (o.chu !== can) { R.sai++; R.sua++; R.lsai++; R.tu[R.q.en].sai.push(`${o.chu} (cần ${can})`); audio.sfx('hut'); rung(o.el); noi(['Thử lại nhé'], conHoi(R), R, true); if (R.lsai >= 2) R.o.find(x => !x.tat && x.chu === can).el.classList.add('goi'); return; }
    o.tat = true; o.el.classList.add('no'); audio.sfx('xu'); R.lsai = 0; R.o.forEach(x => x.el.classList.remove('goi')); const s = R.slot[R.vt]; s.textContent = can; s.className = 'co bat'; R.vt++; R.slot[R.vt]?.classList.add('ke');
    if (R.vt >= tu.length) { R.slot.forEach(x => { x.className = 'xong'; }); dung(R, o, 'chu-' + can.toLowerCase()); } else noi(['chu-' + can.toLowerCase()], conHoi(R), R, true);
  }
  function dung(R, o, truoc) {
    const T = R.tu[R.q.en], ngay = R.sai <= (kieu === 'xep' ? 1 : 0); R.pha = 'dung'; T.xong++; T.giay += t - R.t0; T.ngay += ngay; if (ngay) delete R.bo.sai[R.q.en]; else R.bo.sai[R.q.en] = 1; R.t0 = t; R.pts++; R.jumps = P.list[R.i].jumps; tay[R.i].bo();
    if (kieu === 'chon') R.o.forEach(x => { x.el.classList.remove('goi'); x.el.classList.add(x === o ? 'dung' : 'mo'); }); else R.o.forEach(x => !x.tat && x.el.classList.add('no'));
    hinh[R.i].material.map = tex.get(R.q.en) || texHoi; audio.sfx('tim'); vui = 1; burst(tam(R.i), 1.4, .6, 26, 2.4); R.nhay = t; diem(R); hoi(R, `${LOA}<span>${HOA(R.q)} <em>= ${R.q.vi}</em></span>`); $('#n' + R.i).classList.add('hien');
    const so = R.so, ds = [truoc, 'en-' + R.q.en].filter(Boolean); if (demNhay++ < 3) ds.push('Nhảy nào'); noi(ds, () => R.so === so, R, true);
  }
  function diem(R) { const e = $('#d' + R.i); e.textContent = R.pts; e.parentNode.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], 280); }
  function luat() {
    for (const R of runs) {
      if (R.pha === 'hoi') { if (t - R.noiLuc > NHAC + (n - 1) * 2) { R.noiLuc = t; doc(R); } }
      else if (R.pha === 'dung') {
        if (!R.caNhan && P.list[R.i].jumps > R.jumps) { R.caNhan = 1; R.nhayLan++; R.pts++; R.nhay = t; audio.sfx('nhay'); burst(tam(R.i), 1.6, .6, 18, 3); diem(R); const e = $('#n' + R.i); e.classList.add('duoc'); later(() => e.classList.remove('duoc'), 900); }
        if (t - R.t0 > (R.caNhan ? 2.1 : NHAY)) { if (t < LUOT - 2) ra(R); else R.pha = 'xong'; }
      }
    }
    if (runs.every(R => R.pha === 'xong') || (t >= LUOT && runs.every(R => R.pha !== 'dung'))) finish();
  }
  function pause(by) {
    if (!live()) return; paused = true; pausedBy = by; hang = []; tay.forEach(x => x.tick(Infinity, 0, W, H)); $('#miss').hidden = true; audio.music(false); hand.enabled = by === 'tay';
    over.innerHTML = `<div class="ta scr shade" style="z-index:20"><h1 class="title">${by === 'tay' ? 'Tạm dừng' : 'Các con đâu rồi?'}</h1>${by === 'tay' ? '' : '<div class="rest f">Đứng lại trước iPad để chơi tiếp</div>'}<div class="two"><button class="btn" id="go" ${by === 'tay' ? 'data-hand' : ''}>▶ Chơi tiếp</button><button class="btn alt" id="mn2">Về menu</button></div></div>`;
    over.querySelector('#go').onclick = resume; over.querySelector('#mn2').onclick = app.menu;
  }
  function resume() { paused = false; over.innerHTML = ''; hand.enabled = false; lostAt = 0; ranh = 0; audio.music(true, 0, 'menu'); for (const R of runs) if (R.pha === 'hoi') { R.noiLuc = t; doc(R); } }

  function finish() {
    state = 'result'; hang = []; tay = []; audio.music(false); audio.sfx('het'); audio.sfx('votay'); for (let i = 0; i < 4; i++) later(() => { audio.sfx('phao'); burst(rnd(-3, 3), rnd(2, 3), -.5, 26, 3); }, i * 700 + 300);
    hand.enabled = true; app.cam('hide'); hinh.forEach(h => { h.visible = false; }); rest = 12; vui = 1; let moi = false, best = 0, rec = false;
    const a = runs[0], ds = Object.values(a.tu).filter(x => x.xong || x.sai.length), nho = ds.filter(x => x.ngay), on = ds.filter(x => !x.ngay), td = tien(cd), tong = (R, k) => Object.values(R.tu).reduce((s, x) => s + x[k], 0);
    if (n === 1) { const g = ghiTienDo(cd, td, nho.map(x => x.q.en)); luuTien(cd, g.td); moi = g.moi; const key = `08-diem-${cd.id}-${kieu}-${muc[0]}`; best = store.get(key, 0); rec = a.pts > best; if (rec) store.set(key, a.pts); }
    app.lastResult = `Game 08 Học tiếng Anh, ${cd.ten}, ${KIEU[kieu]}, ${n} người, ${t.toFixed(0)} giây, nhóm ${td.mo}/${cd.nhom.length}${moi ? ', mở nhóm mới' : ''}` + runs.map(R => `\nP${R.i + 1} (mức ${M(R.i).ten}): ${R.pts} sao, xong ${tong(R, 'xong')} câu, đúng ngay ${tong(R, 'ngay')}, chọn sai ${R.sua} lần, nhảy ${R.nhayLan} lần\n  Từng từ: ${Object.values(R.tu).map(x => `${x.q.en} ${x.ngay}/${x.hoi}${x.xong ? ` (${(x.giay / x.xong).toFixed(1)} giây)` : ''}${x.sai.length ? ` nhầm ${x.sai.join(', ')}` : ''}`).join('; ')}`).join('');
    const so2 = Math.min(on.length, nho.length > 3 ? 2 : 5), the = [...nho.slice(0, 5 - so2), ...on.slice(0, so2)].slice(0, 5), thang = n === 1 ? -1 : runs[0].pts === runs[1].pts ? 2 : runs[0].pts > runs[1].pts ? 0 : 1, sao = saoLuot(tong(a, 'ngay'), tong(a, 'xong'));
    view.innerHTML = `<div class="ta scr end"><h1 class="title">${n === 2 ? (thang === 2 ? 'Hòa rồi!' : `Bạn ${TEN[thang]} thắng rồi!`) : nho.length ? `Giỏi quá! Con nhớ ${nho.length} từ` : 'Con giỏi quá!'}</h1>
      ${n === 2 ? `<div class="kq2">${runs.map(R => `<div class="rc f" style="--c:${COLORS[R.i]}"><strong>${SAO}${R.pts}</strong>${TEN[R.i]}: đúng ngay ${tong(R, 'ngay')} câu</div>`).join('')}</div>` : `<div class="st">${[1, 2, 3].map(i => i <= sao ? SAO : SAO.replace('"s"', '"s off"')).join('')}</div><div class="kts f">${the.map(x => `<div class="kt ${x.ngay ? '' : 'on'}">${hinhTu(x.q)}<b>${HOA(x.q)}</b><small>${x.ngay ? x.q.vi : 'Ôn lại lần sau'}</small></div>`).join('')}</div>`}
      <div class="rest f" id="rs"></div><div class="two"><button class="btn" id="ag" data-hand disabled>Chơi lại</button><button class="btn alt" id="cdk" data-hand>Chủ đề</button><button class="btn alt" id="mn3" data-hand>Menu</button></div></div>`;
    $('#ag').onclick = ready; $('#cdk').onclick = chuDe; $('#mn3').onclick = app.menu; audio.say(n === 1 ? 'Con giỏi quá' : thang === 2 ? 'Hòa rồi, hai bạn giỏi quá' : thang ? 'Bạn Cam thắng rồi' : 'Bạn Xanh thắng rồi');
    later(() => { if (state === 'result') audio.say(moi ? 'Con được học nhóm từ mới rồi' : 'Giỏi quá. Nghỉ uống nước một chút nhé'); }, 2800);
    const them = moi ? `Mở nhóm mới: ${cd.nhom[td.mo].map(HOA).join(', ')}` : '', go = () => { const e = $('#rs'); if (state !== 'result' || !e) return; const het = rest <= 0; e.textContent = them || (!het ? `Nghỉ uống nước nhé: ${rest}` : n === 2 ? 'Chơi tiếp nào!' : rec ? 'Kỷ lục mới!' : `Kỷ lục: ${best} sao`); if (het) { $('#ag').disabled = false; return; } rest--; later(go, 1000); }; go();
  }
  function tickLive(dt, now) {
    if (now - sampleAt > 1000) { sampleAt = now; perf.sample(); }
    const gone = P.list.filter(p => !p.seen(now, 1500)), miss = $('#miss'); if (paused) { if (pausedBy === 'mat' && !gone.length) resume(); return; }
    const near = P.list.find(p => p.seen(now) && p.tooClose), goi = p => n === 1 ? 'Con' : 'Bạn ' + TEN[p.i], txt = gone.length ? `${goi(gone[0])} ơi, đứng vào khung hình nhé` : near ? `${goi(near)} ơi, lùi lại một chút` : ''; if (miss.textContent !== txt) miss.textContent = txt; miss.hidden = !txt;
    if (gone.length === n) { lostAt ||= now; if (now - lostAt > 2500) return pause('mat'); } else lostAt = 0;
    t += dt; const k = Math.round(Math.max(0, 1 - t / LUOT) * 250); if (k !== vach) { vach = k; $('#tg').style.transform = `scaleX(${k / 250})`; } tay.forEach(x => x.tick(now, dt, W, H)); tiengTick(now); luat();
  }

  // ---- vẽ ----
  function draw(dt, now) {
    for (const k in B) B[k].begin(); const s = now / 1000, choi = state === 'play' || state === 'dem'; vui = Math.max(state === 'result' ? 1 : 0, vui - dt * .6);
    bucs.forEach((b, i) => { b.visible = choi && i < n; if (!b.visible) return; const k = n === 2 ? .85 : 1; b.position.x = tam(i); b.scale.set(k, 1, k); B.bong.put(tam(i), .02, .05, 0, 3 * k, 1, 2 * k); });
    if (choi) runs.forEach((R, i) => { // hình từ vựng: nhún nhẹ, hiện ra thì bật lên, đúng thì nhảy
      const h = hinh[i], e = t - R.nhay, v = t - R.lac, c = n === 2 ? 1.55 : 1.85, hop = e > 0 && e < 1.1 ? Math.abs(Math.sin(e / .55 * Math.PI)) : 0, pop = v < .35 ? .5 + .5 * Math.sin(v / .35 * 1.9) / Math.sin(1.9) : 1, tho = Math.sin(s * 2.6 + i) * .018;
      h.position.set(tam(i), .24 + hop * .36, .1); h.scale.set(c * pop * (1 - tho), c * pop * (1 + tho), 1); h.rotation.z = Math.sin(s * 1.7 + i) * .035;
    });
    ban.forEach((b, i) => { // mèo và vịt đứng hai bên
      const d = i ? 1 : -1, [x, z, k] = choi ? n === 1 ? [2.15, 1.7, .42] : [2.95, 1.7, .38] : state === 'result' ? [3.75, .7, .62] : [4.05, .5, .6], hop = vui > 0 ? Math.abs(Math.sin(s * 6 + i)) * .22 * Math.min(1, vui * 2) : Math.abs(Math.sin(s * 2.2 + i)) * .025;
      b.g.position.set(d * x, hop, z); b.g.scale.setScalar(k); b.g.rotation.set(0, -d * .28, Math.sin(s * 2 + i) * .03); b.a.visible = vui <= .15; b.b.visible = !b.a.visible; B.bong.put(d * x, .025, z + .05, 0, 2 * k, 1, 1.3 * k);
    });
    if (state === 'result' && Math.random() < dt * 3) burst(rnd(-4, 4), rnd(2.4, 3.4), -1, 10, 2);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= dt; if (p.l <= 0) { parts[i] = parts.at(-1); parts.pop(); continue; } p.vy -= 5.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 7; B.giay.put(p.x, p.y, p.z, p.a, Math.min(1, p.l * 2.5), undefined, undefined, p.c, p.a * .7); }
    for (const k in B) B[k].end(); r.render(scene, cam);
  }
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame); if (Q.bo(now, true)) return; const raw = (now - last) / 1000, dt = Math.min(.1, Math.max(0, raw)); last = now; W = stage.w; H = stage.h; Q.frame(raw);
    if (state === 'play') tickLive(dt, now); else if (state === 'ready') tickReady(now); draw(paused ? 0 : dt, now);
  }
  await taiCss; W = stage.w; H = stage.h; hinh.forEach(h => { h.material.map = texHoi; h.visible = true; }); chuDe(); draw(0, last); hinh.forEach(h => { h.visible = false; }); raf = requestAnimationFrame(frame); // vẽ thử một lần để dựng sẵn mọi vật liệu
  const hide = () => { if (document.hidden) pause('tay'); }; document.addEventListener('visibilitychange', hide);
  return {
    get debug() { return { state, t, n, kieu, cd, runs, muc, tay, calls: r.info.render.calls, tris: r.info.render.triangles, skip() { if (state === 'play') t = LUOT - .5; } }; },
    destroy() {
      alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); offPose(); Q.dispose(); document.removeEventListener('visibilitychange', hide); audio.music(false); scene.background = null;
      for (const q of CHU_DE.flatMap(c => (c.nhom || []).flat())) { audio.bo('en-' + q.en); audio.bo('vi-' + q.en); } for (const c of ABC) audio.bo('chu-' + c);
      scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); o.isInstancedMesh && o.dispose(); }); bo.forEach(x => x.dispose()); perf.note = '';
    }
  };
}
