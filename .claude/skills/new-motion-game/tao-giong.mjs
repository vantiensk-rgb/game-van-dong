// Tạo câu đọc tiếng Việt (giọng B: cao, vui) vào shared/voice/. Chạy từ thư mục gốc dự án:
//   node .claude/skills/new-motion-game/tao-giong.mjs ten-file "Câu cần đọc!"
// Tiếng Anh Mỹ: thêm thư mục và tên giọng, ví dụ  tao-giong.mjs en-cat "cat." games/08-hoc-tieng-anh/giong kristin
// Giọng kristin, ljspeech học bằng nhãn âm Anh ("en") trên băng người Mỹ: KHÔNG đổi sang "en-us", sẽ gặp âm chưa học (æ, oʊ) và đọc sai.
// Cần Piper và giọng vi_VN-vais1000-medium trong xem-thu/cong-cu/ (không lên repo; nguồn tải: shared/voice/README.md).
// Giọng cần Piper 1.5+, bản Windows 1.2 không hiểu 5 âm ghép, nên cấu hình am.json đã bỏ chúng. Câu nào dính sẽ được báo.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const [ten, cau, dir = 'shared/voice', tieng = 'vi'] = process.argv.slice(2), EN = tieng !== 'vi', C = path.resolve('xem-thu/cong-cu'), raw = path.join(C, 'raw.wav'), PIT = EN ? 1.04 : 1.14, MS = .26;
if (!/^[a-z0-9-]+$/.test(ten || '') || !cau) { console.log('Cách dùng: node tao-giong.mjs ten-file "Câu cần đọc!"'); process.exit(1); }
const run = len => { const r = spawnSync(path.join(C, 'piper/piper.exe'), ['-m', C + `/giong/${tieng}.onnx`, '-c', C + (EN ? `/giong/${tieng}.onnx.json` : '/giong/am.json'), '--json-input', '--debug', '--length_scale', len.toFixed(2), '--noise_scale', '0.5', '--noise_w', '0.333', '--sentence_silence', '0.12'], { input: JSON.stringify({ text: cau, output_file: raw.replaceAll('\\', '/') }) + '\n', encoding: 'utf8' }); if (r.error) throw r.error; if (r.status) throw Error(r.stderr.slice(-400)); return r.stderr + r.stdout; };
const doc = () => { // đọc WAV, nâng cao độ, cắt lặng, chỉnh đều âm lượng
  const b = fs.readFileSync(raw); let p = 12; while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
  const sr = b.readUInt32LE(24), n = Math.min(b.readUInt32LE(p + 4), b.length - p - 8) >> 1, s = i => i < n ? b.readInt16LE(p + 8 + i * 2) / 32768 : 0; let d = Float32Array.from({ length: Math.floor(n / PIT) }, (_, i) => { const x = i * PIT, j = x | 0; return s(j) + (s(j + 1) - s(j)) * (x - j); });
  let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); let a = 0, z = d.length - 1; while (Math.abs(d[a]) < pk * .03) a++; while (Math.abs(d[z]) < pk * .03) z--; d = d.slice(Math.max(0, a - sr * .02 | 0), z + sr * .06 | 0).map(v => v * .9 / pk);
  const f = sr * .01 | 0; for (let i = 0; i < f; i++) { d[i] *= i / f; d[d.length - 1 - i] *= i / f; } return { d, sr };
};
const am = run((EN ? 1.5 : 1.3) * PIT), syl = cau.trim().split(/\s+/).length, want = syl * MS + (syl < 3 ? .16 : .1); let { d, sr } = doc(); if (!EN) run(Math.min(2.1 * PIT, Math.max(PIT, 1.3 * PIT * want / (d.length / sr)))); if (!EN) ({ d, sr } = doc()); // câu ngắn bị đọc quá nhanh nên phải giãn ra
if (!EN && /aɪ|aʊ|ɔɪ|eɪ|oʊ/.test(am)) console.log('CẢNH BÁO: câu có âm ghép, nghe kỹ lại');
const o = Buffer.alloc(44 + d.length * 2); o.write('RIFF', 0); o.writeUInt32LE(36 + d.length * 2, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(1, 22); o.writeUInt32LE(sr, 24); o.writeUInt32LE(sr * 2, 28); o.writeUInt16LE(2, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(d.length * 2, 40); d.forEach((v, i) => o.writeInt16LE(Math.round(v * 32767), 44 + i * 2));
const f = `${dir}/${ten}.wav`; fs.writeFileSync(f, o); (await import('./len-48k.mjs')).len48k(f); // lên 48 kHz cho TV fs.rmSync(raw, { force: true }); console.log(`${f} · ${(d.length / sr).toFixed(2)} giây. ${dir !== 'shared/voice' ? '' : `Nhớ thêm '${cau.replace(/[!.]+$/, '')}': '${ten}' vào CAU trong shared/audio.js và gửi người dùng nghe.`}`);
