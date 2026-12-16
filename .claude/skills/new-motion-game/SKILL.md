---
name: new-motion-game
description: Quy trình tạo một game vận động mới (camera + nhận dạng tư thế) trong dự án D:\Dev\Game, từ đề xuất đến deploy và test trên iPad. Dùng khi người dùng muốn làm game mới hoặc sửa lớn một game.
---

# Tạo game vận động mới

Đọc `CLAUDE.md`, `docs/03-lo-trinh-game.md`, `docs/05-loi-va-bai-hoc.md` và **`hieu-suat.md`** (cùng thư mục skill này: quy tắc chạy mượt trên iPad, cách tìm chỗ khựng) trước.

## 1. Đề xuất (chưa viết code)
Trình bày bằng tiếng Việt, dạng bảng/gạch đầu dòng:
- Tên game, động tác chính, chế độ 1 người / 2 người chơi thế nào.
- Luồng màn hình: chờ → chọn số người bằng tay → đếm ngược → chơi (60–90 giây) → kết quả.
- Cách nhận động tác từ các điểm COCO-17 (ví dụ đấm = cổ tay ra xa vai nhanh; nhảy = hông lên cao so với mức đứng; ngồi = hông xuống gần gối).
- Rủi ro: động tác cần chiều sâu thì webcam không đo chính xác, phải ước lượng.
Kết thúc bằng: **"Bạn nói 'duyệt' thì mình làm."** Không viết code trước khi người dùng duyệt.

## 2. Làm
- Tạo `games/NN-ten-game/game.js` (có `mount(app)` trả về `{ destroy() }`, xem game 03 làm mẫu) (NN là số thứ tự tiếp theo, tên không dấu, nối bằng gạch ngang) và `README.md` mô tả luật chơi.
- Import code chung từ `../../shared/`. Hàm cần dùng mà chưa có thì thêm vào `shared/`, không chép riêng vào game.
- Bắt buộc:
  - Vòng vẽ tách khỏi vòng AI.
  - Gán P1/P2 theo nửa màn hình.
  - Hình camera lật gương, khung ngang.
  - Menu bằng giơ tay giữ khoảng 1 giây.
  - Chữ to, màu P1 `#2ec4ff`, P2 `#ff8a2b`.
  - Âm thanh mở sau lần chạm đầu.
  - Điểm cao lưu trong localStorage (bọc try/catch).
  - Nhắc nghỉ sau mỗi vài lượt.
- Thêm game vào menu: 1 dòng trong `games/list.js`. Icon động 3D: thêm cảnh vào `icon.html`, chạy `tao-icon.mjs <mã-game>`, điền `anh`.
- Cập nhật trạng thái trong `docs/03-lo-trinh-game.md`.

## 3. Tự kiểm tra trước khi giao
- Mở trang bằng trình duyệt headless với camera giả (Chrome `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`): không có lỗi JavaScript, các màn hình chuyển được.
- Mở `index.html?gialap` để chơi bằng người giả (mũi tên = P1, WASD = P2), không cần camera.
- Không kiểm được AI thật khi không có mạng tới CDN: nói rõ với người dùng.

- Chạy nhanh cả luồng và chụp hình: `node --experimental-websocket .claude/skills/new-motion-game/choi-thu.mjs <mã-game> <số người> <số giây>`. Game mới cần có `debug` (`state`, `calls`, `tris`, `skip`) như game 04.
- Cần câu đọc mới: `node .claude/skills/new-motion-game/tao-giong.mjs <ten-file> "Câu!"`, gửi người dùng nghe trước khi đưa lên.
- Không khẳng định "mượt" khi mới chạy trên máy tính.

## 4. Deploy và nhờ test
- Theo skill `deploy-pages`.
- Theo skill `ipad-test` để hướng dẫn test và đọc kết quả.

## 5. Lưu bài học (bắt buộc)
Sau mỗi lần sửa lỗi hoặc đo được cách chạy nhanh hơn, không đợi người dùng nhắc:
- Thêm quy tắc vào `hieu-suat.md` kèm mức chắc chắn và số đo.
- Thêm một dòng vào `docs/05-loi-va-bai-hoc.md`, số đo vào `docs/02-ket-qua-test.md`.
- Báo người dùng đã lưu gì.
