// Chạy AI ở luồng riêng để không làm khựng hình.
// Phải là worker "thường" (không phải module) vì MediaPipe nạp wasm bằng importScripts.
const VER = '0.10.21';
const BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
let lm = null, lastTs = 0;

async function init(n) {
  const { FilesetResolver, PoseLandmarker } = await import(`${BASE}/vision_bundle.mjs`);
  const fs = await FilesetResolver.forVisionTasks(`${BASE}/wasm`);
  const make = d => PoseLandmarker.createFromOptions(fs, {
    baseOptions: { modelAssetPath: MODEL, delegate: d }, runningMode: 'VIDEO', numPoses: n,
    minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5
  });
  try { lm = await make('GPU'); return 'GPU'; } catch (e) { lm = await make('CPU'); return 'CPU'; }
}

self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.t === 'init') self.postMessage({ t: 'ready', backend: await init(m.n) });
    else if (m.t === 'n') await lm.setOptions({ numPoses: m.n });
    else if (m.t === 'frame') {
      const t0 = performance.now();
      const ts = Math.max(lastTs + 1, t0); lastTs = ts;
      let r;
      try { r = lm.detectForVideo(m.bmp, ts); } finally { m.bmp.close(); }
      self.postMessage({ t: 'pose', lms: r.landmarks || [], ms: performance.now() - t0 });
    }
  } catch (err) {
    self.postMessage({ t: 'error', at: m.t, msg: String(err && err.message || err) });
  }
};
