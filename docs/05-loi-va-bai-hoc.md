# Lỗi và bài học

Đọc trước khi viết hoặc sửa game. Gặp lỗi mới thì nhắc người dùng rồi thêm vào đây.
Cột "Xác nhận": **iPad** = đã thấy trên iPad thật; **Máy** = đã kiểm trên Chrome máy tính; **Phòng ngừa** = làm trước để tránh, chưa kiểm trên iPad.

| # | Vấn đề | Cách làm | Xác nhận |
|---|---|---|---|
| 1 | Vòng vẽ chờ AI làm hình tụt còn ~19 FPS khi 2 người | AI chạy trong worker riêng, tối đa ~20 lần/giây | Lỗi: iPad. Cách sửa: Máy |
| 2 | Gán P1/P2 theo thứ tự phát hiện bị sai | Gán theo nửa màn hình đang đứng | Lỗi: iPad. Cách sửa: Máy |
| 3 | MediaPipe nạp wasm bằng `importScripts`, không chạy trong module worker | Dùng worker thường + `import()` động, có đường lùi về luồng chính | Máy |
| 4 | Lần nhận dạng đầu tiên chậm vài giây (GPU biên dịch) | Chờ tới 25 giây ở lần đầu, sau đó 6 giây | Máy |
| 5 | Mỗi lần đổi trang Safari có thể đòi chạm lại để bật tiếng, camera | Menu và game chung một trang | Phòng ngừa |
| 6 | Emoji mới (🪙, 🔁) bị ô vuông trên một số máy | Biểu tượng quan trọng tự vẽ bằng CSS/SVG | Máy |
| 7 | Nhiều vật 3D làm nhiều lần vẽ | Gộp hình + InstancedMesh: cả cảnh dưới 30 lần vẽ, khoảng 60 nghìn tam giác | Máy |
| 8 | iPad 2160 điểm ngang nhưng TV chỉ nhận ~1440×810 cho khung game | Vẽ 3D ở ~810 dòng, FPS < 42 thì tự giảm | Phòng ngừa |
| 9 | Thanh Safari làm khung 16:9 lệch tâm, TV phóng sẽ lệch | `shared/stage.js` bù chiều cao thanh; tốt nhất mở từ Màn hình chính | Phòng ngừa |
| 10 | Camera và AI có độ trễ, bé nhảy đúng vẫn bị tính trượt | Chờ thêm 0,18 giây (bé 6 tuổi) hoặc 0,32 giây (bé 4 tuổi) rồi mới tính va | Phòng ngừa |
| 11 | Giơ tay làm vai nhích lên, dễ nhầm là nhảy | Chỉ tính nhảy khi cả vai và hông cùng lên | Phòng ngừa |
| 12 | `git add -A` khi thiếu `index.html` gốc sẽ xóa trang đang chạy | Xem `git status` trước khi commit | Máy |
| 13 | `kit3d.js` uốn cong mặt đất cho mọi vật 3D, làm bàn bóng bàn bị cong | Vật liệu nào cần thẳng thì đặt `defines.KHONG_CONG` | Máy |
| 14 | Nhân vật nhìn từ sau lưng che mất bóng | Vẽ mờ khoảng 20%, viền rõ hơn, vợt vẫn đặc; vẽ lượt độ sâu trước để các khối không chồng nhau | Máy |
| 15 | Khán giả đông dễ làm nặng | Gộp 1 lần vẽ (InstancedMesh), con ít cạnh, nhún bằng GPU: cả nhà thi đấu khoảng 68 nghìn tam giác | Máy, chưa đo iPad |
| 16 | Bé vung tay hơi sớm hoặc muộn, AI lại trễ | Cho sớm 0,5–0,8 giây, muộn 0,36–0,55 giây; bóng bay tiếp qua người rồi mới tính trượt | Phòng ngừa |
| 17 | Video, hình xem thử nặng hàng chục MB lọt vào repo | Để trong `xem-thu/`, đã chặn bằng `.gitignore` | Máy |
| 18 | Giọng đọc của Safari (`speechSynthesis`) làm hình khựng khoảng 0,3 giây mỗi lần đọc | Đọc bằng file ghi sẵn trong `shared/voice/`, phát qua Web Audio, không gọi `speechSynthesis` nữa | iPad |
| 19 | File nhạc nén AAC có khoảng trễ ở đầu, lặp lại dễ bị hở tiếng | Cắt đúng số nhịp, thêm 0,25 giây nhạc ở hai đầu, đặt `loopStart`/`loopEnd` bên trong | Máy, chưa nghe trên iPad |
| 20 | Icon động bị chia đôi, có lúc mất hình trên iPad: Safari không tính chiều cao theo `aspect-ratio` khi con cao theo `%` | Vẽ từng hình ra `<canvas>`, không dời ảnh lớn bằng CSS | Lỗi: iPad, dựng lại được trên máy. Cách sửa: Máy, chưa xem lại iPad |
| 21 | Hai bạn khác mức mà mỗi bạn một bài riêng thì lời nhắc "Nhảy", "Ngồi" bị chồng nhau | Xếp một bài chung theo mức cao, bạn mức thấp bỏ bớt chướng ngại, giữ nguyên xu và nhịp | Máy |
| 22 | Thêm map dễ làm nặng cảnh (bản đầu của hai map mới khoảng 76 nghìn tam giác, Cầu vồng 63 nghìn) | Vật lặp nhiều (cọc, cây, bụi) dùng ít cạnh; chỉ dựng map đang chọn, đổi map thì xóa hình cũ: riêng phần cảnh 3 map còn khoảng 28–30 nghìn khi chơi 2 người | iPad 1 người: 59,9 FPS. 2 người: chưa đo |
| 23 | Hiện chữ và emoji cỡ lớn lần đầu lúc đang chạy, nghi làm iPad khựng 146 ms | Ảnh WebP tự vẽ giải nén trước, đặt sẵn thành lớp trong suốt, lúc cần chỉ đổi độ mờ và co giãn | Lỗi và cách sửa: iPad (1 lượt, hết khựng, khung chậm nhất 33 ms). Nguyên nhân: rất có thể |
| 24 | Làm vật "dưới nước" bằng lớp nước trong suốt: lớp này đè lên đảo và tốn GPU | Pha màu nước ngay trong vật liệu của con vật (`onBeforeCompile`), vật vẫn đặc | Máy |
| 25 | Con vật dựng bằng cầu, ống mịn tốn 700–1.200 tam giác mỗi con | Ống rỗng hai đầu, cầu 7×5, bỏ mặt đáy và mặt sau không thấy: còn 150–420, nhìn từ xa không khác | Máy |
| 26 | So độ nặng các map bằng tổng tam giác lúc đang chơi bị sai, vì chướng ngại xuất hiện ngẫu nhiên (từng báo nhầm Biển khơi nặng hơn 10%) | So riêng phần cảnh cố định, lấy từ `__game.debug.nhom` (mỗi cặp: số vật, số tam giác) | Máy |
| 27 | Đoán vật gây nặng bằng mắt dễ sai: tưởng cá heo, thật ra là cọc và ván cầu | Đo từng nhóm rồi mới sửa | Máy |
| 28 | Ô "Bất ngờ" không ra Cầu vồng ở lượt đầu, vì loại map đang dựng làm nền chứ không phải map vừa chơi | Lưu riêng map vừa chơi (`03-map-cuoi`) | Máy |
| 29 | Tiêu đề dài đè lên nút "← Menu" ở khung 4:3 | Cỡ chữ dùng `min(cqh, cqw)`, luôn chụp thử cả 16:9 và 4:3 | Máy |
| 30 | Đổi mức chơi, khóa lưu có thể làm mất cài đặt và kỷ lục cũ trên iPad | Đọc khóa mới, không có thì lấy từ khóa cũ rồi đổi sang tên mới | Máy |
| 31 | So dáng bằng góc từng đoạn tay dễ dãi quá: dang ngang vẫn qua được tường giơ tay chữ V | Tay thẳng chấm hướng vai → cổ tay, thêm điều kiện khuỷu không gập; chi kém nhất cũng phải đạt ngưỡng | Máy |
| 32 | Người giả dựng từ chính dáng mẫu nên luôn đúng, không chứng minh AI đọc được | Cho MediaPipe thật nhìn người 3D ở nhiều góc máy, chế độ video. Nhờ vậy sửa dáng Lực sĩ từ 88°/176° về 80°/165° | Máy, chưa thử người thật |
| 33 | Hiệu ứng `transform: scale()` làm mất `translate(-50%)`, chữ bị lệch sang phải | Keyframes phải ghi lại cả `translate` | Máy |
| 34 | Tiêu đề màn xếp chỗ lại đè nút Menu ở khung 4:3 (trùng bài 29), game 04 có thể cũng bị | Game 06 đã dùng `min(8cqh, 4.5cqw)`, game 04 chưa sửa | Máy |
| 35 | Giọng Anh Mỹ của Piper (kristin, ljspeech) ghi phiên âm "en": Z đọc "zed", ZEBRA đọc kiểu Anh | Không đổi cấu hình sang "en-us", vì mô hình chưa học các âm đó (đã đo trong file: âm `æ` giống hệt ô chưa dùng). Chỉ viết lại từ: "zee", "zeebra" | Máy |
| 36 | Từ đơn rất ngắn đôi khi bị kéo đuôi rè (chữ F dài 2,9 giây) | Tạo 8 bản mỗi từ, bộ nghe en-US của Windows chấm, lấy bản rõ nhất. kristin có bản nghe đúng cho 49/51 từ | Máy, chờ người dùng nghe |
| 37 | Chạy hai lệnh tạo giọng cùng lúc thì hỏng file, vì dùng chung file tạm | Chạy lần lượt | Máy |
| 38 | Con trỏ bàn tay che mất chữ đang chọn | Vào ô thì vẽ mờ bàn tay, chỉ còn vòng chạy rõ | Máy |
| 39 | Câu mới hiện ra đúng chỗ tay đang giơ sẽ bị chọn nhầm | Khóa ô nằm sẵn dưới tay tới khi tay rời đi hoặc hết 1,2 giây | Phòng ngừa |
| 40 | Bản mô phỏng Xếp chữ hiện luôn từ "Duck" trên bảng câu hỏi, lộ đáp án | Hiện nghĩa tiếng Việt, từ tiếng Anh chỉ đọc lên | Máy |
| 41 | Người lớn đi lại phía sau làm game bắt nhầm sang người khác: mỗi lần nhận dạng lại chọn 2 người to nhất, không nhớ ai đang chơi; người lớn ở xa vẫn to bằng bé | Khóa từng bé từ lúc đếm ngược (`shared/khoa-nguoi.js`): chỉ nhận người gần chỗ cũ, cùng cỡ, **vai không cao hơn hẳn** (người lớn phía sau luôn có vai cao hơn trong hình). Mất dấu thì chờ đúng bé đứng yên lại, không lấy người khác thay | Lỗi: người dùng báo. Cách sửa: Máy |
| 42 | Bỏ qua người lạ chưa đủ: AI MediaPipe ưu tiên người lớn, giữ luôn chỗ đó, không tìm lại bé | Bôi đen phần hình ngoài các bé trước khi đưa cho AI; khi có người lạ thì che cả phần cao hơn đầu bé (mặt người lớn nằm ở đó) và chớp đen chỗ người lạ lúc đang mất dấu | Máy (AI thật nhìn người 3D) |
| 43 | AI tìm dư 1 người lúc xếp chỗ (`numPoses` + 1) để chọn đúng bé: không giúp, đổi số người làm AI khựng hơn 1 giây | Không dùng. Lúc xếp chỗ chọn người có cổ chân thấp nhất trong hình (gần camera nhất) | Máy |
| 44 | Người 3D làm người giả đôi khi bị AI đọc lộn ngược (vai ở chân), bản cũ vẫn tính là đúng | Bỏ bộ xương có hông cao hơn vai; bài đo tính là mất dấu | Máy |
| 45 | iPad ấm sau 10 phút chơi (hình vẫn 60 FPS, chưa bị hạ tốc): game vẽ 60 hình/giây và AI 20 lần/giây ở mọi màn, độ nét lên tới 1600×900 dù TV chỉ nhận 1440×810 | Độ nét tối đa 1440×810; màn menu, xếp chỗ, kết quả, tạm dừng vẽ 30 hình/giây (`Quality.bo()`); AI 10 lần/giây khi đang chọn bằng tay; Học tiếng Anh luôn 30 hình/giây | Máy, chưa đo nhiệt trên iPad |
| 46 | Tiếng game qua HDMI lên TV bị méo (loa iPad nghe bình thường, YouTube qua TV cũng bình thường) | Bỏ bộ nén mặc định của Web Audio (nén rất mạnh, làm tiếng phập phồng) thay bằng bộ chặn đỉnh; âm lượng tổng 0,9 → 0,63; tạo AudioContext 48 kHz giống HDMI. Cắm adapter trước rồi mới mở game | Lỗi: iPad + TV. Cách sửa: Máy, chưa nghe lại trên TV |
| 47 | Sau bài 46, qua TV vẫn méo riêng ở giọng đọc (nhạc, tiếng hiệu ứng bình thường); file giọng không chạm trần nhưng là 22 kHz | Chuyển sẵn mọi file giọng sang 48 kHz bằng bộ lọc sinc (`len-48k.mjs`, sai lệch -89 dB); hai công cụ tạo giọng tự chuyển. Nếu vẫn méo thì do chất lượng giọng máy, phải tạo giọng mới | Lỗi: TV. Cách sửa: Máy, chưa nghe trên TV |
| 48 | Tiếng qua TV chậm hơn hình. YouTube tự bù (cho hình chậm lại), Web Audio thì không | Nút "🔊 Thử tiếng" ở menu: vòng tròn chớp đúng lúc phát tiếng tích, hiện độ trễ Safari báo; "Lấy kết quả" có dòng Âm thanh. Đo xong mới quyết cách xử lý. Xong bài 49 thì bỏ nút khỏi menu, trang thử vẫn ở `games/00-test-tieng/` | Chưa đo trên TV |
| 49 | **Kết luận bài 46–48:** qua adapter Lightning → HDMI đang dùng (iOS gọi là "Đầu nối Đế"), mọi tiếng của trang web lên loa TV đều trễ ~2,5 giây và méo (Web Audio, thẻ `<audio>`, mọi tần số, mọi bộ đệm). Tiếng gõ phím không trễ; YouTube không thấy lệch vì video tự bù. iOS không cho chọn loa iPad bằng tay | Đặt `navigator.audioSession.type = 'play-and-record'` trước khi tạo AudioContext: hình vẫn lên TV, **tiếng ra loa iPad**, không trễ, không méo, to như lúc không cắm TV. Tìm ra nhờ trang `games/00-test-tieng/` (nút G). Đổi tần số, âm lượng, file 48 kHz ở bài 46–47 không phải cách sửa chính | iPad + TV, người dùng xác nhận trong game, cả sau khi tắt mở lại Safari |
| 50 | Áo choàng nằm phẳng trên lưng, máy quay sau lưng đặt thấp (góc ~13°): nhìn thấy áo choàng mỏng như sợi dây | Máy quay cao hơn (góc nhìn xuống ~30°), áo choàng gần như phẳng, không vểnh lên. Thử nhân vật mới ở 3 góc (trên, sau, bên) trước khi đặt vào cảnh | Máy |
| 51 | Vòng đã bay qua người vẫn trôi tiếp tới sát máy quay, phóng to che kín màn hình (game 09, 2 người) | Thôi vẽ vật khi đã qua người khoảng 1,2 đơn vị | Máy |
| 52 | Cảnh lặp vẫn trôi ở màn kết quả, cầu vồng đi sát máy quay che phía trên | Màn đứng yên (xếp chỗ, kết quả) đặt cảnh ở một chỗ cố định đã chọn, chỉ trôi rất chậm | Máy |
