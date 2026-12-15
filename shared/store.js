// Lưu cài đặt và điểm cao trên máy
const KEY = 'gameVanDong';
let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
export const store = {
  get: (k, def) => k in d ? d[k] : def,
  set(k, v) { d[k] = v; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
};
