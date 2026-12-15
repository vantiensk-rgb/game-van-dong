# Tóm tắt dự án (đến ngày 15/12/2026)

## Ý tưởng ban đầu
- Trước đây định mua Xbox 360 + Kinect cho con chơi các trò vận động.
- Xem một video: người ta vibe code game web, dùng camera laptop nhận dạng tư thế, cắm HDMI lên TV, các bé nhảy và nghiêng người để điều khiển nhân vật chạy trên đường cầu vồng 3D.
- Mục tiêu: tự làm bộ game tương tự để các bé vận động trong nhà ngày mưa. Các game: bóng bàn, tennis, boxing, chạy vượt chướng ngại…, có **chế độ 1 người và 2 người**.

## Thiết bị đã xem xét

| Thiết bị | Kết luận | Lý do |
|---|---|---|
| **iPad Gen 9** (A13, Lightning, iPadOS 18.7.8) | ✅ **Chọn làm máy chính** | Test thực tế rất mượt |
| Laptop HP ProBook 4430s (Win 10, RAM 6GB, SSD, Intel HD 3000) | ❌ Loại | Test báo đỏ "Giật – máy yếu" |
| TV box onn 4K 2023 (Google TV) | ❌ Loại | Chip Cortex-A35 yếu, không có cổng USB riêng cho webcam, phải viết app Android |
| Webcam NexiGo (USB) | ❌ Không dùng | iPad Gen 9 cổng Lightning không nhận webcam ngoài (chỉ iPad USB-C mới nhận) |
| iPhone 6s / iPhone 7 | ❌ Không dùng | Yếu, chỉ lên được iOS 15 |
| TV LG 43LK5400PTA (Full HD, webOS) | ✅ Màn hình | Có HDMI, không có AirPlay nên cắm dây |

## Phương án đã thống nhất: iPad chiếu lên TV
```
[iPad Gen 9: chạy game + camera trước + AI]
        │ cổng Lightning
[Adapter Lightning → HDMI loại S64] ── cổng sạc phụ ← củ sạc iPad
        │ cáp HDMI (mua thêm, không kèm adapter)
[TV LG 43LK5400PTA]
```
- Adapter S64: không bắt buộc cắm sạc để xuất hình, nhưng **khi chơi luôn cắm sạc** vì AI chạy liên tục rất hao pin. Shop ghi tương thích iPhone, không nhắc iPad; có chính sách trả hàng 15 ngày nên test ngay khi nhận.
- Adapter và cáp HDMI **chỉ để đưa hình lên TV**. Game, camera và AI đều chạy trên iPad, nên chưa có adapter vẫn test được trên màn hình iPad.
- Phản chiếu màn hình iPad lên TV sẽ có viền đen hai bên (4:3 so với 16:9).

## Công nghệ
- Game web 1 file HTML, chạy trên Safari, điều khiển bằng nhận dạng tư thế **MediaPipe Pose Landmarker**. Hình camera xử lý ngay trên iPad, không gửi đi đâu.
- Đưa lên **GitHub Pages** (bắt buộc https để iPad bật camera). Repo `vantiensk-rgb/game-van-dong` (Public), link `https://vantiensk-rgb.github.io/game-van-dong/`.
- Trang artifact của Claude **không** dùng được vì chặn camera.

## Việc đã làm
1. Làm bản test camera: chọn camera, chọn bộ AI (MediaPipe Lite/Full, MoveNet), 1 hoặc 2 người, hiện khung xương, đo FPS, thử chạm bong bóng, nút "Lấy kết quả".
2. Test trên laptop: đỏ, loại laptop.
3. Đưa bản test lên GitHub Pages: Claude thao tác trên trình duyệt, người dùng tự đăng nhập GitHub (có 2FA).
4. Test trên iPad: 1 người rất mượt, 2 người vẫn xanh. Chi tiết trong `02-ket-qua-test.md`.

## Việc tiếp theo
- Làm **Game 1 – Đập bong bóng** (đặc tả trong `games/01-dap-bong-bong/README.md`), chờ người dùng "duyệt".
- Test 2 người thật đứng cùng lúc.
- Mua adapter S64 + cáp HDMI, thử chiếu lên TV.
- Làm menu chọn game, rồi lần lượt các game trong `03-lo-trinh-game.md`.
