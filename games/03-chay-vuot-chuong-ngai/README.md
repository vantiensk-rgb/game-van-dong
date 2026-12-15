# Game 03 – Chạy cầu vồng (3D)

| Bé làm | Nhân vật |
|---|---|
| Nghiêng hoặc bước trái/phải | Đổi làn |
| Nhảy | Nhảy qua rào đỏ trắng |
| Ngồi xổm hoặc cúi thấp | Chui qua thanh vàng |

- 1 người: một đường. 2 người: P1 Thỏ xanh bên trái, P2 Cáo cam bên phải, cùng một bài chướng ngại.
- Một lượt 75 giây, 3 màn, mỗi màn nhanh hơn. Sau mỗi 3 lượt nhắc nghỉ uống nước 20 giây.
- Xu +10, vượt chướng ngại +20, tim +30. Va chạm mất 1 tim nhưng vẫn chạy tiếp, hết tim cũng không thua.
- Mức "Bé 4 tuổi": động tác nhẹ hơn vẫn nhận, bớt trụ chắn, được trễ lâu hơn. Đổi mức ở màn xếp chỗ.
- Bé ra khỏi khung: nhắc; không còn ai: tự tạm dừng, đứng lại thì chơi tiếp.

File: `game.js` (luật, màn hình, vẽ), `level.js` (màu màn, tốc độ, xếp chướng ngại), `models.js` (nhân vật, đồ vật), `game.css`.
Chỉnh tốc độ ở `level.js` (`speed`, `gap`), độ nhạy động tác ở `shared/players.js` (`LEVELS`).
Thử trên máy tính: thêm `?gialap` vào link gốc, dùng phím mũi tên và WASD.
