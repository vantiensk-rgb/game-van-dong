// Nhận kết quả từ game và cho Claude đọc lại. Dán vào Apps Script của một Google Sheet (cách cài: docs/06-gui-ket-qua.md).
// KHOA chỉ điền trong bản dán lên Google, không đưa bản có khóa lên repo.
const KHOA = 'DIEN-KHOA-VAO-DAY', TOI_DA = 5000, COT = ['Lúc nhận', 'Mã', 'Loại', 'Nội dung'];

function trang_() {
  const s = SpreadsheetApp.getActiveSpreadsheet(), t = s.getSheetByName('KetQua') || s.insertSheet('KetQua');
  if (t.getLastRow() === 0) t.appendRow(COT);
  return t;
}
const tra_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const chu_ = (v, n) => { const c = String(v == null ? '' : v).slice(0, n); return /^[=+\-@]/.test(c) ? ' ' + c : c; }; // không cho chữ gửi tới thành công thức

function doPost(e) {
  const khoa = LockService.getScriptLock();
  try {
    khoa.waitLock(20000);
    const d = JSON.parse(e.postData.contents), t = trang_(), ma = String(d.ma || '');
    if (!/^[a-z0-9-]{8,40}$/.test(ma) || !d.noi) return tra_({ ok: false, loi: 'sai dạng' });
    const n = t.getLastRow();
    if (n > TOI_DA) return tra_({ ok: false, loi: 'đầy' });
    if (n > 1) { const k = Math.min(200, n - 1); if (t.getRange(n - k + 1, 2, k, 1).getValues().some(r => r[0] === ma)) return tra_({ ok: true, trung: true }); } // gửi bù bị lặp
    t.appendRow([new Date(), ma, chu_(d.loai, 20), chu_(d.noi, 8000)]);
    return tra_({ ok: true });
  } catch (loi) { return tra_({ ok: false, loi: String(loi) }); } finally { khoa.releaseLock(); }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.khoa !== KHOA) return tra_({ ok: false, loi: 'sai khóa' });
  const t = trang_(), n = t.getLastRow(), tu = Math.max(2, Number(p.tu) || 2);
  if (n < tu) return tra_({ ok: true, cuoi: n, dong: [] });
  const dong = t.getRange(tu, 1, Math.min(100, n - tu + 1), 4).getValues().map((r, i) => ({ so: tu + i, luc: r[0] instanceof Date ? r[0].toISOString() : r[0], loai: r[2], noi: r[3] }));
  return tra_({ ok: true, cuoi: n, dong });
}
