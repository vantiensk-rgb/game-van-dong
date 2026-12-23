# Game 12 – Né bóng tuyết (PDF số 10)

Làng Giáng sinh tuyết, hai bé áo phao xanh/cam quay lưng về phía màn hình, mặt hướng bóng tuyết lăn tới từ phía làng. Mỗi bé ở nửa màn hình của mình với 3 làn tuyết phát sáng.

| Bé làm | Trong game |
|---|---|
| Bước sang trái/phải đổi làn | Nhân vật trượt sang làn bên, nghiêng người, dang tay giữ thăng bằng |
| Né được bóng tuyết qua khỏi mình | +20 điểm đội, combo tăng; combo chạm mốc 5/10/15… thưởng thêm +50 |
| Chạm bóng tuyết | Tuyết tung tóe, mất combo, không trừ điểm, không thua |
| Đứng đúng làn hứng sao vàng | +50 điểm đội |
| Đứng đúng làn hứng rương quà bí mật (dấu "?") | Rương bật mở quà bất ngờ +100, đọc tên quà; quà vào bộ sưu tập của đội |

- 1 người hoặc 2 người **cùng phe**: Bạn Xanh nửa trái, Bạn Cam nửa phải, điểm đội chung, không mạng sống.
- Luồng: chọn số người → xếp chỗ, chọn mức, tập bước đổi làn → đếm ngược → 75 giây (3 đợt nhanh dần) → kết quả với kệ bộ sưu tập quà, nghỉ uống nước 10 giây mới chơi lại được.
- Rương quà không biết trước bên trong: 6 món quà (ô tô đồ chơi, rubik, bánh cupcake, kẹo mút, gấu bông, tên lửa đồ chơi) bốc không lặp lại cho tới khi đủ cả 6; màn kết quả hiện món đã mở và ô "Bí mật…" cho món chưa mở.
- Mức riêng từng bạn: **Dễ** bóng lăn chậm (4,4 giây tới nơi), ít bóng, làn nguy hiểm sáng hồng ngay từ lúc bóng xuất hiện; **Trung bình** 3,5 giây, làn sáng khi bóng đi được khoảng 2/5 đường; **Khó** 2,8 giây, bóng dày, làn chỉ sáng khi bóng đã gần. Sinh bóng luôn chừa ít nhất 1 làn an toàn và không đặt bóng trùng làn-thời điểm với sao/rương.
- Nhận động tác: vị trí hông so với chỗ đứng giữa lúc đếm ngược, tính theo chiều dài thân; vào làn bên khi lệch quá 0,42 thân, về giữa khi dưới 0,25 (khoảng trễ chống rung làn). Vật tới nơi chờ thêm 0,12–0,24 giây theo mức rồi mới chấm, cho bé kịp bước. Bé ra khỏi khung: nhắc; không còn ai: tự tạm dừng, đứng lại thì chơi tiếp.
- Kỷ lục điểm đội lưu riêng cho 1 người (`12-diem-1`) và 2 người (`12-diem-2`). Kết quả tự gửi về bảng KetQua như các game khác: điểm đội, sao, rương đã mở + tên quà, né/chạm/combo cao nhất từng bé kèm mức chơi.

File: `game.js` (luật, màn hình, vẽ), `level.js` (mức chơi, đổi làn, sinh bóng/sao/rương, bốc quà, điểm/combo; chạy được bằng Node), `models.js` (hai bé áo phao, rương quà, 6 món quà, bóng tuyết, sao; mặt vẽ bằng canvas), `game.css`, `nen-nhung.js` (tranh nền làng Giáng sinh nhúng base64), `icon-nhung.js` (icon động 24 hình nhúng base64).
Chỉnh độ khó ở `MUC` trong `level.js`: `di` giây vật lăn tới nơi, `cach` khoảng giây giữa 2 bóng, `canh` tỉ lệ đường bóng đi thì làn nguy hiểm sáng, `sao`/`ruong` khoảng giây giữa 2 ngôi sao/rương, `ham` giây chờ thêm trước khi chấm.
Thử trên máy tính: thêm `?gialap` vào link gốc, ←/→ (P1) và A/D (P2) bước đổi làn, hoặc chạm nửa màn hình.

## Nguồn hình ảnh và giọng đọc
- Tranh nền làng Giáng sinh tạo bằng AI cho dự án này (23/12/2026), nén WebP 1600×900, nhúng base64 trong `nen-nhung.js`; file gốc giữ ngoài repo. Icon động dựng từ cùng tranh nền, 24 hình.
- Giọng đọc `ne-bong-tuyet-nao`, `buoc-sang-ben-nao`, `mo-duoc-qua-roi`, `oi-tuyet-tung-toe`, `nghi-uong-nuoc-nhe` và 6 câu tên quà `qua-o-to`, `qua-rubik`, `qua-cupcake`, `qua-keo-mut`, `qua-gau-bong`, `qua-ten-lua` nhúng AAC base64 trong `shared/voice-nhung.js`: Piper giọng B (model `vi_VN-vais1000-medium`, cùng chuẩn các game cũ; tạo lại 23/12/2026 sau khi test thật chê bản giọng tạm Muse), file gốc .wav 48 kHz giữ ngoài repo ở `tai-nguyen-goc/12-ne-bong-tuyet/giong-piper-b/`. Hai tên quà ngoại lai đọc theo cách viết phiên âm: "Ru bích!", "Bánh cúp kếch!". Giọng game 10 Cắt hoa quả và game 11 Đèn xanh đèn đỏ trong cùng file vẫn là bản tạm Muse, chờ tạo lại bằng Piper giọng B.
