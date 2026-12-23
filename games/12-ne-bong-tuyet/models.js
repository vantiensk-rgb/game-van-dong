// Nhân vật và vật phẩm 3D của game Né bóng tuyết: hai bé áo phao (quay lưng khi chơi,
// quay mặt ăn mừng khi kết quả), rương quà bí mật, 6 món quà, bóng tuyết, sao vàng.
// Mỗi chi gộp thành 1 hình để ít lần vẽ, không bóng đổ thật (vệt tối mờ dưới chân).
import * as THREE from 'three';
import { merge } from '../../shared/kit3d.js';

const flat = m => { m.defines = { KHONG_CONG: 1 }; return m; };
export const phong = o => flat(new THREE.MeshPhongMaterial({ shininess: 55, specular: 0x555555, ...o }));
export const mauSac = phong({ vertexColors: true });
const basic = o => flat(new THREE.MeshBasicMaterial(o));

const C = (geo, col, pos, rot, sc) => [geo, col, pos, rot, sc];
const cau = (r, w = 14, h = 11) => new THREE.SphereGeometry(r, w, h);
const ong = (r1, r2, h, s = 10) => new THREE.CylinderGeometry(r1, r2, h, s);
const hop = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const non = (r, h, s = 10) => new THREE.ConeGeometry(r, h, s);
const vong = (r, t, s = 18) => new THREE.TorusGeometry(r, t, 9, s);

// ---- texture mặt hoạt hình (màn kết quả quay mặt): mắt to bóng, mày, mũi, miệng cười, má hồng ----
function veMat({ mi = true } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const matVe = (cx, cy) => {
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, cy, 52, 66, 0, 0, 7); g.fill();
    const gr = g.createRadialGradient(cx, cy + 6, 6, cx, cy + 6, 44);
    gr.addColorStop(0, '#8a5a2b'); gr.addColorStop(.7, '#5a3418'); gr.addColorStop(1, '#2c1a08');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy + 8, 40, 0, 7); g.fill();
    g.fillStyle = '#1c0f04'; g.beginPath(); g.arc(cx, cy + 10, 19, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx - 13, cy - 8, 11, 0, 7); g.fill();
    g.beginPath(); g.arc(cx + 14, cy + 22, 6, 0, 7); g.fill();
    g.strokeStyle = '#3a2110'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.ellipse(cx, cy, 52, 66, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    if (mi) for (const [dx, dy, a] of [[-46, -34, -.7], [-30, -52, -.35], [46, -34, .7], [30, -52, .35]]) {
      g.lineWidth = 7; g.beginPath(); g.moveTo(cx + dx, cy + dy);
      g.lineTo(cx + dx + Math.sin(a) * 22, cy + dy - Math.cos(a) * 22); g.stroke();
    }
  };
  matVe(150, 218); matVe(362, 218);
  g.strokeStyle = '#4a2c14'; g.lineWidth = 13; g.lineCap = 'round';
  g.beginPath(); g.moveTo(96, 128); g.quadraticCurveTo(150, 104, 206, 126); g.stroke();
  g.beginPath(); g.moveTo(306, 126); g.quadraticCurveTo(362, 104, 416, 128); g.stroke();
  g.strokeStyle = '#d98d5f'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(258, 268); g.quadraticCurveTo(268, 292, 252, 300); g.stroke();
  g.fillStyle = '#7c2d1e'; g.beginPath(); g.ellipse(256, 352, 62, 46, 0, 0, Math.PI); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(256, 352, 58, 20, 0, 0, Math.PI); g.closePath(); g.fill();
  g.fillStyle = '#ff8fa3'; g.beginPath(); g.ellipse(256, 384, 36, 16, 0, 0, Math.PI); g.closePath(); g.fill();
  g.strokeStyle = '#e2543e'; g.lineWidth = 9; g.beginPath(); g.ellipse(256, 352, 62, 46, 0, Math.PI * .04, Math.PI * .96); g.stroke();
  for (const cx of [84, 428]) {
    const gr = g.createRadialGradient(cx, 330, 4, cx, 330, 46);
    gr.addColorStop(0, 'rgba(255,120,150,.75)'); gr.addColorStop(1, 'rgba(255,120,150,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, 330, 46, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function matCong(r, cao) {
  const geo = new THREE.PlaneGeometry(r * 1.72, cao, 14, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sqrt(Math.max(0.001, r * r - x * x)) - r * 0.18); }
  geo.computeVertexNormals(); return geo;
}

// Một bé áo phao mùa đông, cao khoảng 2,35 đơn vị, gốc ở mặt đất.
// i=0 xanh (tóc ngắn), i=1 cam (đuôi tóc sau lưng + nơ hồng). Mặt hướng +z;
// game xoay rotation.y = PI khi chơi để bé quay lưng về phía màn hình, mặt hướng bóng tuyết.
export function taoBe(i) {
  const ao = i ? '#ff8a2b' : '#2ec4ff', aoDam = i ? '#e06f14' : '#1499d6', aoSang = i ? '#ffb066' : '#7ad9ff';
  const khan = i ? '#ffd23f' : '#ff5f9e', da = '#ffd9b3';
  const toc = i ? '#5a3418' : '#3d2412', tocSang = i ? '#8a5a2b' : '#6b4423';
  const g = new THREE.Group(), phan = {};
  // thân áo phao: các múi phồng xếp chồng, viền lông ở gấu áo, ngôi sao sau lưng
  const than = [C(ong(.34, .40, .34, 14), '#2b3a8f', [0, .80, 0])];
  [.98, 1.18, 1.38].forEach((y, k) => than.push(C(cau(.40 - k * .035, 16, 11), k % 2 ? aoSang : ao, [0, y, 0], [0, 0, 0], [1, .62, .90])));
  than.push(C(vong(.385, .075), '#ffffff', [0, .90, 0], [Math.PI / 2, 0, 0], [1, .92, 1]));       // gấu lông
  than.push(C(new THREE.OctahedronGeometry(.15), '#ffd23f', [0, 1.22, -.375], [0, 0, 0], [1, 1.25, .35])); // sao sau lưng
  than.push(C(vong(.23, .085), khan, [0, 1.52, 0], [Math.PI / 2.25, 0, 0]));                        // khăn quàng
  than.push(C(hop(.17, .42, .07), khan, [.14, 1.30, -.36], [.12, 0, -.1]));                        // đuôi khăn sau lưng
  than.push(C(hop(.17, .10, .075), '#ffffff', [.155, 1.12, -.385], [.12, 0, -.1]));
  g.add(new THREE.Mesh(merge(than), mauSac));
  // đầu: mặt + mũ len pom-pom + viền lông mũ + tóc phía sau
  const dau = new THREE.Group(); dau.position.y = 1.98; g.add(dau);
  const dauParts = [
    C(cau(.40, 20, 16), da, [0, 0, 0], [0, 0, 0], [.94, 1, .92]),
    C(cau(.11, 10, 8), da, [-.38, -.02, 0]), C(cau(.11, 10, 8), da, [.38, -.02, 0]),
    C(cau(.425, 18, 12), aoDam, [0, .23, -.05], [0, 0, 0], [1, .78, 1]),                          // chỏm mũ len
    C(vong(.40, .08), '#ffffff', [0, .17, 0], [Math.PI / 2, 0, 0], [1, .94, 1]),                 // viền lông mũ
    C(cau(.14, 12, 9), '#ffffff', [0, .58, -.05]),                                                // pom-pom
    C(cau(.40, 16, 12), toc, [0, -.06, -.13], [0, 0, 0], [.92, .95, .78])                         // tóc sau đầu
  ];
  for (let k = 0; k < 5; k++) { // lọn tóc sau gáy
    const a = (k - 2) * .42;
    dauParts.push(C(non(.11, .34, 7), k % 2 ? tocSang : toc, [Math.sin(a) * .33, -.34, -.30], [2.9, 0, -a * .7]));
  }
  if (i) { // đuôi tóc bé Cam thò ra dưới mũ, sau lưng
    dauParts.push(C(cau(.17, 12, 9), toc, [0, -.18, -.42]));
    dauParts.push(C(non(.15, .62, 9), toc, [0, -.52, -.47], [2.95, 0, 0]));
    dauParts.push(C(cau(.10, 10, 8), tocSang, [0, -.42, -.50], [0, 0, 0], [.7, 1.5, .7]));
    for (const s of [-1, 1]) dauParts.push(C(cau(.11, 10, 8), '#ff5f9e', [s * .12, -.10, -.44], [0, 0, s * .5], [1.25, .72, .42]));
    dauParts.push(C(cau(.06, 9, 7), '#ff2e7e', [0, -.10, -.47]));
  }
  dau.add(new THREE.Mesh(merge(dauParts), mauSac));
  const mat = new THREE.Mesh(matCong(.40, .66), flat(new THREE.MeshBasicMaterial({ map: veMat({ mi: i === 1 }), transparent: true })));
  mat.position.set(0, -.04, .07); dau.add(mat);
  phan.dau = dau;
  // tay áo phao + găng tay
  for (const s of [-1, 1]) {
    const tay = new THREE.Group(); tay.position.set(s * .40, 1.46, 0); g.add(tay);
    tay.add(new THREE.Mesh(merge([
      C(cau(.17, 12, 9), ao, [s * .05, -.06, 0]),
      C(ong(.125, .105, .34, 11), aoSang, [s * .09, -.30, 0], [0, 0, s * .18]),
      C(vong(.115, .045), '#ffffff', [s * .13, -.47, 0], [Math.PI / 2, 0, s * .18]),
      C(cau(.135, 12, 9), khan, [s * .16, -.60, 0], [0, 0, 0], [.92, 1.18, .92]),
      C(cau(.07, 9, 7), khan, [s * .05, -.56, .07])
    ]), mauSac));
    phan[s < 0 ? 'tayL' : 'tayR'] = tay;
  }
  // chân quần + ủng tuyết viền lông, đế rõ
  for (const s of [-1, 1]) {
    const chan = new THREE.Group(); chan.position.set(s * .18, .78, 0); g.add(chan);
    chan.add(new THREE.Mesh(merge([
      C(ong(.155, .135, .36, 11), '#2b3a8f', [0, -.16, 0]),
      C(ong(.125, .115, .30, 11), aoDam, [0, -.48, 0]),
      C(vong(.125, .045), '#ffffff', [0, -.36, 0], [Math.PI / 2, 0, 0]),
      C(cau(.145, 12, 9), aoDam, [0, -.68, .06], [0, 0, 0], [.98, .62, 1.6]),
      C(hop(.27, .08, .44), '#3c2a1a', [0, -.76, .07])
    ]), mauSac));
    phan[s < 0 ? 'chanL' : 'chanR'] = chan;
  }
  g.userData.phan = phan;
  return g;
}

// Rương quà bí mật: đóng kín có dấu "?" phát sáng ở mặt trước (không lộ quà),
// nắp mở được khi hứng; quà bật ra do game đặt riêng phía trên rương.
function texHoi() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 120);
  gr.addColorStop(0, 'rgba(255,225,120,.95)'); gr.addColorStop(.55, 'rgba(255,190,60,.45)'); gr.addColorStop(1, 'rgba(255,190,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.font = '800 170px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 18; g.strokeStyle = '#a85400'; g.strokeText('?', 128, 138);
  g.fillStyle = '#ffe14d'; g.fillText('?', 128, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let hoiTex = null;
export function taoRuong() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(merge([
    C(hop(1.05, .58, .72), '#c0392b', [0, .29, 0]),
    C(hop(1.12, .11, .78), '#96281b', [0, .56, 0]),
    C(hop(.15, .60, .76), '#ffd23f', [-.38, .29, 0]), C(hop(.15, .60, .76), '#ffd23f', [.38, .29, 0]),
    C(hop(.26, .34, .08), '#ffd23f', [0, .44, .38]),
    C(cau(.09, 10, 8), '#a85400', [0, .44, .43])
  ]), mauSac));
  const nap = new THREE.Group(); nap.position.set(0, .60, -.36); g.add(nap);
  nap.add(new THREE.Mesh(merge([
    C(ong(.37, .37, 1.05, 14), '#e74c3c', [0, .02, .36], [0, 0, Math.PI / 2], [1, 1, .60]),
    C(hop(.15, .28, .78), '#ffd23f', [-.38, .09, .36]), C(hop(.15, .28, .78), '#ffd23f', [.38, .09, .36]),
    C(cau(.13, 10, 8), '#ffffff', [0, .30, .36], [0, 0, 0], [1.6, .55, 1])   // tuyết trên nắp
  ]), mauSac));
  hoiTex ??= texHoi();
  const hoi = new THREE.Mesh(new THREE.PlaneGeometry(.95, .95),
    flat(new THREE.MeshBasicMaterial({ map: hoiTex, transparent: true, depthWrite: false })));
  hoi.position.set(0, .42, .44); g.add(hoi);
  g.userData = { nap, hoi };
  return g;
}

// 6 món quà trong rương, mỗi món 1 hình gộp, gốc ở đáy, cao khoảng 0,9–1,1 đơn vị
export function taoQua(id) {
  const g = new THREE.Group(); let parts = [];
  if (id === 'o-to') {
    parts = [
      C(hop(1.15, .34, .58), '#e63b2e', [0, .34, 0]),
      C(hop(.62, .34, .54), '#ff6b5e', [-.05, .64, 0]),
      C(hop(.54, .24, .56), '#bfe9ff', [-.05, .66, 0]),
      C(hop(.16, .10, .60), '#ffd23f', [.56, .30, 0]),
      C(cau(.09, 10, 8), '#ffe14d', [.60, .40, .18]), C(cau(.09, 10, 8), '#ffe14d', [.60, .40, -.18])
    ];
    for (const x of [-.38, .38]) for (const z of [-.30, .30]) {
      parts.push(C(ong(.19, .19, .13, 14), '#2a2a3a', [x, .19, z], [Math.PI / 2, 0, 0]));
      parts.push(C(ong(.09, .09, .15, 10), '#ffd23f', [x, .19, z], [Math.PI / 2, 0, 0]));
    }
  } else if (id === 'rubik') {
    const mau = ['#e63b2e', '#ff8a2b', '#ffd23f', '#2ee66b', '#2ec4ff', '#ffffff'];
    parts = [C(hop(.86, .86, .86), '#2a2a3a', [0, .48, 0])];
    let k = 0;
    for (const mặt of [[0, 0, .445, 0, 0], [0, 0, -.445, 0, Math.PI], [.445, 0, 0, 0, Math.PI / 2], [-.445, 0, 0, 0, -Math.PI / 2], [0, .445, 0, -Math.PI / 2, 0]]) {
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const [mx, my, mz, rx, ry] = mặt;
        const x = mx + (mz ? a * .28 : 0), y = .48 + my + (my ? 0 : b * .28), z = mz + (mx ? a * .28 : my ? b * .28 : 0);
        parts.push(C(hop(.24, .24, .03), mau[(k++ * 7 + a + b + 6) % 6], [x, y, z], [rx, ry, 0]));
      }
    }
  } else if (id === 'cupcake') {
    parts = [
      C(ong(.34, .24, .44, 14), '#ff5f9e', [0, .22, 0]),
      C(ong(.30, .26, .10, 14), '#ffd23f', [0, .42, 0]),
      C(cau(.38, 16, 12), '#fff3f8', [0, .58, 0], [0, 0, 0], [1, .72, 1]),
      C(cau(.27, 14, 10), '#ffe3ee', [0, .78, 0], [0, 0, 0], [1, .75, 1]),
      C(cau(.13, 12, 9), '#e63b2e', [0, 1.0, 0]),
      C(ong(.025, .025, .22, 6), '#2e7d32', [.05, 1.12, 0], [0, 0, -.5])
    ];
    const keo = ['#e63b2e', '#2ec4ff', '#ffd23f', '#2ee66b', '#a884ff'];
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4, r = .16 + (j % 3) * .08;
      parts.push(C(hop(.09, .03, .03), keo[j % 5], [Math.cos(a) * r, .72 + (j % 4) * .07, Math.sin(a) * r], [0, a, .6]));
    }
  } else if (id === 'keo-mut') {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    for (let j = 0; j < 24; j++) {
      x.fillStyle = j % 2 ? '#ff5f9e' : '#ffffff';
      x.beginPath(); x.moveTo(128, 128);
      x.arc(128, 128, 126, j * Math.PI / 12, (j + 1) * Math.PI / 12); x.fill();
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const dauKeo = new THREE.Mesh(flat(new THREE.CylinderGeometry(.42, .42, .13, 26)),
      flat(new THREE.MeshPhongMaterial({ map: tex, shininess: 70, specular: 0x666666 })));
    dauKeo.rotation.x = Math.PI / 2; dauKeo.position.y = .78; g.add(dauKeo);
    parts = [C(ong(.045, .045, .62, 8), '#ffffff', [0, .30, 0]), C(vong(.42, .045, 26), '#ff2e7e', [0, .78, 0])];
  } else if (id === 'gau-bong') {
    const long = '#b07a45', nhat = '#e8c39a';
    parts = [
      C(cau(.36, 16, 12), long, [0, .42, 0], [0, 0, 0], [1, 1.05, .88]),
      C(cau(.25, 14, 10), nhat, [0, .40, .22], [0, 0, 0], [.85, 1, .55]),
      C(cau(.30, 18, 14), long, [0, .94, 0]),
      C(cau(.13, 11, 8), long, [-.24, 1.16, 0]), C(cau(.13, 11, 8), long, [.24, 1.16, 0]),
      C(cau(.075, 9, 7), nhat, [-.24, 1.16, .08]), C(cau(.075, 9, 7), nhat, [.24, 1.16, .08]),
      C(cau(.15, 12, 9), nhat, [0, .86, .24], [0, 0, 0], [1.15, .8, .7]),
      C(cau(.055, 9, 7), '#3a2110', [0, .92, .37]),
      C(cau(.045, 9, 7), '#1c0f04', [-.12, 1.02, .26]), C(cau(.045, 9, 7), '#1c0f04', [.12, 1.02, .26]),
      C(vong(.17, .055, 16), '#e63b2e', [0, .72, .10], [Math.PI / 2.4, 0, 0])
    ];
    for (const s of [-1, 1]) {
      parts.push(C(ong(.11, .09, .42, 10), long, [s * .40, .55, .05], [0, 0, s * .85]));
      parts.push(C(cau(.16, 12, 9), long, [s * .26, .14, .16], [0, 0, 0], [1, .72, 1.35]));
      parts.push(C(cau(.10, 10, 8), nhat, [s * .26, .12, .34], [0, 0, 0], [1, .6, .5]));
    }
  } else { // ten-lua
    parts = [
      C(ong(.21, .26, .72, 14), '#e8ecf5', [0, .55, 0]),
      C(non(.21, .36, 14), '#e63b2e', [0, 1.09, 0]),
      C(ong(.13, .13, .06, 14), '#2ec4ff', [0, .72, .22], [Math.PI / 2, 0, 0]),
      C(vong(.135, .035, 16), '#ffd23f', [0, .72, .24]),
      C(ong(.27, .27, .12, 14), '#ffd23f', [0, .24, 0]),
      C(non(.15, .34, 10), '#ff8a2b', [0, .02, 0], [Math.PI, 0, 0])
    ];
    for (let j = 0; j < 3; j++) {
      const a = j * Math.PI * 2 / 3 + .5;
      parts.push(C(hop(.05, .38, .30), '#e63b2e', [Math.cos(a) * .30, .30, Math.sin(a) * .30], [0, -a, 0]));
    }
  }
  g.add(new THREE.Mesh(merge(parts), mauSac));
  return g;
}

// Bóng tuyết: cầu trắng vệt xoáy xanh nhạt, xoay khi lăn (dùng theo lô InstancedMesh)
export function texBongTuyet() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = 'rgba(140,190,240,.85)'; g.lineWidth = 9; g.lineCap = 'round';
  for (let j = 0; j < 5; j++) {
    g.beginPath();
    g.arc(30 + j * 52, 34 + (j % 2) * 58, 20, j, j + 4.2);
    g.stroke();
  }
  g.fillStyle = 'rgba(190,220,250,.8)';
  for (let j = 0; j < 26; j++) { g.beginPath(); g.arc((j * 47) % 256, (j * 31) % 128, 3 + j % 4, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const hinhBong = () => new THREE.SphereGeometry(.55, 18, 14);
export const hinhSao = () => {
  const hinh = new THREE.Shape();
  for (let k = 0; k < 10; k++) {
    const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? .17 : .40;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    k ? hinh.lineTo(x, y) : hinh.moveTo(x, y);
  }
  hinh.closePath();
  return new THREE.ExtrudeGeometry(hinh, { depth: .14, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 1 }).center();
};
export const hinhGiay = () => new THREE.BoxGeometry(.16, .10, .02);
export const hinhHat = () => new THREE.SphereGeometry(.11, 8, 6);
export const hinhBongMo = () => new THREE.CircleGeometry(.62, 18).rotateX(-Math.PI / 2.6);
export { basic };
