# Lộ trình game

| # | Game | Động tác | Độ khó làm | Trạng thái |
|---|---|---|---|---|
| 00 | Test camera | Đứng, vung tay | – | ✅ Xong, đã chạy trên iPad |
| 01 | **Đập bong bóng / hứng trái cây** | Vung tay chạm vật | Dễ | ⏸ Để dành, đã ẩn khỏi menu |
| 02 | **Boxing** | Đấm thẳng, đấm móc, né. 1 người đấm mục tiêu, 2 người đối kháng | Trung bình | ⏸ Để dành, đã ẩn khỏi menu |
| 03 | **Chạy vượt chướng ngại** (giống video mẫu) | Nhảy, ngồi xổm, nghiêng trái phải | Trung bình | 🧪 3 mức, 3 map (Cầu vồng, Rừng xanh, Biển khơi), chờ test iPad. Map để dành: Vũ trụ, Xứ tuyết, Khủng long, Đáy biển, Xứ kẹo |
| 04 | **Bóng bàn** | Vung tay đánh bóng, 2 bạn cùng phe | Trung bình | 🧪 iPad 1 người đã mượt, chờ test 2 người |
| 05 | **Tennis** | Vung thuận/trái tay đúng lúc | Khó hơn (webcam không đo được chiều sâu) | Chưa làm |
| 06 | **Xuyên tường** | Tạo dáng khớp lỗ trên tường, 2 bạn thi đấu | Trung bình | 🧪 3 mức, 12 dáng, lượt 3 phút 20 giây. Xong trên máy, chờ test iPad |
| 07 | Chạy tại chỗ / nhảy dây ảo | Nâng gối, bật nhảy | Dễ | Ý tưởng |
| 08 | **Học tiếng Anh** | Giơ tay chọn từ, xếp chữ cái. Nhiều chủ đề, làm trước Con vật và Màu sắc | Trung bình | 🧪 Chọn đáp án và Xếp chữ, 3 mức, 51 từ. iPad 1 người Chọn đáp án đã mượt, chờ test Xếp chữ và 2 người. Để dành: Xe cộ, Nghề nghiệp, Cơ thể, Đồ gia đình |
| – | **Menu chọn game** (`index.html` gốc) | Giơ tay chọn. 5 game mỗi hàng, thấy 2 hàng; quá 10 game thì vuốt hoặc chọn nút "Xem thêm" | Dễ | 🧪 Bố cục mới, chờ test iPad |

Lưu ý: webcam thường không có chiều sâu như Kinect. Tennis và bóng bàn sẽ ước lượng theo tốc độ vung tay. Boxing, chạy và đập bóng thì làm tốt.

## Thứ tự làm
1. Tách code chung ra `shared/` khi làm Game 01.
2. Menu + Game 03 (làm trước vì giống video mẫu) → các game còn lại, người dùng chọn.
3. Mỗi game: đề xuất → người dùng duyệt → làm → deploy → người dùng test trên iPad → sửa.

## Ý tưởng chờ phân tích
Người dùng gửi ngày 16/12/2026 để tham khảo, **chưa duyệt làm game nào**. Sau này phân tích rồi mới chọn.

**Kinect Sports (12 môn)**

| Phần 1 (2010) | Phần 2 (2011) |
|---|---|
| Bowling | Tennis (trùng game 05) |
| Quyền anh (trùng game 02) | Golf |
| Bóng bàn (đã có game 04) | Trượt tuyết |
| Bóng đá | Phi tiêu |
| Bóng chuyền bãi biển | Bóng chày |
| Điền kinh: chạy, nhảy, ném | Bóng bầu dục Mỹ |

**Các tựa game Kinect khác**

| Nhóm | Tựa game | Nội dung chính |
|---|---|---|
| Thể thao | Deca Sports Freedom (danh sách ghi "Rất đáng thử") | Tennis, boxing, bắn cung, bóng chuyền |
| Thể thao | MotionSports | Bóng đá, boxing, trượt tuyết, đua xe |
| Thể thao | London 2012 | Chạy, nhảy, ném lao, ném đĩa, bơi |
| Thể thao | Game Party: In Motion | Trò chơi mini: phi tiêu, ném bóng |
| Vận động | Kinect Adventures! | Nhảy né chướng ngại, lái bè vượt thác, đập bóng |
| Vận động | Fruit Ninja Kinect | Dùng tay chém trái cây, 2 người thi đấu |
| Vận động | Hole in the Wall (giống game 06) | Tạo dáng lọt qua lỗ trên tường |
| Vận động | Twister Mania | Tạo dáng theo yêu cầu trên màn hình |
| Nhảy múa | **Just Dance Kids 2** (người dùng nhấn riêng) | Nhảy theo nhân vật, nhạc trẻ em |
| Nhảy múa | Just Dance: Disney Party | Nhạc phim hoạt hình |
| Nhảy múa | Dance Central 3 | Nhảy theo vũ đạo, chấm điểm động tác |
| Nhảy múa | Just Dance 4 | Nhảy theo nhạc, tối đa 4 người |
| Phiêu lưu | Kinect Rush (danh sách ghi "Rất đáng thử") | Chạy, nhảy, né chướng ngại, chơi 2 người |
| Phiêu lưu | Kinect: Disneyland Adventures | Khám phá công viên, trò chơi tương tác |
| Phiêu lưu | Kinectimals | Nuôi thú ảo: vuốt ve, chơi bóng |

Ghi chú khi phân tích:
- Nhiều tựa trùng môn, nên chọn theo **môn hoặc kiểu chơi**, không theo tựa game.
- Repo là Public: chỉ mượn ý tưởng cách chơi. Nhân vật, nhạc, hình ảnh phải tự làm hoặc dùng loại có giấy phép miễn phí.
