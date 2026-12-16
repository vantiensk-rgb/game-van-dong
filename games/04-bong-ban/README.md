# Game 04 – Bóng bàn (3D)

Phong cách nhà thi đấu như Table Tennis trên Xbox 360: sân đỏ, khán đài tối, nhân vật phía mình mờ để thấy bóng.

| Bé làm | Trong game |
|---|---|
| Vung tay (tay nào cũng được) khi vòng trắng thu nhỏ vừa vòng màu | Đánh bóng sang bên kia |
| Mức Dễ, Trung bình: chỉ cần giơ tay lúc bóng tới | Vẫn đánh được |
| Vung mạnh khi có bóng vàng | Đập bóng, thú đỡ không được |

- 1 người: Thỏ đấu Gấu trúc. 2 người **cùng phe**: Thỏ (trái) và Cáo (phải) đấu Gấu và Gấu trúc, bóng tới lần lượt từng bạn.
- Ba mức chọn riêng cho từng bạn ở màn xếp chỗ: **Dễ** (bóng chậm, gần người), **Trung bình**, **Khó** (bóng nhanh, lệch xa, phải vung đúng lúc).
- Luồng: chọn số người → xếp chỗ (nhắc đứng xa nhau) → đánh thử (mỗi bạn 2 quả, 1 người 3 quả, tối đa khoảng 32 giây) → đếm ngược → 75 giây → kết quả. Sau mỗi 3 lượt nghỉ uống nước 20 giây.
- Điểm: trúng +10, bóng vàng +50 (vung nhẹ +20), thú đỡ trượt +20, cứ 5 quả liên tiếp cả phe +20. Trượt không trừ điểm, có bóng mới ngay.
- Mức Khó: hướng vung quyết định hướng bóng, vung sớm quá thì được nhắc chờ.
- "Lấy kết quả" ghi số quả vung sớm, vung muộn, không thấy vung và tốc độ vung, để chỉnh độ nhạy.

File: `game.js` (màn hình, luật, vẽ), `rules.js` (độ khó, điểm, đường bóng), `models.js` (nhân vật, bàn, khán đài), `game.css`. Nhận cú vung: `shared/swing.js`.
Chỉnh độ khó ở `rules.js` (`MUC`). Chỉnh độ mờ nhân vật: số `.2` ở `ghostU` trong `draw()` của `game.js`.
Thử trên máy tính: thêm `?gialap` vào link gốc, vung tay bằng phím Enter (P1) và E (P2).
