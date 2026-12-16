// Đo độ mượt và tạo đoạn chữ "Lấy kết quả" để gửi lại
import { pose } from './pose.js';
import { stage } from './stage.js';
let note = '', t = [], last = 0, log = [], stalls = [], clock = null; // clock(): giây trong lượt chơi, null = đang không chơi
export const perf = {
  fps: 0, note: '',
  frame(now) {
    const at = clock?.(); if (last && now - last > 100 && at != null && stalls.length < 40) stalls.push({ at, ms: now - last });
    if (last && now - last < 1000) t.push(now - last); last = now; if (t.length > 120) t.shift(); if (t.length) perf.fps = 1000 / (t.reduce((a, b) => a + b, 0) / t.length); },
  startLog(clk = null) { log = []; stalls = []; clock = clk; },
  sample() { note = perf.note; log.push({ fps: perf.fps, worst: Math.max(0, ...t), ai: pose.rate(), ms: pose.ms, n: pose.poses.length }); if (log.length > 400) log.shift(); },
  line() { return `Hình ${perf.fps.toFixed(0)} · AI ${pose.rate().toFixed(0)}/s · ${pose.ms.toFixed(0)}ms · ${pose.mode === 'worker' ? 'luồng riêng' : pose.mode === 'main' ? 'luồng chính' : pose.mode} · ${pose.poses.length} người ${perf.note}`; },
  report(extra = '') {
    const a = k => log.length ? (log.reduce((s, x) => s + x[k], 0) / log.length).toFixed(1) : '–', mn = k => log.length ? Math.min(...log.map(x => x[k])).toFixed(1) : '–';
    return `KẾT QUẢ GAME VẬN ĐỘNG\n${extra}\nFPS hình: trung bình ${a('fps')}, thấp nhất ${mn('fps')}\nKhung chậm nhất: ${log.length ? Math.max(...log.map(x => x.worst)).toFixed(0) : '–'} ms\nKhựng trên 100 ms lúc chơi: ${stalls.length ? `${stalls.length} lần – ` + stalls.slice(0, 8).map(s => `giây ${s.at.toFixed(0)} (${s.ms.toFixed(0)} ms)`).join(', ') + (stalls.length > 8 ? '…' : '') : 'không'}\nAI: ${a('ai')} lần/giây, thấp nhất ${mn('ai')}, ${a('ms')} ms/lần\nAI chạy: ${pose.mode} / ${pose.backend}\nSố người thấy: ${a('n')}\nĐồ họa: ${perf.note || note}\nKhung: ${stage.mode} ${Math.round(stage.w)}×${Math.round(stage.h)}, cửa sổ ${innerWidth}×${innerHeight}, màn ${screen.width}×${screen.height} @${devicePixelRatio}\nMở từ màn hình chính: ${matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'có' : 'không'}\nCamera: ${pose.video.videoWidth}×${pose.video.videoHeight}\nLỗi: ${pose.error || 'không'}\nMáy: ${navigator.userAgent}`;
  }
};
