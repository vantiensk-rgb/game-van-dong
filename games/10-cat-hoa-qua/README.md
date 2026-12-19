# Game 10 – Cắt hoa quả (PDF số 12)

Sân đình cổ, trái cây bay lên, bé vung tay tạo vệt sáng để cắt đôi quả. Không có kiếm, chỉ vệt sáng theo tay.

| Bé làm | Trong game |
|---|---|
| Vung tay trái hoặc phải qua quả | Quả tách đôi, nước ép bắn, +100 điểm đội |
| Cắt nhiều quả liên tiếp trong 1 giây | Combo đội: từ ×3 thêm +50, từ ×6 thêm +150 mỗi quả |
| Cắt trúng quả ớt cay (Trung bình/Khó) | Mất combo, rung nhẹ, không trừ điểm, không thua |

- 1 người: cả sân. 2 người **cùng phe**: Bạn Xanh nửa trái, Bạn Cam nửa phải, điểm đội chung ở giữa.
- Luồng: chọn số người → xếp chỗ, chọn mức, cắt thử 3 quả → đếm ngược → 75 giây (3 đợt 25 giây, quả tung nhanh và nhiều dần) → kết quả, nghỉ uống nước 10 giây mới chơi lại được.
- Mức riêng từng bạn: **Dễ** quả to, bay chậm, chạm nhẹ cũng vỡ, không có ớt; **Trung bình** phải vung rõ, có ớt cay; **Khó** quả nhanh, nhiều quả, ớt nhiều hơn.
- Quả rơi xuống đất không trừ điểm. Kỷ lục điểm đội lưu riêng cho 1 người (`10-diem-1`) và 2 người (`10-diem-2`).
- Bé ra khỏi khung: nhắc; không còn ai: tự tạm dừng, đứng lại thì chơi tiếp.

File: `game.js` (luật, màn hình, vẽ), `level.js` (mức chơi, vật lý, combo/điểm, chạy được bằng Node), `models.js` (trái cây, nửa quả, vệt sáng), `game.css`, `nen.webp` (tranh nền sân đình), `icon.webp` (icon động 24 hình).
Chỉnh độ khó ở `MUC` trong `level.js`: `toc` là tốc độ tay tối thiểu để cắt (thân/giây), `gap`/`cum`/`bay` theo 3 đợt, `ot` là khả năng ra ớt cay.
Thử trên máy tính: thêm `?gialap` vào link gốc, vung tay bằng phím Enter (P1) và E (P2), hoặc kéo chuột qua quả.

## Nguồn hình ảnh
- `nen.webp`: tranh nền sân đình tạo bằng AI cho dự án này (19/12/2026), nén WebP 1920×1080. `icon.webp`: dựng từ cùng tranh nền, 24 hình.
- Giọng đọc mới `cat-nao.wav`, `combo.wav`, `can-than-qua-cay.wav` trong `shared/voice/`: bản tạm tạo bằng giọng Muse, nên tạo lại bằng Piper giọng B (`tao-giong.mjs`) cho đồng bộ với các game cũ.
