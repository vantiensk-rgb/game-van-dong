// Tạo giọng đọc cho mọi từ còn thiếu của game 08: en-<từ>.wav, vi-<từ>.wav, chu-<a..z>.wav. Chạy từ thư mục gốc:
//   node .claude/skills/new-motion-game/tao-giong-tu.mjs [giọng] [thư mục]
// Muốn tạo lại từ nào thì xóa file đó trước. Tiếng Anh: mỗi từ 8 bản, bộ nghe của Windows chấm, lấy bản rõ nhất.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const { CHU_DE } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync('games/08-hoc-tieng-anh/tu-vung.js', 'utf8')));
const [giong = 'kristin', dir = 'games/08-hoc-tieng-anh/giong'] = process.argv.slice(2), C = path.resolve('xem-thu/cong-cu'), TAM = C + '/tam'; fs.mkdirSync(dir, { recursive: true });
const DOC_EN = { zebra: 'zeebra' }, DOC_CHU = { z: 'zee' }, DOC_VI = { koala: 'Gấu cô a la' }, thieu = f => !fs.existsSync(`${dir}/${f}.wav`); // kiểu Mỹ: zebra và Z đọc "zi"
const tu = CHU_DE.flatMap(c => (c.nhom || []).flat()), chu = [...'abcdefghijklmnopqrstuvwxyz'];
if (giong === 'kristin') for (const t of tu) if (thieu('vi-' + t.en)) { const r = spawnSync(process.execPath, ['.claude/skills/new-motion-game/tao-giong.mjs', 'vi-' + t.en, (DOC_VI[t.en] || t.vi) + '!', dir], { encoding: 'utf8' }); if (r.status || /CẢNH BÁO/.test(r.stdout)) console.log(t.en, r.stderr.slice(-300), r.stdout.trim()); }
const viec = [...tu.map(t => ({ f: 'en-' + t.en, doc: DOC_EN[t.en] || t.en, dung: t.en, chon: tu.map(q => q.en).join(' ') })), ...chu.map(c => ({ f: 'chu-' + c, doc: DOC_CHU[c] || c.toUpperCase(), dung: c.toUpperCase(), chon: chu.map(x => x.toUpperCase()).join(' ') }))].filter(v => thieu(v.f));
if (viec.length) {
  fs.rmSync(TAM, { recursive: true, force: true }); fs.mkdirSync(TAM); const KIEU = [['.', 1.3], ['!', 1.35], ['.', 1.5], ['?', 1.3], [',', 1.4], ['!', 1.55], ['', 1.4], ['.', 1.2]];
  KIEU.forEach(([d, l], k) => { const r = spawnSync(C + '/piper/piper.exe', ['-m', `${C}/giong/${giong}.onnx`, '-c', `${C}/giong/${giong}.onnx.json`, '--json-input', '--length_scale', l, '--noise_scale', '0.45', '--noise_w', '0.4'], { encoding: 'utf8', input: viec.map(v => JSON.stringify({ text: v.doc + d, output_file: `${TAM}/${v.f}~${k}.wav`.replaceAll('\\', '/') })).join('\n') + '\n' }); if (r.status) throw Error(r.stderr.slice(-400)); });
  const ghi = (f, d, sr, lang = 0) => { const p = lang * sr | 0, n = d.length + 2 * p, o = Buffer.alloc(44 + n * 2); o.write('RIFF', 0); o.writeUInt32LE(36 + n * 2, 4); o.write('WAVEfmt ', 8); o.writeUInt32LE(16, 16); o.writeUInt16LE(1, 20); o.writeUInt16LE(1, 22); o.writeUInt32LE(sr, 24); o.writeUInt32LE(sr * 2, 28); o.writeUInt16LE(2, 32); o.writeUInt16LE(16, 34); o.write('data', 36); o.writeUInt32LE(n * 2, 40); d.forEach((v, i) => o.writeInt16LE(Math.round(v * 32767), 44 + (i + p) * 2)); fs.writeFileSync(f, o); };
  const UV = {}, ds = []; for (const v of viec) KIEU.forEach((_, k) => {
    const b = fs.readFileSync(`${TAM}/${v.f}~${k}.wav`), sr = b.readUInt32LE(24), n = (b.length - 44) >> 1; let d = Float32Array.from({ length: n }, (_, i) => b.readInt16LE(44 + i * 2) / 32768), pk = 0; for (const x of d) pk = Math.max(pk, Math.abs(x));
    let a = 0, z = n - 1; while (Math.abs(d[a]) < pk * .015) a++; while (Math.abs(d[z]) < pk * .02) z--; d = d.slice(Math.max(0, a - sr * .04 | 0), z + sr * .08 | 0).map(x => x * .9 / pk); const f = sr * .012 | 0; for (let i = 0; i < f; i++) { d[i] *= i / f; d[d.length - 1 - i] *= i / f; }
    const p = `${TAM}/${v.f}~${k}-nghe.wav`; ghi(p, d, sr, .5); UV[p] = { v, d, sr, giay: d.length / sr }; ds.push([p, v.dung, v.chon].join('\t'));
  });
  fs.writeFileSync(TAM + '/ds.txt', ds.join('\n')); const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', '.claude/skills/new-motion-game/nghe-thu.ps1', TAM + '/ds.txt'], { encoding: 'utf8', maxBuffer: 1e8 }); if (r.status) throw Error(r.stderr);
  for (const l of r.stdout.trim().split(/\r?\n/)) { const [p, nghe, ch] = l.split('\t'), u = UV[p]; u.nghe = nghe; u.diem = (nghe === u.v.dung ? +ch : -+ch) - Math.max(0, u.giay - 1.15) * 900 - Math.max(0, .5 - u.giay) * 2000; } // dài bất thường là bị kéo đuôi
  let ro = 0; for (const v of viec) { const b = Object.values(UV).filter(u => u.v === v).sort((a, c) => c.diem - a.diem), u = b[0], dung = b.filter(x => x.nghe === v.dung).length; ghi(`${dir}/${v.f}.wav`, u.d, u.sr); if (u.nghe === v.dung) ro++; if (dung < 4 || u.giay > 1.3) console.log(`${v.f}: nghe đúng ${dung}/8, chọn bản "${u.nghe}" ${u.giay.toFixed(2)} giây`); }
  console.log(`${giong}: ${ro}/${viec.length} từ có bản nghe đúng`); const { len48k } = await import('./len-48k.mjs'); for (const v of viec) len48k(`${dir}/${v.f}.wav`); // lên 48 kHz cho TV fs.rmSync(TAM, { recursive: true, force: true });
}
