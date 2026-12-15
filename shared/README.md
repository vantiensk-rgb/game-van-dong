# shared/ – code dùng chung (sẽ tách ra khi làm Game 01)

Mọi game import các module này bằng đường dẫn tương đối, ví dụ `import { startPose } from '../../shared/pose.js'`.

| File (dự kiến) | Việc làm | Ghi chú từ bản test |
|---|---|---|
| `pose.js` | Mở camera, tải MediaPipe Pose Landmarker, chạy vòng AI riêng, trả về tư thế đã chuẩn hóa 17 điểm (COCO) | `@mediapipe/tasks-vision@0.10.21`, model lite, GPU rồi lùi về CPU. Lật gương x = 1 - x |
| `players.js` | Gán P1/P2 theo nửa màn hình, giữ ổn định giữa các khung hình, báo khi thiếu người hoặc đứng quá gần | Không gán theo thứ tự phát hiện |
| `hand-ui.js` | Nút bấm bằng tay: đưa cổ tay vào nút, giữ khoảng 1 giây, có vòng tiến trình | Dùng cho menu và màn hình kết thúc |
| `audio.js` | Âm thanh bằng Web Audio: trúng, trượt, đếm ngược, kết thúc, nhạc nền | Mở khóa âm thanh sau lần chạm đầu |
| `hud.js` | Điểm, đồng hồ, đếm ngược 3-2-1, bảng kết quả, điểm cao (localStorage) | Chữ to, màu P1 `#2ec4ff`, P2 `#ff8a2b` |
| `theme.css` | Màu, font (Baloo 2 + Be Vietnam Pro), nút to | Thiết kế cho TV 4:3 |

Chỉ số tư thế (COCO-17): 0 mũi, 1-2 mắt, 3-4 tai, 5-6 vai, 7-8 khuỷu, 9-10 cổ tay, 11-12 hông, 13-14 gối, 15-16 cổ chân (số lẻ = bên trái của người chơi).
Bảng chuyển từ MediaPipe 33 điểm: `[0,2,5,7,8,11,12,13,14,15,16,23,24,25,26,27,28]`.
