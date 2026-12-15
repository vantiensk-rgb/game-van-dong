# Game 01 – Đập bong bóng (đặc tả, chờ duyệt)

## Luồng màn hình
1. **Màn hình chờ:** camera toàn màn hình (lật gương, mờ nhẹ). Hai nút to: "1 người" và "2 người". Giơ tay giữ trên nút khoảng 1 giây để chọn.
2. **Xếp chỗ:** chế độ 2 người hiện vạch chia giữa, nhắc "P1 đứng bên trái, P2 đứng bên phải". Đủ người thì tự bắt đầu.
3. **Đếm ngược 3-2-1** có tiếng.
4. **Chơi 60 giây:**
   - Bóng nhiều màu bay từ dưới lên, ở vùng tay với tới (nửa trên cơ thể).
   - Bóng thường +1, **bóng vàng +2**, **bóng bom −2** (chạm thì rung màn hình, tiếng nổ trầm).
   - Tốc độ tăng dần theo thời gian.
   - Hiệu ứng nổ bóng (hạt văng) và tiếng "bốp".
5. **Kết thúc:** bảng điểm; chế độ 2 người hiện người thắng; lưu điểm cao. Giơ tay chọn "Chơi lại" hoặc "Về menu".

## Chế độ 2 người
- Mỗi bé một nửa màn hình, bóng của ai nằm bên đó, màu viền theo người chơi (P1 xanh, P2 cam).
- Người chơi xác định theo nửa đang đứng.

## Yêu cầu kỹ thuật
- Dùng `shared/` (tách từ bản test).
- Vòng vẽ tách khỏi vòng AI; trên iPad Gen 9 mục tiêu hình ≥ 30 FPS.
- Va chạm: cổ tay (điểm 9, 10), bán kính rộng hơn hình bóng khoảng 20% cho dễ trúng.
