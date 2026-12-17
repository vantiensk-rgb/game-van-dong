// Chuyển file giọng đọc WAV (16 bit, mono) sang 48 kHz bằng bộ lọc sinc chất lượng cao.
// Lý do: TV qua HDMI chạy 48 kHz; để Safari tự đổi từ 22 kHz lúc phát thì giọng nghe méo trên loa TV (bài học 47).
//   node .claude/skills/new-motion-game/len-48k.mjs shared/voice games/08-hoc-tieng-anh/giong
// File đã là 48 kHz thì bỏ qua. tao-giong.mjs và tao-giong-tu.mjs tự gọi sau khi tạo.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const RA = 48000, W = 32; // W: số mẫu mỗi bên của bộ lọc
function i0(x) { let s = 1, t = 1; for (let k = 1; k < 30; k++) { t *= (x / 2 / k) ** 2; s += t; } return s; }
const KB = 8.6, I0B = i0(KB), kaiser = u => Math.abs(u) >= 1 ? 0 : i0(KB * Math.sqrt(1 - u * u)) / I0B, sinc = x => x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
export function len48k(f) {
  const b = fs.readFileSync(f); if (b.toString('ascii', 0, 4) !== 'RIFF' || b.readUInt16LE(20) !== 1 || b.readUInt16LE(34) !== 16 || b.readUInt16LE(22) !== 1) return console.log('bỏ qua (không phải WAV 16 bit mono):', f), false;
  const sr = b.readUInt32LE(24); if (sr === RA) return false;
  let i = 12; while (i < b.length && b.toString('ascii', i, i + 4) !== 'data') i += 8 + b.readUInt32LE(i + 4);
  const n = Math.floor(Math.min(b.readUInt32LE(i + 4), b.length - i - 8) / 2), x = new Float64Array(n); for (let k = 0; k < n; k++) x[k] = b.readInt16LE(i + 8 + k * 2) / 32768;
  const r = RA / sr, fc = Math.min(1, r) * .96, m = Math.floor(n * r), o = Buffer.alloc(44 + m * 2), w = W / Math.min(1, r);
  for (let j = 0; j < m; j++) {
    const t = j / r, k0 = Math.ceil(t - w), k1 = Math.floor(t + w); let s = 0;
    for (let k = Math.max(0, k0); k <= Math.min(n - 1, k1); k++) { const d = t - k; s += x[k] * fc * sinc(fc * d) * kaiser(d / (w + 1)); }
    o.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(s * 32768))), 44 + j * 2);
  }
  o.write('RIFF', 0); o.writeUInt32LE(36 + m * 2, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(1, 22); o.writeUInt32LE(RA, 24); o.writeUInt32LE(RA * 2, 28); o.writeUInt16LE(2, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(m * 2, 40);
  fs.writeFileSync(f, o); return true;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let so = 0; for (const d of process.argv.slice(2)) for (const f of fs.readdirSync(d)) if (f.endsWith('.wav') && len48k(path.join(d, f))) so++;
  console.log(`đã chuyển ${so} file sang 48 kHz`);
}
