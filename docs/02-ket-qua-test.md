# Kết quả test (bản `games/00-test-camera`)

## Laptop HP ProBook 4430s + webcam NexiGo (Chrome, Windows 10)
- Kết quả: **đỏ – "Giật, máy yếu"**. Không lấy được số chi tiết.
- Kết luận: loại laptop, chỉ dùng làm máy soạn code.

## iPad Gen 9 (Safari, camera trước, MediaPipe Lite)
| Chế độ | AI (ms/lần) | FPS hình | Trạng thái | Ghi chú |
|---|---|---|---|---|
| 1 người, 480×360 | **~20 ms** (khoảng 50 lần/giây) | ~43 | 🟢 Mượt | Chạm được 20–25 bóng liên tục, độ trễ thấp |
| 2 người (chỉ 1 người đứng) | **~47 ms** (khoảng 20 lần/giây) | ~19 | 🟢 Mượt | FPS hình thấp do vòng vẽ chờ AI |

## Lỗi và bài học rút ra cho các game sau
1. **Vòng vẽ chờ AI** làm FPS hình tụt khi AI chậm → tách vòng vẽ (requestAnimationFrame) khỏi vòng AI.
2. **Gán người chơi sai**: ở chế độ 2 người mà chỉ có 1 người, người đó luôn thành P1 dù đứng nửa phải, nên không trúng bóng của P2 → gán P1/P2 theo **nửa màn hình** đang đứng.
3. **Khung camera nhỏ**, có lúc ra khung dọc → yêu cầu khung ngang, phóng to toàn màn hình, camera chỉ là nền mờ hoặc khung nhỏ ở góc.
4. Chưa test 2 người thật đứng cùng lúc.
