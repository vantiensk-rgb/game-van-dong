---
name: new-motion-game
description: Quy trình tạo một game vận động mới (camera + nhận dạng tư thế) trong dự án D:\Dev\Game, từ đề xuất đến deploy và test trên iPad. Dùng khi người dùng muốn làm game mới, nhắn "chọn game PDF số X" (tuyển tập 21 game), hoặc muốn cập nhật/sửa một game.
---

# Tạo game vận động mới

Đọc `CLAUDE.md`, `docs/03-lo-trinh-game.md`, `docs/05-loi-va-bai-hoc.md` và **`hieu-suat.md`** (cùng thư mục skill này: quy tắc chạy mượt trên iPad, cách tìm chỗ khựng) trước.

## 0. Quy trình chốt với người dùng (18/12/2026)
Mỗi game làm trong **1 cửa sổ chat riêng**. Có **2 lần dừng** chờ người dùng. **Không viết code game trước khi người dùng nói "Duyệt".**

| Bước | Việc | Chờ người dùng? |
|---|---|---|
| 1 | Người dùng nhắn "chọn game PDF số X" | |
| 2 | Đọc PDF, tóm tắt game X: cách chơi, cơ chế, đồ họa trong ảnh mẫu | |
| 3 | Gợi ý cách làm theo khuôn 4 game đã có (mục 1 bên dưới) | |
| 4 | Liệt kê câu hỏi, **câu nào cũng kèm đề xuất** | **Dừng 1:** người dùng trả lời |
| 5 | Làm khoảng 4 ảnh mô phỏng giao diện, kèm số đo hiệu suất | **Dừng 2:** người dùng nói "Duyệt" |
| 6 | Viết game (mục 2), tự kiểm tra (mục 3), cập nhật tài liệu | |
| 7 | **Hỏi trước khi push**, rồi deploy và hướng dẫn test iPad (mục 4) | Hỏi trước khi push |

**Tuyển tập PDF:** `Tuyển Tập 21 Game Thực Tế Ảo Tương Tác Chuyển Động Cho Bé.pdf` ở thư mục gốc dự án, **không đưa lên git** (repo Public). Danh sách 21 game và ghi chú có trong `docs/03-lo-trinh-game.md`.
- Đọc chữ: `pdftotext -enc UTF-8 -layout "<file>.pdf" <scratchpad>/pdf.txt` (không có `-enc UTF-8` thì hỏng dấu). Mỗi game bắt đầu bằng dòng `GAME NN / 21`. Read không đọc được PDF trên 20 MB, máy cũng không có `pdftoppm`.
- Xem ảnh: người dùng sẽ cố gửi ảnh chụp. Không có thì mở PDF trong trình duyệt của app (`file:///D:/Dev/Game/<tên file>.pdf`) rồi chụp màn hình.
- **Số thứ tự:** người dùng gọi theo số PDF (1–21). Thư mục game lấy số tiếp theo của dự án (09, 10…). Ghi đối chiếu ở cột "Số dự án" trong bảng tuyển tập ở `docs/03`.
- **Game trùng** với game đã có hoặc đang để dành (vd PDF 13 = game 01): báo và hỏi người dùng gộp hay làm mới.

**Đồ họa và ảnh mô phỏng:**
- Ảnh mô phỏng chụp từ **cảnh 3D Three.js chạy thật**: trang demo trong `xem-thu/NN-ten-game/` (thư mục này không lên git), giống cách đã làm cho Bóng bàn, Xuyên tường. Lưu ảnh vào `xem-thu/NN-ten-game/`, gửi cho người dùng.
- Cố gắng **đẹp gần như tranh trong PDF**: hoạt hình tươi sáng, trời mây, cầu vồng, lấp lánh. Được phép đơn giản hơn, mức như map Cầu vồng của game Chạy.
- **Nhân vật giống người một chút** như trong tranh: đầu to, mặt có mắt mũi miệng, tóc, tay chân rõ. Không làm khối hình quá trừu tượng.
- **Không chép nhân vật có bản quyền** (vd tranh mẫu có siêu nhân chữ S giống Superman): tự thiết kế màu, áo choàng, ký hiệu riêng (vd ngôi sao).
- Kèm ảnh, báo số đo hiệu suất trên máy tính (draw calls, số tam giác) theo `hieu-suat.md`, để người dùng cân nhắc giữa đẹp và mượt.
- Video mô phỏng chỉ làm khi người dùng yêu cầu.
- Liệt kê các câu giọng đọc mới, tạo file tiếng (`tao-giong.mjs`) để người dùng nghe trước.

**Duyệt kèm sửa:** "Duyệt, nhưng đổi X": sửa nhỏ (chữ, màu, số) thì làm luôn; sửa lớn (bố cục, cách chơi) thì làm lại ảnh và hỏi lại.

**Cập nhật game cũ:** vẫn đề xuất trước và chờ "Duyệt". Ảnh mô phỏng chỉ làm khi đổi giao diện; sửa lỗi hay đổi thông số thì đề xuất bằng chữ là đủ.

## 1. Đề xuất (chưa viết code)
Trình bày bằng tiếng Việt, dạng bảng/gạch đầu dòng:
- Tên game, động tác chính, chế độ 1 người / 2 người chơi thế nào.
- Luồng màn hình: chờ → chọn số người bằng tay → đếm ngược → chơi (60–90 giây) → kết quả.
- Mức Dễ / Trung bình / Khó, chọn riêng từng bé (4 và 6 tuổi).
- Cách nhận động tác từ các điểm COCO-17 (ví dụ đấm = cổ tay ra xa vai nhanh; nhảy = hông lên cao so với mức đứng; ngồi = hông xuống gần gối).
- Rủi ro: động tác cần chiều sâu thì webcam không đo chính xác, phải ước lượng hoặc đổi động tác.
- Câu hỏi cho người dùng, mỗi câu kèm đề xuất.
Kết thúc bằng: **"Bạn nói 'Duyệt' thì mình làm."** Không viết code game trước khi người dùng duyệt (trang demo cho ảnh mô phỏng thì được).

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
- Game Chạy thêm map và mức: `... choi-thu.mjs 03-chay-vuot-chuong-ngai 2 75 bien-khoi de,kho`. Công cụ tua nhanh tới cuối nên các lần trượt ở giây 75 là giả, bỏ qua.
- Chụp thử cả khung 16:9 và 4:3.
- Game chấm tư thế: ngoài người giả, cho MediaPipe thật nhìn người 3D (`Nguoi` trong `games/06-xuyen-tuong/models.js`) ở nhiều góc máy, chế độ VIDEO.
- Máy này không có Python, chỉ dùng Node. Lệnh quá dài không chạy được: ghi ra file rồi chạy.
- Cần câu đọc mới: `node .claude/skills/new-motion-game/tao-giong.mjs <ten-file> "Câu!"`, gửi người dùng nghe trước khi đưa lên.
- Từ tiếng Anh cho game 08: `node .claude/skills/new-motion-game/tao-giong-tu.mjs` (tự chấm bằng bộ nghe của Windows). Không chạy song song với `tao-giong.mjs`.
- Không khẳng định "mượt" khi mới chạy trên máy tính.

### Thêm map cho game Chạy
1. Đề xuất cảnh và 3 chướng ngại, chờ "duyệt".
2. Tạo `games/03-chay-vuot-chuong-ngai/maps/<id>.js` theo mẫu ghi ở đầu `maps/chung.js`, thêm vào `maps/index.js`.
3. Giữ nguyên ý nghĩa: vật thấp ngang đường = nhảy, vật ngang đầu = ngồi, vật đứng một làn = né. Mức chơi không phụ thuộc map.
4. Đo phần cảnh (xem `hieu-suat.md`), chụp hình thẻ: `... choi-thu.mjs 03-chay-vuot-chuong-ngai 1 6 <id> tb the`.
5. Màn chọn map hiện vừa 4 thẻ (3 map và Bất ngờ). Thêm map thứ tư phải sửa bố cục.

## 4. Deploy và nhờ test
- Theo skill `deploy-pages`.
- Theo skill `ipad-test` để hướng dẫn test và đọc kết quả.

## 5. Lưu bài học (bắt buộc)
Sau mỗi lần sửa lỗi hoặc đo được cách chạy nhanh hơn, không đợi người dùng nhắc:
- Thêm quy tắc vào `hieu-suat.md` kèm mức chắc chắn và số đo.
- Thêm một dòng vào `docs/05-loi-va-bai-hoc.md`, số đo vào `docs/02-ket-qua-test.md`.
- Báo người dùng đã lưu gì.
