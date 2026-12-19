// Nhân vật 3D của game Đèn xanh đèn đỏ: hai bé, búp bê khổng lồ, rương sao, cột đèn.
// Mặt vẽ chi tiết bằng canvas (mắt to bóng, mày, mũi, miệng cười, má hồng) dán lên mặt cong
// ôm đầu, tóc tạo lọn bằng khối 3D. Mỗi chi gộp thành 1 hình để ít lần vẽ, không bóng đổ thật.
import * as THREE from 'three';
import { merge } from '../../shared/kit3d.js';

const flat = m => { m.defines = { KHONG_CONG: 1 }; return m; };
export const phong = o => flat(new THREE.MeshPhongMaterial({ shininess: 60, specular: 0x555555, ...o }));
export const mauSac = phong({ vertexColors: true });
const basic = o => flat(new THREE.MeshBasicMaterial(o));

// ---- texture mặt hoạt hình: nền trong suốt, vẽ mắt/mày/mũi/miệng/má ----
function veMat({ mi = true, moi = '#e2543e', mat = '#5a3418' } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const matVe = (cx, cy) => {
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, cy, 52, 66, 0, 0, 7); g.fill();
    const gr = g.createRadialGradient(cx, cy + 6, 6, cx, cy + 6, 44);
    gr.addColorStop(0, '#8a5a2b'); gr.addColorStop(.7, mat); gr.addColorStop(1, '#2c1a08');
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
  // miệng cười mở: răng trắng, lưỡi hồng
  g.fillStyle = '#7c2d1e'; g.beginPath(); g.ellipse(256, 352, 62, 46, 0, 0, Math.PI); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(256, 352, 58, 20, 0, 0, Math.PI); g.closePath(); g.fill();
  g.fillStyle = '#ff8fa3'; g.beginPath(); g.ellipse(256, 384, 36, 16, 0, 0, Math.PI); g.closePath(); g.fill();
  g.strokeStyle = moi; g.lineWidth = 9; g.beginPath(); g.ellipse(256, 352, 62, 46, 0, Math.PI * .04, Math.PI * .96); g.stroke();
  for (const cx of [84, 428]) {
    const gr = g.createRadialGradient(cx, 330, 4, cx, 330, 46);
    gr.addColorStop(0, 'rgba(255,120,150,.75)'); gr.addColorStop(1, 'rgba(255,120,150,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, 330, 46, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// Mặt cong ôm đầu: mặt phẳng uốn theo cung tròn, đặt trước đầu (hướng +z)
function matCong(r, cao) {
  const geo = new THREE.PlaneGeometry(r * 1.72, cao, 14, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sqrt(Math.max(0.001, r * r - x * x)) - r * 0.18); }
  geo.computeVertexNormals(); return geo;
}

const C = (geo, col, pos, rot, sc) => [geo, col, pos, rot, sc];
const cau = (r, w = 14, h = 11) => new THREE.SphereGeometry(r, w, h);
const ong = (r1, r2, h, s = 10) => new THREE.CylinderGeometry(r1, r2, h, s);
const hop = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const non = (r, h, s = 10) => new THREE.ConeGeometry(r, h, s);

// Tóc tạo lọn: nhiều chóp vuốt quanh đỉnh đầu, có lọn sáng màu hơn làm vệt sáng
function tocLon(mau, sang, r, kieu) {
  const parts = [C(cau(r * 1.04, 16, 12), mau, [0, r * .36, -r * .24], [0, 0, 0], [1, .85, 1])];
  const lon = kieu === 'bui' ? 7 : 9;
  for (let i = 0; i < lon; i++) {
    const a = (i / (lon - 1) - .5) * 2.1, x = Math.sin(a) * r * .82, y = r * (.78 - Math.abs(a) * .18);
    parts.push(C(non(r * .34, r * .95, 8), i % 3 === 1 ? sang : mau, [x, y + r * .12, r * .20], [0.55, 0, -a * .8]));
  }
  for (const s of [-1, 1]) parts.push(C(cau(r * .42, 10, 8), mau, [s * r * .92, r * .1, -r * .05], [0, 0, 0], [.55, 1.25, .8])); // tóc hai bên tai
  if (kieu === 'duoi') { // đuôi ngựa bé Cam
    parts.push(C(cau(r * .5, 12, 10), mau, [0, r * .95, -r * .75]));
    parts.push(C(non(r * .42, r * 1.7, 9), mau, [0, r * .25, -r * 1.05], [2.75, 0, 0]));
    parts.push(C(cau(r * .3, 10, 8), sang, [0, r * .55, -r * 1.02], [0, 0, 0], [.7, 1.5, .7]));
  }
  if (kieu === 'bui') parts.push(C(cau(r * .62, 14, 11), mau, [0, r * 1.28, -r * .25])); // búi tóc búp bê
  return merge(parts);
}
function noHong(r) { // nơ lớn trên búi/đuôi tóc
  const parts = [];
  for (const s of [-1, 1]) parts.push(C(cau(r, 12, 9), '#ff5f9e', [s * r * 1.05, 0, 0], [0, 0, s * .5], [1.25, .72, .42]));
  parts.push(C(cau(r * .52, 10, 8), '#ff2e7e', [0, 0, r * .18]));
  return merge(parts);
}

// Một bé: cao khoảng 2,2 đơn vị, gốc ở mặt đất. i=0 xanh (tóc vuốt), i=1 cam (đuôi ngựa + nơ).
export function taoBe(i) {
  const ao = i ? '#ff8a2b' : '#2ec4ff', aoDam = i ? '#e06f14' : '#1499d6', da = '#ffd9b3';
  const toc = i ? '#5a3418' : '#3d2412', tocSang = i ? '#8a5a2b' : '#6b4423';
  const g = new THREE.Group(), phan = {};
  // thân: áo có ngôi sao ngực, quần, cổ
  const than = new THREE.Mesh(merge([
    C(ong(.30, .36, .62, 14), ao, [0, 1.18, 0]),
    C(cau(.36, 14, 10), ao, [0, 1.46, 0], [0, 0, 0], [1, .62, .88]),
    C(ong(.34, .38, .30, 14), '#2b3a8f', [0, .82, 0]),
    C(ong(.11, .13, .18, 10), da, [0, 1.60, 0]),
    C(new THREE.OctahedronGeometry(.13), '#ffd23f', [0, 1.28, .33], [0, 0, 0], [1, 1.25, .35])
  ]), mauSac); g.add(than);
  // đầu + mặt + tóc + tai
  const dau = new THREE.Group(); dau.position.y = 1.94; g.add(dau);
  dau.add(new THREE.Mesh(merge([
    C(cau(.40, 20, 16), da, [0, 0, 0], [0, 0, 0], [.94, 1, .92]),
    C(cau(.11, 10, 8), da, [-.38, -.02, 0]), C(cau(.11, 10, 8), da, [.38, -.02, 0])
  ]), mauSac));
  const mat = new THREE.Mesh(matCong(.40, .66), flat(new THREE.MeshBasicMaterial({ map: veMat({ mi: i === 1 }), transparent: true })));
  mat.position.set(0, -.03, .07); dau.add(mat);
  dau.add(new THREE.Mesh(tocLon(toc, tocSang, .40, i ? 'duoi' : 'vuot'), mauSac));
  if (i) { const no = new THREE.Mesh(noHong(.13), mauSac); no.position.set(0, .48, -.34); dau.add(no); }
  phan.dau = dau;
  // tay: khớp vai, ống tay áo + cẳng tay + bàn tay có ngón đơn giản
  for (const s of [-1, 1]) {
    const tay = new THREE.Group(); tay.position.set(s * .36, 1.44, 0); g.add(tay);
    const parts = [
      C(cau(.15, 12, 9), aoDam, [s * .04, -.05, 0]),
      C(ong(.105, .09, .42, 10), da, [s * .07, -.34, 0], [0, 0, s * .16]),
      C(cau(.115, 11, 9), da, [s * .11, -.60, 0], [0, 0, 0], [.9, 1.15, .9])
    ];
    for (let f = 0; f < 3; f++) parts.push(C(ong(.028, .024, .13, 6), da, [s * .11 + (f - 1) * .055, -.74, .02], [.25, 0, (f - 1) * .18]));
    tay.add(new THREE.Mesh(merge(parts), mauSac));
    phan[s < 0 ? 'tayL' : 'tayR'] = tay;
  }
  // chân: khớp hông, đùi quần ngắn + cẳng chân + giày có đế và dây
  for (const s of [-1, 1]) {
    const chan = new THREE.Group(); chan.position.set(s * .17, .78, 0); g.add(chan);
    chan.add(new THREE.Mesh(merge([
      C(ong(.145, .125, .34, 11), '#2b3a8f', [0, -.15, 0]),
      C(ong(.105, .09, .36, 10), da, [0, -.48, 0]),
      C(cau(.13, 12, 9), '#ffffff', [0, -.70, .05], [0, 0, 0], [.95, .62, 1.55]),
      C(hop(.24, .07, .40), aoDam, [0, -.76, .06]),
      C(hop(.16, .035, .05), ao, [0, -.63, .13], [.5, 0, 0]),
      C(hop(.16, .035, .05), ao, [0, -.66, .05], [.5, 0, 0])
    ]), mauSac));
    phan[s < 0 ? 'chanL' : 'chanR'] = chan;
  }
  g.userData.phan = phan;
  return g;
}

// Búp bê khổng lồ tự thiết kế: váy xanh ngọc chấm bi, tóc búi nơ hồng, mặt cười hiền. Cao ~4,4.
export function taoBupBe() {
  const da = '#ffe3c2', toc = '#4a2c14', tocSang = '#7a4a22';
  const g = new THREE.Group(), phan = {};
  // váy chấm bi vẽ texture
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); x.fillStyle = '#12b5a5'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#ffffff';
  for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(k * 44 + (r % 2) * 22 + 10, r * 44 + 18, 9, 0, 7); x.fill(); }
  const vayTex = new THREE.CanvasTexture(c); vayTex.colorSpace = THREE.SRGBColorSpace;
  vayTex.wrapS = vayTex.wrapT = THREE.RepeatWrapping; vayTex.repeat.set(3, 1.4);
  const vay = new THREE.Mesh(flat(new THREE.CylinderGeometry(.52, 1.18, 1.85, 22, 1, true)),
    flat(new THREE.MeshPhongMaterial({ map: vayTex, shininess: 55, specular: 0x444444, side: THREE.DoubleSide })));
  vay.position.y = 1.55; g.add(vay);
  g.add(new THREE.Mesh(merge([
    C(ong(.50, .56, .72, 16), '#0e9c8c', [0, 2.78, 0]),
    C(cau(.56, 16, 11), '#0e9c8c', [0, 3.10, 0], [0, 0, 0], [1, .6, .88]),
    C(ong(.58, .58, .16, 18), '#ff5f9e', [0, 2.44, 0]),
    C(new THREE.OctahedronGeometry(.20), '#ffd23f', [0, 2.82, .52], [0, 0, 0], [1, 1.25, .35]),
    C(ong(.15, .17, .24, 10), da, [0, 3.32, 0])
  ]), mauSac));
  const dau = new THREE.Group(); dau.position.y = 3.86; g.add(dau);
  dau.add(new THREE.Mesh(merge([
    C(cau(.58, 22, 17), da, [0, 0, 0], [0, 0, 0], [.94, 1, .92]),
    C(cau(.15, 10, 8), da, [-.55, -.03, 0]), C(cau(.15, 10, 8), da, [.55, -.03, 0])
  ]), mauSac));
  const mat = new THREE.Mesh(matCong(.58, .96), flat(new THREE.MeshBasicMaterial({ map: veMat({ mi: true, moi: '#ff5f9e' }), transparent: true })));
  mat.position.set(0, -.04, .10); dau.add(mat);
  dau.add(new THREE.Mesh(tocLon(toc, tocSang, .58, 'bui'), mauSac));
  const no = new THREE.Mesh(noHong(.20), mauSac); no.position.set(0, .92, -.08); dau.add(no);
  phan.dau = dau;
  for (const s of [-1, 1]) {
    const tay = new THREE.Group(); tay.position.set(s * .54, 3.02, 0); g.add(tay);
    tay.add(new THREE.Mesh(merge([
      C(cau(.21, 12, 9), '#0e9c8c', [s * .05, -.06, 0]),
      C(ong(.14, .115, .78, 10), da, [s * .10, -.52, 0], [0, 0, s * .13]),
      C(cau(.15, 11, 9), da, [s * .16, -.98, 0], [0, 0, 0], [.9, 1.15, .9])
    ]), mauSac));
    tay.rotation.z = s * .16; phan[s < 0 ? 'tayL' : 'tayR'] = tay;
    const chan = new THREE.Group(); chan.position.set(s * .26, .72, 0); g.add(chan);
    chan.add(new THREE.Mesh(merge([
      C(ong(.16, .13, .62, 11), '#ffffff', [0, -.30, 0]),
      C(cau(.18, 12, 9), '#ff5f9e', [0, -.66, .07], [0, 0, 0], [.95, .6, 1.55]),
      C(hop(.32, .08, .52), '#d63d7c', [0, -.74, .08])
    ]), mauSac));
    phan[s < 0 ? 'chanL' : 'chanR'] = chan;
  }
  g.userData.phan = phan;
  return g;
}

// Rương sao ở đích: thân + nắp mở được + sao vàng bên trong
export function taoRuong() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(merge([
    C(hop(1.15, .62, .78), '#8a5a2b', [0, .31, 0]),
    C(hop(1.22, .12, .84), '#6b4423', [0, .60, 0]),
    C(hop(.16, .64, .82), '#ffd23f', [-.42, .31, 0]), C(hop(.16, .64, .82), '#ffd23f', [.42, .31, 0]),
    C(hop(.24, .30, .08), '#ffd23f', [0, .48, .42]),
    C(new THREE.OctahedronGeometry(.17), '#ffe14d', [0, .50, .44], [0, 0, 0], [1, 1.25, .4])
  ]), mauSac));
  const nap = new THREE.Group(); nap.position.set(0, .64, -.39); g.add(nap);
  nap.add(new THREE.Mesh(merge([
    C(ong(.40, .40, 1.15, 14), '#a06a33', [0, .02, .39], [0, 0, Math.PI / 2], [1, 1, .62]),
    C(hop(.16, .30, .84), '#ffd23f', [-.42, .10, .39]), C(hop(.16, .30, .84), '#ffd23f', [.42, .10, .39])
  ]), mauSac));
  const saoTrong = new THREE.Mesh(merge([0, 1, 2, 3, 4].map(k =>
    C(new THREE.OctahedronGeometry(.16), '#ffe14d', [(k - 2) * .22, .72 + (k % 2) * .12, (k % 3 - 1) * .16], [0, k, 0], [1, 1.3, .45]))), mauSac);
  saoTrong.visible = false; g.add(saoTrong);
  g.userData = { nap, saoTrong };
  return g;
}

// Cột đèn nhỏ cạnh búp bê: 3 mắt đèn đỏ/vàng/xanh, trả về vật liệu để bật/tắt + quầng sáng
export function taoCotDen() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(merge([
    C(ong(.07, .09, 2.5, 10), '#3c4a63', [0, 1.25, 0]),
    C(cau(.30, 12, 8), '#3c4a63', [0, .06, 0], [0, 0, 0], [1.4, .35, 1.4]),
    C(hop(.52, 1.42, .34), '#2a3550', [0, 3.05, 0]),
    C(hop(.60, .12, .42), '#ffd23f', [0, 3.82, 0])
  ]), mauSac));
  const den = {};
  [['do', '#ff3b30', 3.48], ['vang', '#ffb800', 3.05], ['xanh', '#2ee66b', 2.62]].forEach(([k, col, y]) => {
    const m = basic({ color: col });
    const b = new THREE.Mesh(cau(.165, 16, 12), m); b.position.set(0, y, .15); g.add(b);
    den[k] = { mat: m, mau: new THREE.Color(col), y };
  });
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const quang = new THREE.Sprite(flat(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  })));
  quang.scale.setScalar(1.7); quang.position.set(0, 2.62, .3); g.add(quang);
  g.userData = { den, quang };
  return g;
}
export const hinhSao = () => new THREE.OctahedronGeometry(.16);
export const hinhGiay = () => new THREE.BoxGeometry(.16, .10, .02);
export const hinhBui = () => new THREE.SphereGeometry(.14, 8, 6);
