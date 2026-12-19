# Game 11 – Đèn xanh đèn đỏ (PDF số 16)

Sân chơi hoạt hình, đường chạy đỏ về phía búp bê khổng lồ váy xanh ngọc chấm bi (tự thiết kế, không chép nhân vật có bản quyền) và rương sao ở đích.

| Bé làm | Trong game |
|---|---|
| Đèn xanh: chạy tại chỗ nâng gối | Nhân vật tiến về đích, mỗi bước khoảng 0,6 m, +10 điểm đội mỗi mét |
| Đèn vàng (chỉ mức Dễ): chuẩn bị dừng | Búp bê bắt đầu quay lại |
| Đèn đỏ: đứng im như tượng đá | Đứng im giỏi: +150 điểm đội và 1 sao tượng đá (chuỗi từ 3 lần: +200) |
| Đèn đỏ còn động đậy | Dễ: chỉ nhắc nhẹ. Trung bình/Khó: lùi 1,2 m, mất chuỗi sao, không trừ điểm, không về vạch xuất phát |

- 1 người hoặc 2 người **cùng phe**: Bạn Xanh làn trái, Bạn Cam làn phải, điểm đội chung. Cả hai về đích (45 m) hoặc hết 80 giây đều ăn mừng, không ai thua.
- Luồng: chọn số người → xếp chỗ (phải thấy cả đầu gối/chân), chọn mức, chạy thử 6 bước → đếm ngược → 80 giây → kết quả, nghỉ uống nước 10 giây mới chơi lại được.
- Mức riêng từng bạn: **Dễ** đèn xanh 4,5–6 giây, có đèn vàng 1 giây, hãm phanh 0,8 giây, ngưỡng động đậy rộng, nhún/vung tay cũng tính bước; **Trung bình** xanh 3,5–5 giây, hãm 0,5 giây; **Khó** xanh 2,6–4 giây, hãm 0,35 giây, ngưỡng chặt. Đèn chuyển nhanh dần về cuối lượt. Hai bé khác mức: chu kỳ đèn chung theo bạn mức thấp hơn, hãm phanh/ngưỡng/bước tính riêng từng bé.
- Nhận động tác: gối nâng luân phiên qua mốc theo chiều dài thân; đứng im so độ xê dịch mũi/vai/cổ tay/hông với mốc đóng băng sau thời gian hãm. Bé ra khỏi khung: nhắc; không còn ai: tự tạm dừng, đứng lại thì chơi tiếp.
- Kỷ lục điểm đội lưu riêng cho 1 người (`11-diem-1`) và 2 người (`11-diem-2`).

File: `game.js` (luật, màn hình, vẽ), `level.js` (mức chơi, chu kỳ đèn, nhận bước/động đậy, chạy được bằng Node), `models.js` (hai bé, búp bê, rương sao, cột đèn; mặt vẽ bằng canvas), `game.css`, `nen-nhung.js` (tranh nền sân chơi nhúng base64), `icon-nhung.js` (icon động 24 hình nhúng base64).
Chỉnh độ khó ở `MUC` trong `level.js`: `xanh`/`do` là khoảng giây của đèn, `vang` giây đèn vàng, `ham` giây hãm phanh, `nguong` độ xê dịch tính động đậy (theo thân), `buoc` mét mỗi bước, `nangGoi` mốc nâng gối.
Thử trên máy tính: thêm `?gialap` vào link gốc, bấm ↑/→ (P1) và W/D (P2) mỗi lần một bước, giữ →/D để chạy đều, hoặc chạm nửa màn hình.

## Nguồn hình ảnh và giọng đọc
- Tranh nền sân chơi tạo bằng AI cho dự án này (19/12/2026), nén WebP 1920×1080, nhúng base64 trong `nen-nhung.js`; file gốc giữ ngoài repo. Icon động dựng từ cùng tranh nền, 24 hình.
- Giọng đọc mới `den-xanh-chay-nao`, `den-vang-chuan-bi-dung`, `den-do-dung-im`, `dung-im-gioi-qua`, `oi-dong-day-roi`, `hai-ban-ve-dich-roi` nhúng AAC base64 trong `shared/voice-nhung.js`: bản tạm tạo bằng giọng Muse, nên tạo lại bằng Piper giọng B (`tao-giong.mjs`) cho đồng bộ với các game cũ.
