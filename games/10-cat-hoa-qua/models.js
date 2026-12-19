// Trái cây 3D bóng, nửa quả khi bị cắt, vệt sáng theo tay. Không có kiếm: chỉ vệt sáng mềm.
// Quả dựng ở cỡ bán kính ~1, game.js co giãn theo cỡ thật. Texture vẽ bằng canvas, tạo một lần rồi dùng lại.
import * as THREE from 'three';
import { merge } from '../../shared/kit3d.js';

const flat = m => { m.defines = { ...m.defines, KHONG_CONG: 1 }; return m; };
const bong = o => flat(new THREE.MeshPhongMaterial({ shininess: 85, specular: 0xdddddd, ...o }));
export const MAU_NUOC = { hau: 0xf43f5e, cam: 0xff8c00, thom: 0xffc21f, chuoi: 0xffe14d, dua: 0xf5ead2, tao: 0xff5a4d, ot: 0xff2a1e };

const cache = {};
function tex(ten, w, h, ve) {
  if (cache[ten]) return cache[ten];
  const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return cache[ten] = t;
}
const T = {
  hauVo: () => tex('hauVo', 256, 128, (g, w, h) => {
    g.fillStyle = '#2fbf5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#177a38';
    for (let i = 0; i < 9; i++) { const x = i * w / 9; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 14, h * .3, x - 4, h * .7, x + 10, h); g.lineTo(x + 24, h); g.bezierCurveTo(x + 12, h * .7, x + 28, h * .3, x + 14, 0); g.fill(); }
  }),
  hauRuot: () => tex('hauRuot', 256, 256, (g, w, h) => {
    g.fillStyle = '#1e9e4a'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    g.fillStyle = '#eaffea'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill();
    const gr = g.createRadialGradient(108, 108, 20, 128, 128, 112); gr.addColorStop(0, '#ff7a93'); gr.addColorStop(1, '#f43f5e');
    g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 106, 0, 7); g.fill(); g.fillStyle = '#33222a';
    for (let i = 0; i < 42; i++) { const a = i * 2.4, d = 18 + (i * 37 % 82), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d; g.beginPath(); g.ellipse(x, y, 4, 6, a, 0, 7); g.fill(); }
  }),
  thomVo: () => tex('thomVo', 256, 256, (g, w, h) => {
    g.fillStyle = '#f7b731'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c47f12'; g.lineWidth = 7;
    for (let i = -6; i < 12; i++) { g.beginPath(); g.moveTo(i * 36, 0); g.lineTo(i * 36 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 36 + h, 0); g.lineTo(i * 36, h); g.stroke(); }
    g.fillStyle = '#8a5a10'; for (let x = 18; x < w; x += 36) for (let y = 18; y < h; y += 36) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  }),
  thomRuot: () => tex('thomRuot', 256, 256, (g) => {
    g.fillStyle = '#c47f12'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    const gr = g.createRadialGradient(110, 110, 16, 128, 128, 118); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(1, '#ffd23f');
    g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill();
    g.strokeStyle = '#e8a812'; g.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
  }),
  camVo: () => tex('camVo', 192, 128, (g, w, h) => {
    g.fillStyle = '#ff8c00'; g.fillRect(0, 0, w, h); g.fillStyle = '#e87600';
    for (let i = 0; i < 260; i++) { g.beginPath(); g.arc((i * 53) % w, (i * 37) % h, 2.2, 0, 7); g.fill(); }
  }),
  camRuot: () => tex('camRuot', 256, 256, (g) => {
    g.fillStyle = '#ff8c00'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    g.fillStyle = '#fff3e0'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.fillStyle = '#ffa726';
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 106, a + .045, a + .628 - .045); g.fill(); }
  }),
  duaVo: () => tex('duaVo', 192, 128, (g, w, h) => {
    g.fillStyle = '#8a5a33'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6d4423'; g.lineWidth = 3;
    for (let i = 0; i < 60; i++) { const x = (i * 47) % w, y = (i * 31) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y + 9); g.stroke(); }
  }),
  duaRuot: () => tex('duaRuot', 256, 256, (g) => {
    g.fillStyle = '#6d4423'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 114, 0, 7); g.fill();
    g.fillStyle = '#e9dcc3'; g.beginPath(); g.arc(128, 128, 84, 0, 7); g.fill();
  }),
  chuoiVo: () => tex('chuoiVo', 256, 128, (g, w, h) => { // dọc quả: gân dài, đầu cuống hơi xanh, đốm chín
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#f5b921'); gr.addColorStop(.55, '#ffd23f'); gr.addColorStop(1, '#c9d64f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { const y = i * h / 6; g.fillStyle = 'rgba(255,244,160,.75)'; g.fillRect(0, y + 3, w, 7); g.fillStyle = 'rgba(196,127,18,.55)'; g.fillRect(0, y + h / 6 - 4, w, 4); }
    g.fillStyle = 'rgba(122,74,24,.5)';
    for (let i = 0; i < 46; i++) { g.beginPath(); g.ellipse((i * 61) % w, (i * 37) % h, 3.2, 2, i, 0, 7); g.fill(); }
  }),
  taoRuot: () => tex('taoRuot', 256, 256, (g) => {
    g.fillStyle = '#e81e32'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(128, 128, 114, 0, 7); g.fill();
    g.fillStyle = '#6d4423'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 17, 136, 8, 13, s * .5, 0, 7); g.fill(); }
  })
};
const cau = (r = 1, w = 22, h = 16) => new THREE.SphereGeometry(r, w, h);
function la(x, y, z, rz, s = 1) { // lá + cuống gộp một hình, màu sẵn
  return new THREE.Mesh(merge([
    [new THREE.CylinderGeometry(.045, .06, .34, 6), 0x6d4423, [x, y, z], [0, 0, rz * .4]],
    [new THREE.SphereGeometry(.30, 10, 7), 0x2ea84f, [x + .26 * s, y + .17, z], [0, 0, -.5 * s], [1.25, .38, .55]]
  ]), flat(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60 })));
}
function chomThom() {
  const parts = [];
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .34; parts.push([new THREE.ConeGeometry(.13, .78, 6), i % 2 ? 0x1e9e4a : 0x2fbf5a, [Math.sin(a) * .34, 1.28, 0], [0, 0, -a], [1, 1, .45]]); }
  return new THREE.Mesh(merge(parts), flat(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 55 })));
}
const VO = {
  hau: () => bong({ map: T.hauVo() }), cam: () => bong({ map: T.camVo() }), thom: () => bong({ map: T.thomVo() }),
  dua: () => bong({ map: T.duaVo(), shininess: 35 }), tao: () => bong({ color: 0xe81e32, shininess: 110 }),
  chuoi: () => bong({ map: T.chuoiVo(), flatShading: true, shininess: 60 }), ot: () => bong({ color: 0xe8231a, shininess: 110 })
};
const RUOT = { hau: () => T.hauRuot(), cam: () => T.camRuot(), thom: () => T.thomRuot(), dua: () => T.duaRuot(), tao: () => T.taoRuot() };

// Chuối: ống cong thuôn hai đầu, tiết diện 9 cạnh cho ra gân dọc, không phải vòng tròn phẳng.
function chuoiGeo(arc = 2.05, r = .235) {
  const pts = []; for (let i = 0; i <= 24; i++) { const a = arc * i / 24; pts.push(new THREE.Vector3(Math.cos(a) * .68, Math.sin(a) * .68, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts), geo = new THREE.TubeGeometry(curve, 28, r, 9, false);
  const pos = geo.attributes.position, uv = geo.attributes.uv, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), f = .34 + .66 * Math.sin(Math.PI * Math.pow(u, .85));
    curve.getPointAt(u, c); v.fromBufferAttribute(pos, i).sub(c).multiplyScalar(f).add(c); pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}
function quaChuoi(arc = 2.05) {
  const g = new THREE.Group(), b = new THREE.Mesh(chuoiGeo(arc), VO.chuoi()); g.add(b);
  const a = arc, cuong = new THREE.Mesh(new THREE.CylinderGeometry(.085, .13, .34, 7), bong({ color: 0x7a9a2e, shininess: 40 }));
  cuong.position.set(Math.cos(a) * .68 - Math.sin(a) * .16, Math.sin(a) * .68 + Math.cos(a) * .16, 0);
  cuong.rotation.z = a - Math.PI / 2 + .25; g.add(cuong);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.075, .22, 7), bong({ color: 0x5a3a1a, shininess: 30 }));
  tip.position.set(.68, -.13, 0); tip.rotation.z = Math.PI; g.add(tip);
  g.rotation.z = 2.25; return g;
}

// Quả nguyên. userData.loai để game biết loại khi tái dùng trong kho (pool).
export function taoQua(loai) {
  const g = new THREE.Group(); g.userData.loai = loai;
  if (loai === 'chuoi') {
    g.add(quaChuoi());
  } else if (loai === 'ot') {
    const b = new THREE.Mesh(new THREE.TorusGeometry(.60, .20, 10, 18, 1.95), VO.ot()); b.rotation.z = 2.5; b.scale.set(1, 1.18, 1); g.add(b);
    const dau = new THREE.Mesh(new THREE.ConeGeometry(.24, .34, 8), bong({ color: 0x1e9e4a })); dau.position.set(-.48, .72, 0); dau.rotation.z = .8; g.add(dau);
  } else {
    const b = new THREE.Mesh(cau(), VO[loai]());
    if (loai === 'hau') b.scale.set(1.08, .94, .94);
    if (loai === 'thom') { b.scale.set(.84, 1.06, .84); g.add(chomThom()); }
    if (loai === 'tao') { b.scale.set(1, .94, 1); g.add(la(0, 1.02, 0, .3)); }
    if (loai === 'cam') g.add(la(0, .98, 0, .25));
    g.add(b);
  }
  return g;
}

// Nửa quả sau khi cắt: vỏ cong phía sau + mặt ruột hướng về máy quay. ben: -1 trái, 1 phải.
export function taoNua(loai, ben) {
  const g = new THREE.Group(); g.userData.loai = loai;
  if (loai === 'chuoi') { // nửa chuối: đoạn cong ngắn cùng dáng thuôn, ruột vàng nhạt ở đầu cắt
    const b = quaChuoi(1.15); b.rotation.z = ben < 0 ? 2.7 : 1.7; g.add(b);
    const m = new THREE.Mesh(new THREE.CircleGeometry(.19, 14), bong({ color: 0xfff3a0 }));
    m.position.set(ben * .55, .42, .05); g.add(m); return g;
  }
  if (loai === 'ot') { // quả dài: nửa là đoạn cong ngắn, ruột đỏ nhạt ở đầu cắt
    const b = new THREE.Mesh(new THREE.TorusGeometry(.62, .22, 10, 12, 1.05), VO[loai]()); b.rotation.z = ben < 0 ? 2.6 : 1.55; g.add(b);
    const m = new THREE.Mesh(new THREE.CircleGeometry(.20, 14), bong({ color: loai === 'chuoi' ? 0xfff3a0 : 0xff8a75 }));
    m.position.set(ben * .55, .42, .05); g.add(m); return g;
  }
  const vo = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), VO[loai]());
  vo.rotation.x = -Math.PI / 2; // vòm quay ra sau, mặt phẳng hướng về người xem
  if (loai === 'hau') vo.scale.set(1.08, .94, .94);
  if (loai === 'thom') vo.scale.set(.84, 1.06, .84);
  const mat = new THREE.Mesh(new THREE.CircleGeometry(.985, 26), flat(new THREE.MeshPhongMaterial({ map: RUOT[loai](), shininess: 70 })));
  mat.position.z = .012; if (loai === 'hau') mat.scale.set(1.08, .94, 1); if (loai === 'thom') mat.scale.set(.84, 1.06, 1);
  g.add(vo, mat);
  if (loai === 'thom' && ben > 0) g.add(chomThom());
  return g;
}

// Vệt sáng theo tay: dải cong mờ dần ở đuôi, lõi trắng. Cộng màu (additive) nên đuôi tự tan vào nền.
const VET_MAX = 34, VET_SONG = .38; // vệt dài, to, mờ chậm như ảnh mẫu TV
export class VetSang {
  constructor(scene, mau) {
    this.diem = []; this.mau = new THREE.Color(mau);
    this.lop = [1.9, 1, .45].map((he, li) => { // quầng sáng ngoài, thân vệt, lõi trắng
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(VET_MAX * 2 * 3), 3));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(VET_MAX * 2 * 3), 3));
      const idx = []; for (let i = 0; i < VET_MAX - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      geo.setIndex(idx); geo.setDrawRange(0, 0);
      const m = new THREE.Mesh(geo, flat(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: [.16, .6, .95][li], blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
      m.frustumCulled = false; m.renderOrder = 5 + li; scene.add(m);
      return { m, geo, he, trang: li === 2 };
    });
  }
  them(x, y, z) { this.diem.unshift({ x, y, z, tuoi: 0 }); if (this.diem.length > VET_MAX) this.diem.pop(); }
  xoa() { this.diem.length = 0; this.ve(0); }
  ve(dt) {
    for (const d of this.diem) d.tuoi += dt;
    while (this.diem.length && this.diem.at(-1).tuoi > VET_SONG) this.diem.pop();
    const n = this.diem.length;
    for (const L of this.lop) {
      const P = L.geo.attributes.position.array, C = L.geo.attributes.color.array;
      for (let i = 0; i < n; i++) {
        const d = this.diem[i], e = this.diem[Math.min(n - 1, i + 1)], f = this.diem[Math.max(0, i - 1)];
        let dx = f.x - e.x, dy = f.y - e.y; const L2 = Math.hypot(dx, dy) || 1; dx /= L2; dy /= L2;
        const rong = .34 * L.he * Math.pow(1 - i / Math.max(1, n), .55) * Math.max(0, 1 - d.tuoi / VET_SONG);
        const sang = Math.pow(1 - i / Math.max(1, n), 1.1);
        for (const s of [-1, 1]) {
          const k = (i * 2 + (s + 1) / 2) * 3;
          P[k] = d.x - dy * rong * s; P[k + 1] = d.y + dx * rong * s; P[k + 2] = d.z;
          const c = L.trang ? { r: 1, g: 1, b: 1 } : this.mau;
          C[k] = c.r * sang; C[k + 1] = c.g * sang; C[k + 2] = c.b * sang;
        }
      }
      L.geo.attributes.position.needsUpdate = true; L.geo.attributes.color.needsUpdate = true;
      L.geo.setDrawRange(0, n > 1 ? (n - 1) * 6 : 0);
    }
  }
  bo(scene) { for (const L of this.lop) { scene.remove(L.m); L.geo.dispose(); L.m.material.dispose(); } }
}
export function boHinh(g) { g.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); }
