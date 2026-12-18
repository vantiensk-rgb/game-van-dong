# shared/ – code dùng chung cho mọi game

| File | Việc làm |
|---|---|
| `app.js` | Trang gốc: bật camera/AI/tiếng một lần, menu, mở và đóng game |
| `pose.js`, `pose-worker.js` | Camera + MediaPipe ở luồng riêng, trả về 17 điểm COCO đã lật gương; người giả `?gialap` |
| `players.js` | Gán P1/P2 theo vị trí, nhận đổi làn / nhảy / ngồi, ngưỡng động tác do game truyền vào |
| `khoa-nguoi.js` | Khóa vào đúng bé từ lúc đếm ngược, bỏ qua người lạ, bôi đen phần hình ngoài các bé trước khi đưa cho AI |
| `swing.js` | Nhận cú vung tay: tốc độ cổ tay so với vai, tay trái hoặc phải |
| `hand-ui.js` | Bấm nút `[data-hand]` bằng cách giơ tay giữ khoảng 1 giây |
| `tay-chon.js` | Con trỏ tay riêng từng bé trong lúc chơi, giữ trên ô để chọn (game 08) |
| `kit3d.js` | Three.js: mặt đường cong, gộp hình, vẽ theo lô, tự chỉnh độ nét |
| `khan-dai.js` | Khán đài, chỗ ngồi, bảng đèn nhà thi đấu (game 04, 06) |
| `stage.js` | Khung 16:9 cho TV full hoặc khung 4:3 |
| `audio.js`, `voice/`, `music/` | Tiếng động, nhạc nền (file và tự tạo), 59 câu tiếng Việt ghi sẵn; `doc()` đọc nối nhiều câu, `nap()` nạp giọng riêng của game |
| `perf.js` | Đo FPS, đoạn chữ "Lấy kết quả" |
| `gui.js` | Tự gửi kết quả về Google Sheet, mất mạng thì gửi bù |
| `store.js` | Lưu cài đặt và điểm cao |
| `theme.css` | Màu, chữ, nút |

Chỉ số COCO-17: 0 mũi, 1-2 mắt, 3-4 tai, 5-6 vai, 7-8 khuỷu, 9-10 cổ tay, 11-12 hông, 13-14 gối, 15-16 cổ chân.
