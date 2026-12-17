// Bộ đồ nghề 3D dùng chung: uốn cong mặt đường, gộp hình để ít lần vẽ, tự chỉnh chất lượng.
import * as THREE from 'three';
import { stage } from './stage.js';
import { perf } from './perf.js';

// Vật liệu có defines.KHONG_CONG thì giữ thẳng (game bóng bàn).
// Mọi vật ở xa cong xuống như quả địa cầu: đẹp và giấu được chỗ vật xuất hiện
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;',
  '#ifndef KHONG_CONG\nmvPosition.y -= mvPosition.z * mvPosition.z * 0.0017;\n#endif\ngl_Position = projectionMatrix * mvPosition;');

let renderer = null;
export function getRenderer(canvas) {
  if (!renderer) { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }); renderer.setClearColor(0x8fd8ff); }
  return renderer;
}

// Gộp nhiều khối nhỏ thành 1 hình có màu sẵn. parts: [geometry, màu, [x,y,z], [xoay], [co giãn]]
export function merge(parts) {
  const P = [], N = [], C = [], m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (const [geo, col, pos = [0, 0, 0], rot = [0, 0, 0], sc = 1] of parts) {
    const s = Array.isArray(sc) ? sc : [sc, sc, sc];
    const g = (geo.index ? geo.toNonIndexed() : geo.clone());
    g.applyMatrix4(m.compose(new THREE.Vector3(...pos), q.setFromEuler(e.set(...rot)), new THREE.Vector3(...s)));
    c.set(col); const n = g.attributes.position.count;
    P.push(g.attributes.position.array); N.push(g.attributes.normal.array);
    const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); C.push(a); g.dispose();
  }
  const join = L => { const o = new Float32Array(L.reduce((s, a) => s + a.length, 0)); let k = 0; for (const a of L) { o.set(a, k); k += a.length; } return new THREE.BufferAttribute(o, 3); };
  const out = new THREE.BufferGeometry(); out.setAttribute('position', join(P)); out.setAttribute('normal', join(N)); out.setAttribute('color', join(C)); return out;
}

// Nhóm vật giống nhau, vẽ một lần. Mỗi khung: begin() → put(...) → end()
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export class Batch {
  constructor(scene, geo, mat, max) { this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.frustumCulled = false; this.max = max; this.n = 0; scene.add(this.mesh); }
  begin() { this.n = 0; }
  put(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, color = null, rx = 0, rz = 0) {
    if (this.n >= this.max) return;
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); this.mesh.setMatrixAt(this.n, _m);
    if (color) this.mesh.setColorAt(this.n, color); this.n++;
  }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; }
}

// Tự chỉnh độ nét theo FPS. TV nhận khoảng 1440×810 điểm cho khung game nên vẽ cao hơn cũng phí.
const LV = [810, 720, 630, 540, 450];
export class Quality {
  constructor(r, camera, fov = 50) { this.r = r; this.cam = camera; this.fov = fov; this.lv = 0; this.ceil = 0; this.ve = 0; this.acc = 0; this.n = 0; this.good = 0; this.apply(); this.off = stage.on(() => this.apply()); }
  get low() { return this.lv >= 3; }
  apply() {
    const { w, h } = stage; if (!w || !h) return; const a = w / h;
    this.r.setPixelRatio(Math.min(LV[this.lv] / h, devicePixelRatio || 1, 2)); this.r.setSize(w, h, false);
    this.cam.aspect = a; // khung 4:3: mở góc dọc để vẫn thấy đủ hai đường chạy
    const t = Math.tan(this.fov * Math.PI / 360); this.cam.fov = Math.atan(t * Math.max(1, (16 / 9) / a)) * 360 / Math.PI; this.cam.updateProjectionMatrix();
    perf.note = `· nét ${Math.round(this.r.domElement.width)}×${Math.round(this.r.domElement.height)}`;
  }
  // Màn ít chuyển động (menu, xếp chỗ, kết quả, tạm dừng): chỉ vẽ 30 hình/giây cho iPad đỡ nóng. Trả về true = bỏ qua khung này
  bo(now, cham) {
    if (cham && now - this.ve < 28) return true;
    this.ve = now; this.cham = cham; perf.daVe(); return false;
  }
  frame(dt) {
    if (this.cham) { this.acc = this.n = 0; return; } // đang cố ý vẽ chậm: không hạ độ nét
    if (dt > 0.5) return; this.acc += dt; this.n++;
    if (this.acc < 1.5) return; const fps = this.n / this.acc; this.acc = this.n = 0;
    if (fps < 42 && this.lv < LV.length - 1) { this.lv++; this.ceil = Math.max(this.ceil, this.lv); this.good = 0; this.apply(); }
    else if (fps > 56 && this.lv > this.ceil && ++this.good >= 6) { this.lv--; this.good = 0; this.apply(); }
  }
  dispose() { this.off(); }
}
