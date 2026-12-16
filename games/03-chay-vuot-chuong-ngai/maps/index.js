// Danh sách đường chạy. Thêm map mới: tạo 1 file cạnh đây, thêm vào mảng này, rồi chụp hình thẻ:
//   node --experimental-websocket .claude/skills/new-motion-game/choi-thu.mjs 03-chay-vuot-chuong-ngai 1 6 <id-map> tb the
import cauVong from './cau-vong.js';
import rungXanh from './rung-xanh.js';
import bienKhoi from './bien-khoi.js';
export const MAPS = [cauVong, rungXanh, bienKhoi];
