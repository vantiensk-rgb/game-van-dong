# Game 08 – Học tiếng Anh 

Dành cho bé 6 tuổi, đã thuộc mặt chữ cái.

## Đã chốt với người dùng (16/12/2026)
- Tên trên menu: **Học tiếng Anh**. Chữ tiếng Anh **in hoa**, giọng **Anh Mỹ**.
- Luồng: chọn chủ đề → chọn kiểu chơi → xếp chỗ (mức, 1 hoặc 2 bạn) → chơi → kết quả.
- Hai kiểu chơi: **Chọn đáp án** và **Xếp chữ**. Giữ chế độ 2 bạn.
- Hình: khu vườn và vài con vật dẫn trò là 3D, từ vựng dùng bộ hình có sẵn (cách C).
- Làm trước 2 chủ đề: Con vật, Màu sắc. Sau thêm: xe cộ, nghề nghiệp, bộ phận cơ thể, đồ gia đình.
- Nhóm từ mở dần khi bé thuộc.

## Cách chơi
Mỗi lượt 90 giây, 1 hoặc 2 bạn, mỗi bạn chọn mức riêng. Đúng 1 câu được 1 sao, nhảy theo trong lúc chờ được thêm 1 sao.

| Mức | Chọn đáp án | Xếp chữ (từ 3–6 chữ cái) |
|---|---|---|
| Dễ | 2 đáp án, có hình | Chữ mờ sẵn trong ô |
| Trung bình | 3 đáp án, có hình | Cho sẵn chữ đầu |
| Khó | 4 đáp án gần giống nhau, hình là dấu hỏi | Không trợ giúp, thêm 1 chữ thừa |

- **Chọn đáp án:** game đọc tiếng Việt, bé giữ tay trên từ tiếng Anh khoảng 0,7–0,9 giây. Đúng thì đọc từ tiếng Anh.
- **Xếp chữ:** game đọc tiếng Anh, bé chạm chữ cái theo thứ tự, mỗi chữ đọc tên. Bảng câu hỏi hiện nghĩa tiếng Việt, không hiện từ tiếng Anh vì sẽ lộ đáp án.
- Sai không trừ điểm: ô rung, game đọc lại. Chọn đáp án sai 2 lần (hoặc chỉ còn 1 ô), hay một chữ cái sai 2 lần, thì đáp án đúng sáng vàng.
- Khoảng 7 giây không trả lời thì game đọc lại.

## Tiến độ
- Mở nhóm tiếp khi ít nhất 4 từ của nhóm được trả lời đúng ngay lần đầu ở 2 lượt khác nhau. Xếp chữ cho phép chạm nhầm 1 lần mỗi từ.
- Tiến độ chung cho hai kiểu chơi, lưu ở `08-tien`. Chơi 2 bạn dùng các nhóm đã mở nhưng không tính tiến độ.
- Nhóm mới hỏi trước, xen từ cũ, từ sai hay gặp lại.

## Danh sách từ
**Con vật (40):**
1. cat, dog, pig, cow, duck
2. fish, bird, frog, bee, ant
3. horse, sheep, goat, mouse, chicken*
4. lion, tiger, bear, monkey, fox
5. rabbit, snake, turtle, snail, crab
6. zebra, panda, koala, camel, wolf
7. shark, whale, dolphin*, octopus*, squid
8. elephant*, giraffe*, kangaroo*, penguin*, butterfly*

(*) trên 6 chữ cái: chỉ có ở Chọn đáp án.

**Màu sắc (11):**
1. red, blue, green, yellow, pink
2. orange, purple, brown, black, white, gray


## File
| File | Việc làm |
|---|---|
| `tu-vung.js` | Chủ đề, nhóm, từ |
| `luat.js` | Mức chơi, chọn câu hỏi, tiến độ (không đụng màn hình) |
| `game.js`, `game.css` | Màn hình và diễn biến |
| `models.js` | Khu vườn, mèo, vịt, vệt sơn |
| `hinh/`, `giong/` | 40 hình WebP (262 KB), 128 câu đọc (khoảng 4 MB, chỉ tải khi chọn chủ đề) |

## Thêm chủ đề
1. Thêm `nhom` vào chủ đề trong `tu-vung.js` (đang có sẵn 4 chủ đề trống).
2. Thêm hình `hinh/<từ>.webp` 256×256. Từ là một chữ thường, không dấu cách.
3. Chạy `node .claude/skills/new-motion-game/tao-giong-tu.mjs`: tự tạo giọng cho từ còn thiếu. Nghe lại các từ công cụ báo.

## Nguồn
- Hình con vật: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) của Microsoft, giấy phép MIT (`hinh/LICENSE-fluent-emoji.txt`). Màu sắc tự vẽ.
- Giọng tiếng Anh: Piper, giọng [en_US kristin](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/kristin/medium), dữ liệu LibriVox, thẻ mô hình ghi public domain. Giọng tiếng Việt: xem `shared/voice/README.md`.

## Chưa kiểm trên iPad
Độ mượt, giữ tay trên ô bằng camera thật, nhảy có được tính không, tiếng đọc có rõ qua TV không.
