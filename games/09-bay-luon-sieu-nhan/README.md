# Game 09 – Bay lượn siêu nhân (3D)

Game số 1 trong tuyển tập PDF 21 game. Bé làm siêu nhân nhí bay qua thành phố mây, xuyên vòng vàng, nhặt sao.

| Bé làm | Siêu nhân |
|---|---|
| Dang hai tay ngang, giữ 3 giây | Cất cánh (cũng là bước căn chỉnh) |
| Nghiêng người hoặc bước sang trái/phải | Lượn sang trái/phải |
| Giơ tay cao hơn vai | Bay lên |
| Hạ tay xuống thấp hơn vai | Bay xuống |

Thứ tự màn hình: mấy bạn chơi → xếp chỗ, chọn mức, đổi kiểu tóc, dang tay cất cánh → bay 81 giây → kết quả, nghỉ uống nước 15 giây.

- 3 chặng × 25 giây (Thành phố mây → Cầu vồng → Hoàng hôn), giữa các chặng nghỉ 3 giây có pháo sáng.
- Vòng +100, sao +50. Qua 3 vòng liên tiếp thì lên 1 nấc tốc độ (3 nấc: Bình thường, Nhanh, **Siêu tốc** điểm ×2). Trượt vòng hoặc đụng mây giông thì tụt 1 nấc. Không trừ điểm, không thua.
- 1 người: bay cả bầu trời. 2 người: chung bầu trời, P1 (Xanh) nửa trái, P2 (Cam) nửa phải, vòng viền màu riêng, mỗi bạn tốc độ riêng.
- Mức riêng từng bạn:

| Mức | Vòng | Cao thấp | Mây giông | Khác |
|---|---|---|---|---|
| Dễ | To, tự hút nhẹ | Chỉ 2 độ cao: bay thấp, giơ tay rõ thì bay cao | Không | Chậm |
| Trung bình | Vừa | Lên xuống liên tục | Chặng 2, 3 | |
| Khó | Nhỏ | Lên xuống liên tục | Chặng 2, 3 | Vòng lắc ngang, nhanh |

- Kỷ lục lưu riêng từng mức (`09-diem-de`, `-tb`, `-kho`). Kiểu tóc lưu ở `09-toc`.
- Bé ra khỏi khung: nhắc; không còn ai: tự tạm dừng, đứng lại thì bay tiếp.
- Nhân vật tự thiết kế: ngôi sao trên ngực và áo choàng, băng đô. Không dùng nhân vật có bản quyền.

## Cách đọc động tác (COCO-17)
- **Lượn:** góc nghiêng hai vai so với lúc cất cánh, cộng độ lệch ngang của giữa hai vai (tính theo chiều dài thân). Nghiêng `goc` độ hoặc bước `buoc` thân là lượn hết cỡ.
- **Cao thấp:** độ cao trung bình hai cổ tay so với vai, chia chiều dài thân. Lệch 0,6 thân là hết cỡ. Mức Dễ: trên 0,38 thì bay cao, dưới 0,2 thì về thấp.
- Có vùng chết nhỏ và làm mượt, để rung người không làm nhân vật giật.

File: `game.js` (luật, màn hình, vẽ), `level.js` (mức chơi `MUC`, đọc động tác `DieuKhien`, xếp vòng), `models.js` (siêu nhân, cảnh, vòng, mây giông), `game.css`.
Thử trên máy tính: thêm `?gialap` vào link gốc. Người giả dang tay sẵn. P1: J/L nghiêng, I/K giơ hạ tay; P2: F/H, T/G.
Chơi thử tự động: `node --experimental-websocket .claude/skills/new-motion-game/choi-thu.mjs 09-bay-luon-sieu-nhan 2 40 "" de,kho`.
