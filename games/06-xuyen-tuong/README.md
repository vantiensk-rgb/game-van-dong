# Game 06 – Xuyên tường (3D)

Kiểu game show: bức tường có lỗ hình người chạy tới, bé tạo dáng giống cái lỗ để chui qua. Sai dáng thì tường xốp vỡ, chơi tiếp, không bị loại.

| Mức | Tường chạy tới | Số tường | Dáng |
|---|---|---|---|
| Dễ | 6 giây, thấy dáng mẫu ngay lúc đếm | 18 | Đứng thẳng, dang ngang tay, giơ hai tay, giơ một tay |
| Trung bình | 5 giây | 20 | Dang ngang, giơ hai tay, giơ một tay, ngôi sao, ngồi xổm, chống hông, một lên một ngang |
| Khó | 4 giây | 22 | Giơ một tay, ngôi sao, ngồi xổm, chống hông, một lên một ngang, đứng một chân, lực sĩ, đá chân sang bên, ngồi giơ tay |

- Luồng: chọn số người → xếp chỗ, chọn mức → 3 chặng (tường đỏ, tím, vàng chanh), nghỉ 10 giây giữa chặng → kết quả → nghỉ 15 giây mới chơi lại được. Cả lượt khoảng 3 phút 20 giây.
- Mỗi tường: đếm 3-2-1-GO theo phách nhạc (144 nhịp/phút) → tường chạy tới → kết quả. Tường cuối màu vàng, nhân đôi điểm.
- Điểm: rất khớp 100, qua 60, vỡ 10; qua từ 3 tường liên tiếp thì mỗi tường +20.
- 2 bạn **thi đấu**: mỗi bạn một lỗ, nhiều điểm hơn thì thắng. Cùng mức thì cùng dáng, đối xứng nhau. Khác mức thì tường chạy theo nhịp bạn mức thấp hơn.
- Tay và chân đúng thì sáng xanh lá; trên thẻ dáng mẫu, chi chưa đúng màu đỏ.
- Camera không thấy chân sau 14 giây xếp chỗ: vẫn cho chơi, bỏ các dáng cần chân.

File: `dang.js` (dáng mẫu, mức, chấm điểm, dò viền lỗ; chạy được bằng Node), `models.js` (người, tường, sân khấu), `game.js` (màn hình, luật, vẽ), `game.css`. Khán đài dùng chung: `shared/khan-dai.js`.

Chỉnh độ khó ở `MUC` trong `dang.js`: `du`/`hong` là số độ lệch được trọn điểm / 0 điểm, `dat`/`kem` là điểm trung bình và chi kém nhất để được qua.
Thử trên máy: `node --experimental-websocket .claude/skills/new-motion-game/choi-thu.mjs 06-xuyen-tuong 2 215 "" de,kho`.
