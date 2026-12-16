# Tự gửi kết quả về Google Sheet

Hết mỗi lượt, game gửi đoạn chữ "Lấy kết quả" vào một Google Sheet riêng. Người dùng nhắn "xem kết quả", Claude đọc các dòng mới.

- **Gửi:** điểm, số liệu từng động tác, FPS, lỗi, loại máy, và ghi chú người dùng tự gõ. **Không gửi** hình camera, tên các bé.
- Mất mạng: giữ tối đa 20 mục trên iPad, có mạng thì gửi bù.
- Tắt: nút "📤 Tự gửi" ở menu. Ghi chú: menu → "Lấy kết quả" → ô bên dưới → Gửi.
- Địa chỉ nhận nằm trong `shared/gui.js` nên ai cũng gửi vào được; muốn đọc phải có khóa. Khóa chỉ ở `xem-thu/ket-qua/khoa.json` và trong Apps Script, **không đưa lên repo**.

## Cài một lần (trên máy tính, khoảng 5 phút)
1. Mở https://sheets.new, đặt tên, ví dụ "Kết quả game".
2. Menu **Tiện ích mở rộng → Apps Script**.
3. Xóa hết mã có sẵn, dán toàn bộ `xem-thu/ket-qua/ma-de-dan.txt`, bấm biểu tượng Lưu.
4. **Triển khai → Tùy chọn triển khai mới** → bánh răng → **Ứng dụng web**. "Thực thi bằng tên": **Tôi**. "Ai có quyền truy cập": **Bất kỳ ai** (không phải "Bất kỳ ai có Tài khoản Google").
5. Bấm Triển khai, cấp quyền. Google báo "chưa xác minh ứng dụng" vì đây là mã tự viết: Nâng cao → Đi tới dự án.
6. Chép **URL ứng dụng web** (kết thúc bằng `/exec`), điền vào `DIA_CHI` trong `shared/gui.js`, rồi đưa lên link.

Sửa mã về sau: Triển khai → Quản lý các bản triển khai → bút chì → Phiên bản mới. Như vậy địa chỉ giữ nguyên.

## Đọc
`node .claude/skills/ipad-test/doc-ket-qua.mjs` (thêm `het` để đọc lại từ đầu). Mã gốc không có khóa: `.claude/skills/ipad-test/ma-google-sheet.gs`.
