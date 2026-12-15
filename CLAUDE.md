# Game vận động cho trẻ em – hướng dẫn cho Claude Code

Dự án làm các game vận động kiểu Kinect (Xbox 360) chạy trên trình duyệt. Webcam + AI nhận dạng tư thế người, không cần thiết bị đeo. Trẻ chơi trong nhà vào ngày mưa, hình chiếu lên TV.

Đọc thêm trước khi làm việc:
- `docs/00-tom-tat-du-an.md` – bối cảnh và các quyết định đã chốt
- `docs/01-phan-cung-va-ket-noi.md` – thiết bị và cách nối lên TV
- `docs/02-ket-qua-test.md` – số liệu đo thực tế trên iPad và laptop
- `docs/03-lo-trinh-game.md` – danh sách game và thứ tự làm
- `docs/04-deploy-github-pages.md` – cách đưa lên link chơi

## Quyết định đã chốt (không tự ý đổi)
- **Máy chạy game: iPad Gen 9** (A13, Lightning, iPadOS 18, Safari), dùng **camera trước**.
- **Lên TV:** adapter Lightning → HDMI (loại S64) + cáp HDMI → TV LG 43LK5400PTA (Full HD). Chỉ phản chiếu màn hình iPad, có viền đen hai bên vì iPad tỉ lệ 4:3.
- **Không dùng:** laptop HP ProBook 4430s (test bị đỏ, quá yếu), TV box onn, webcam NexiGo (iPad Lightning không nhận webcam USB).
- **Hosting:** GitHub Pages, repo `vantiensk-rgb/game-van-dong`, link `https://vantiensk-rgb.github.io/game-van-dong/`. Bắt buộc https để iPad mở camera.
- **Có chế độ 1 người và 2 người cùng lúc** cho mọi game phù hợp.
- AI nhận dạng: **MediaPipe Pose Landmarker** (`@mediapipe/tasks-vision@0.10.21`, model `lite` mặc định). Hình camera xử lý ngay trên iPad, không gửi đi đâu.

## Cách làm việc với người dùng
- Trả lời bằng **tiếng Việt**, ngắn gọn, dùng gạch đầu dòng và bảng.
- **Đề xuất trước, chỉ làm khi người dùng nói "duyệt".**
- Thiếu dữ liệu thì hỏi ngắn, không đoán. Không bịa thông số, giá, tên.
- Người dùng test trên iPad và gửi lại video hoặc chữ từ nút "Lấy kết quả".

## Quy tắc kỹ thuật
- Mỗi game là **1 thư mục trong `games/`**, file chính `index.html`, dùng chung code trong `shared/`.
- Chỉ dùng web thuần: HTML + CSS + JavaScript (ES module), không build step, không framework nặng. Thư viện lấy từ `cdn.jsdelivr.net`, ghim phiên bản cụ thể.
- **Phải chạy mượt trên Safari iPad Gen 9.** Mục tiêu: AI ≥ 15 lần/giây, hình ≥ 30 FPS.
  - Vòng vẽ (requestAnimationFrame) **tách riêng** khỏi vòng AI. Không để vẽ hình chờ AI.
  - Model `lite`, camera khoảng 640×480, `numPoses` = số người chơi.
- **Gán người chơi theo vị trí:** nửa trái màn hình = P1 (xanh `#2ec4ff`), nửa phải = P2 (cam `#ff8a2b`). Không gán theo thứ tự phát hiện (lỗi đã gặp ở bản test).
- Hình camera **lật gương** (selfie), lấy khung **ngang**, phóng to toàn màn hình. Khung xương mờ để bé thấy mình.
- Thiết kế cho **màn hình TV 4:3 có viền**: chữ to, màu tươi, nút to. **Điều khiển menu bằng giơ tay giữ yên trên nút khoảng 1 giây**, không cần chạm iPad.
- Có âm thanh (Web Audio): tiếng trúng, tiếng kết thúc, nhạc nền nhẹ. Chỉ bật âm thanh sau lần chạm đầu tiên (quy định của Safari).
- An toàn: lượt chơi 60–90 giây, nhắc nghỉ uống nước, cảnh báo khi bé đứng quá gần.
- Lưu điểm cao bằng `localStorage`, bọc trong try/catch.

## Cấu trúc thư mục
```
Game/
├─ CLAUDE.md               ← file này
├─ README.md               ← giới thiệu ngắn
├─ index.html              ← (sẽ làm) menu chọn game, trang chủ của link GitHub Pages
├─ docs/                   ← tóm tắt, phần cứng, kết quả test, lộ trình, deploy
├─ shared/                 ← code dùng chung cho mọi game (xem shared/README.md)
├─ games/
│  ├─ 00-test-camera/      ← bản test camera + FPS (đã chạy trên iPad)
│  └─ 01-dap-bong-bong/    ← game đầu tiên (đặc tả trong README.md)
└─ .claude/skills/
   ├─ new-motion-game/     ← quy trình tạo game mới
   ├─ deploy-pages/        ← quy trình đưa lên GitHub Pages
   └─ ipad-test/           ← quy trình nhờ người dùng test và đọc kết quả
```

## Lưu ý về repo trên GitHub
Hiện repo chỉ có 1 file `index.html` ở gốc, là bản test camera (giống `games/00-test-camera/index.html`). Khi có menu, thay `index.html` gốc bằng menu và đưa cả thư mục lên. Xem `docs/04-deploy-github-pages.md`.
