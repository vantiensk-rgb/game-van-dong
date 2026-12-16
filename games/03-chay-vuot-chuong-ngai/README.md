# Game 03 – Chạy cầu vồng (3D)

| Bé làm | Nhân vật |
|---|---|
| Nghiêng hoặc bước trái/phải | Đổi làn |
| Nhảy | Nhảy qua vật thấp ngang đường |
| Ngồi xổm hoặc cúi thấp | Chui qua thanh ngang đầu |

Thứ tự màn hình: mấy bạn chơi → chọn map → xếp chỗ và chọn mức → chạy → kết quả.

| Map | Nhảy | Ngồi | Né |
|---|---|---|---|
| Cầu vồng | Rào đỏ trắng | Thanh vàng | Trụ tròn |
| Rừng xanh | Khúc gỗ | Cành cây, dây leo | Tảng đá |
| Biển khơi | Sóng | Dây cờ, mỏ neo | Thùng gỗ đeo phao |
| Bất ngờ | Chọn ngẫu nhiên, khác map vừa chơi | | |

- 1 người: một đường. 2 người: P1 Thỏ xanh bên trái, P2 Cáo cam bên phải, cùng một bài chướng ngại.
- Một lượt 75 giây, 3 màn, mỗi màn nhanh hơn. Sau mỗi 3 lượt nhắc nghỉ uống nước 20 giây.
- Xu +10, vượt chướng ngại +20, tim +30. Va chạm mất 1 tim nhưng vẫn chạy tiếp, hết tim cũng không thua.
- Mức riêng từng bạn: Dễ (17 chướng ngại một lượt), Trung bình (22), Khó (27). Dễ nhận cả động tác nhẹ, được trễ lâu hơn, không có trụ thứ hai. Trung bình là mức "Bé 6 tuổi" cũ.
- Hai bạn khác mức: tốc độ theo bạn mức thấp, bạn mức cao gặp dày hơn; chung nhịp nên lời nhắc đúng cho cả hai.
- Kỷ lục lưu riêng từng mức (`03-diem-de`, `-tb`, `-kho`).
- Bé ra khỏi khung: nhắc; không còn ai: tự tạm dừng, đứng lại thì chơi tiếp.

File: `game.js` (luật, màn hình, vẽ), `level.js` (mức chơi, xếp chướng ngại), `maps/` (mỗi map một file: màu 3 màn, cảnh, chướng ngại; `chung.js` ghi cách viết map), `models.js` (nhân vật, xu, tim, mây), `game.css`.
Chỉnh tốc độ, độ dày và độ nhạy động tác ở `MUC` trong `level.js`.
Thử trên máy tính: thêm `?gialap` vào link gốc, dùng phím mũi tên và WASD.
