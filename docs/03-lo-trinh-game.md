# Lộ trình game

| # | Game | Động tác | Độ khó làm | Trạng thái |
|---|---|---|---|---|
| 00 | Test camera | Đứng, vung tay | – | ✅ Xong, đã chạy trên iPad |
| 01 | **Đập bong bóng / hứng trái cây** | Vung tay chạm vật | Dễ | ⏳ Chờ duyệt |
| 02 | **Boxing** | Đấm thẳng, đấm móc, né. 1 người đấm mục tiêu, 2 người đối kháng | Trung bình | Chưa làm |
| 03 | **Chạy vượt chướng ngại** (giống video mẫu) | Nhảy, ngồi xổm, nghiêng trái phải | Trung bình | 🧪 3 mức, 3 map (Cầu vồng, Rừng xanh, Biển khơi), chờ test iPad. Map để dành: Vũ trụ, Xứ tuyết, Khủng long, Đáy biển, Xứ kẹo |
| 04 | **Bóng bàn** | Vung tay đánh bóng, 2 bạn cùng phe | Trung bình | 🧪 iPad 1 người đã mượt, chờ test 2 người |
| 05 | **Tennis** | Vung thuận/trái tay đúng lúc | Khó hơn (webcam không đo được chiều sâu) | Chưa làm |
| 06 | Bắt chước tư thế (lỗ trên tường) | Tạo dáng khớp hình | Trung bình | Ý tưởng |
| 07 | Chạy tại chỗ / nhảy dây ảo | Nâng gối, bật nhảy | Dễ | Ý tưởng |
| – | **Menu chọn game** (`index.html` gốc) | Giơ tay chọn | Dễ | 🧪 Đã làm, chờ test iPad |

Lưu ý: webcam thường không có chiều sâu như Kinect. Tennis và bóng bàn sẽ ước lượng theo tốc độ vung tay. Boxing, chạy và đập bóng thì làm tốt.

## Thứ tự làm
1. Tách code chung ra `shared/` khi làm Game 01.
2. Menu + Game 03 (làm trước vì giống video mẫu) → các game còn lại, người dùng chọn.
3. Mỗi game: đề xuất → người dùng duyệt → làm → deploy → người dùng test trên iPad → sửa.
