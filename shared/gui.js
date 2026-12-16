// Tự gửi đoạn chữ "Lấy kết quả" về Google Sheet của gia đình sau mỗi lượt. Chỉ gửi chữ: điểm, FPS, loại máy; không có hình camera.
// Mất mạng thì giữ lại trên máy, lần sau gửi bù. Cách cài: docs/06-gui-ket-qua.md
import { store } from './store.js';
const DIA_CHI = 'https://script.google.com/macros/s/AKfycbynA4SprIchwv1Dv-rxYCpscHhCaGNeUY1mY0EUi5vzACDRzzA2jtWV48EuYv4lqj1R4w/exec';
const CHO = 'gui-cho', TOI_DA = 20; let dang = false, hen = 0;
const may = /^(localhost|127\.|\[::1\])/.test(location.hostname), thu = window.__guiThu; // trên máy tính lập trình thì không gửi, trừ khi đang thử
const dia = () => thu || (may ? '' : DIA_CHI);
export const gui = {
  get co() { return !!dia(); }, get bat() { return store.get('gui-bat', true); }, set bat(v) { store.set('gui-bat', v); if (v) day(); },
  get con() { return store.get(CHO, []).length; },
  // loai: 'luot' (hết lượt) hoặc 'ghi-chu'
  them(loai, noi) {
    if (!gui.co || !gui.bat) return; const ma = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    store.set(CHO, [...store.get(CHO, []), { ma, loai, noi: noi.slice(0, 7900) }].slice(-TOI_DA)); return day();
  },
  day
};
async function day() { // gửi lần lượt, được cái nào xóa cái đó
  clearTimeout(hen); if (dang || !gui.co || !gui.bat) return false; dang = true; let ok = true;
  try {
    for (let d; (d = store.get(CHO, [])[0]);) {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 20000); let r;
      try { r = await (await fetch(dia(), { method: 'POST', body: JSON.stringify(d), signal: c.signal })).json(); } finally { clearTimeout(t); } // body chữ thường: không cần hỏi CORS trước
      if (!r.ok && r.loi !== 'sai dạng') throw new Error(r.loi); store.set(CHO, store.get(CHO, []).filter(x => x.ma !== d.ma));
    }
  } catch (e) { ok = false; hen = setTimeout(day, 60000); } finally { dang = false; }
  return ok;
}
addEventListener('online', () => day()); setTimeout(day, 8000);
