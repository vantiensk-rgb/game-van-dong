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
| 09 | **Bay lượn siêu nhân** (PDF số 1) | Dang tay, nghiêng người lượn, giơ/hạ tay bay cao thấp. 1 người hoặc 2 người chung bầu trời | Trung bình | 🧪 3 mức, 3 chặng, lượt 81 giây. Xong trên máy (người giả), chờ test iPad |
| 10 | **Cắt hoa quả** (PDF số 12) | Vung tay cắt trái cây, tránh ớt cay. 2 bạn cùng phe, điểm đội chung | Dễ | 🧪 3 mức riêng từng bé, lượt 75 giây, nền tranh sân đình. Xong trên máy (logic), chờ test iPad |
| 11 | **Đèn xanh đèn đỏ** (PDF số 16) | Chạy tại chỗ nâng gối khi đèn xanh, đóng băng khi đèn đỏ. 2 bạn cùng phe, điểm đội chung | Dễ | 🧪 3 mức riêng từng bé, lượt 80 giây, đích 45 m, nền tranh sân chơi, búp bê tự vẽ. Xong trên máy (logic), chờ test iPad |
| 12 | **Né bóng tuyết** (PDF số 10) | Bước ngang giữa 3 làn né bóng tuyết, hứng sao và rương quà bí mật. 2 bạn cùng phe, điểm đội chung | Dễ | 🧪 3 mức riêng từng bé, lượt 75 giây, nền tranh làng Giáng sinh, nhân vật quay lưng. Xong trên máy (logic + giả lập), chờ test iPad |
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

**Tuyển tập 21 game AR** (người dùng gửi ngày 18/12/2026, file PDF để ngoài repo, không đưa lên vì repo Public)

Người dùng gọi game theo **số PDF**. Khi bắt đầu làm game nào, ghi số thư mục dự án vào bảng đối chiếu dưới đây (quy trình ở skill `new-motion-game`, mục 0).

| Số PDF | Số dự án (thư mục `games/`) |
|---|---|
| 1 | 09 (`games/09-bay-luon-sieu-nhan/`) |
| 12 | 10 (`games/10-cat-hoa-qua/`) |
| 16 | 11 (`games/11-den-xanh-den-do/`) |
| 10 | 12 (`games/12-ne-bong-tuyet/`) |

| # | Nhóm | Game | Động tác chính | Trùng/gần game đã có | Ghi chú |
|---|---|---|---|---|---|
| 1 | Toàn thân | Bay Lượn Siêu Nhân | Dang tay, nghiêng người lái, nâng/hạ tay bay lên xuống | – | 🧪 Đã làm (game 09), chờ test iPad |
| 2 | Toàn thân | Nhảy Dây Siêu Cấp | Bật nhảy đúng lúc dây quét qua | Gần ý tưởng 07 | |
| 3 | Toàn thân | Võ Sĩ Kung Fu: Né Đòn | Ngồi xổm, nghiêng trái/phải, nhảy | Gần 03 | |
| 4 | Toàn thân | Leo Núi Thám Hiểm | Với tay, nhấc gối chạm mỏm đá | – | Khó hơn: cần bắt cả đầu gối |
| 5 | Toàn thân | Khiên Sao Bảo Vệ | Dang tay, bước ngang hứng sao, né thiên thạch | – | Dễ làm |
| 6 | Toàn thân | Chèo Thuyền Vượt Thác | Kéo tay trái/phải như chèo | – | |
| 7 | Toàn thân | Pháo Hoa Giậm Chân | Bước sang ô rồi giậm/nhảy | – | |
| 8 | Toàn thân | Băng Qua Lưới Laser | Khom, nghiêng, ngồi xổm né tia | Gần 06 | Khó hơn: va chạm theo từng đoạn xương |
| 9 | Toàn thân | Chạy Trốn Khủng Long | Chạy tại chỗ, nhảy | Gần 03, 07 | |
| 10 | Toàn thân | Né Bóng Tuyết | Bước ngang giữa 3 làn | – | 🧪 Đã làm (game 12), rương quà bí mật mở quà bất ngờ, chờ test iPad |
| 11 | Toàn thân | Đi Trên Dây Thăng Bằng | Nghiêng người ngược chiều gió | – | |
| 12 | Tay | Chém Hoa Quả | Vung tay chém, tránh bom | – | 🧪 Đã làm thành game 10 **Cắt hoa quả** (đổi tên nhẹ nhàng, bom → ớt cay, không mất mạng), chờ test iPad |
| 13 | Tay | Đập Bong Bóng Đại Dương | Chạm tay vào bong bóng | **Trùng 01** | Dễ làm |
| 14 | Tay | Thủ Môn Bắt Bóng | Vung tay, nhảy cản bóng | – | Bóng bay tới gần cần chiều sâu: tính theo thời gian, không theo độ xa tay |
| 15 | Tay | Dàn Nhạc Không Khí | Gõ tay vào trống ảo | – | Cần âm thanh trễ thấp (bài học 49) |
| 16 | Toàn thân | Đèn Xanh – Đèn Đỏ | Chạy tại chỗ rồi đứng im | – | 🧪 Đã làm (game 11), búp bê tự vẽ váy xanh ngọc chấm bi, chờ test iPad |
| 17 | Học tập | Phân Loại Rác | Hất rác vào 1 trong 3 thùng | – | Cần hình + giọng đọc cho bé 4 tuổi |
| 18 | Học tập | Bắn Bóng Toán Học | Đập bóng mang đáp án cộng/trừ | Hợp kiểu 08 | Bé 4 tuổi: phạm vi 10, có giọng đọc |
| 19 | Học tập | Đua Xe Nghiêng Người | Nghiêng vai lái, giơ 2 tay tăng tốc | – | 2 người cần tính thêm |
| 20 | Hóa thân | Siêu Nhân Bắn Chưởng | Chụm tay nạp lực, đẩy tay bắn | – | Đẩy tay ra trước cần chiều sâu: đổi động tác (vd giơ 2 tay ngang ngực) |
| 21 | Hóa thân | Nông Trại Thú Cưng | Vẫy tay, xoa đầu thú, ném bóng | – | 2 người cần tính thêm |

Ghi chú về tuyển tập 21 game:
- PDF gợi ý vẽ 2D (Canvas), dự án đã chốt **3D Three.js**: làm theo 3D.
- Hình minh họa trong PDF là cảnh bé chơi trước TV với khung game 3D hoạt hình, khớp hướng dự án.

Ghi chú khi phân tích:
- Nhiều tựa trùng môn, nên chọn theo **môn hoặc kiểu chơi**, không theo tựa game.
- Repo là Public: chỉ mượn ý tưởng cách chơi. Nhân vật, nhạc, hình ảnh phải tự làm hoặc dùng loại có giấy phép miễn phí.
