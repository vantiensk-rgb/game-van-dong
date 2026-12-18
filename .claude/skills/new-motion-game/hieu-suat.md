# Hiệu suất và lỗi hay gặp trên iPad Gen 9

Đọc trước khi viết hoặc sửa game. Danh sách lỗi đầy đủ theo thời gian: `docs/05-loi-va-bai-hoc.md`. Số đo: `docs/02-ket-qua-test.md`.
Mức chắc chắn: **[iPad]** đã đo trên iPad thật, **[Máy]** mới kiểm trên máy tính, **[Ngừa]** làm trước để tránh.

## Mốc đã đạt (1 người, Bóng bàn)
60 FPS, khung chậm nhất 27 ms, AI 20 lần/giây (29 ms/lần), nét 1600×900, cảnh khoảng 57 nghìn tam giác và 40 lần vẽ. Bản 2 người của cảnh này khoảng 69 nghìn tam giác, 63 lần vẽ, **chưa đo trên iPad**.
Chạy cầu vồng, map Biển khơi, 1 người: 60 FPS, khung chậm nhất 33 ms, không khựng, AI 20 lần/giây, nét 1600×900 (bản `1f8b503`). 2 người: **chưa đo trên iPad**.

## Quy tắc
**Âm thanh**
- Không dùng `speechSynthesis`: mỗi lần đọc làm hình khựng khoảng 0,3 giây. [iPad]
- Câu đọc là file WAV trong `shared/voice/`, phát qua Web Audio bằng `audio.say('câu')`. Câu mới: tạo file bằng `tao-giong.mjs`, thêm 1 dòng vào `CAU` trong `shared/audio.js`. [iPad]
- Giọng riêng của game có nhiều từ: để trong thư mục game, nạp bằng `audio.nap()` khi chọn chủ đề, thoát game thì `audio.bo()`. Không dồn vào `CAU` vì mọi game sẽ phải tải. [Máy]
- Nhạc nền là file AAC trong `shared/music/`, mono, khoảng 1 phút, lặp đúng số nhịp, có đệm 0,25 giây hai đầu để độ trễ bộ nén không lộ chỗ nối. Gọi `audio.music(true, 0, 'tên')`. [Máy]
- Lên TV qua adapter HDMI: tiếng trang web qua loa TV luôn trễ ~2,5 giây và méo. Giữ `navigator.audioSession.type = 'play-and-record'` để tiếng ra loa iPad (hình vẫn lên TV); không đổi về `playback`. Ngoài ra: không dùng bộ nén mặc định, âm lượng tổng 0,63, AudioContext 48 kHz. Thử tiếng trên TV: `games/00-test-tieng/`. [iPad + TV]
- Tiếng dài nhiều lớp (pháo hoa, vỗ tay, reo): tính sẵn một lần lúc mở rồi phát lại, không tạo hàng chục nốt lúc đang chơi. [Máy]
- Nhạc và giọng của người khác: kiểm giấy phép từng bài, ghi nguồn trong README của thư mục và ở menu nếu giấy phép yêu cầu.

**Vòng lặp và AI**
- Vòng vẽ tách khỏi AI. AI chạy ở worker, tối đa khoảng 20 lần/giây. [iPad]
- Người lạ trong hình: `Players` tự khóa từng bé khi gọi `calibrate()` (lúc đếm ngược), AI chỉ được thấy vùng quanh các bé (`shared/khoa-nguoi.js`). Game mới chỉ cần gọi `calibrate()` trước khi chơi. Bôi đen hình tốn thêm vài ms mỗi lần AI, chưa đo trên iPad. Thử: `node .claude/skills/new-motion-game/thu-khoa-nguoi.mjs`. [Máy]
- AI trễ, nên luật chơi phải cho sớm/muộn. Bóng bàn mức Khó: sớm 0,5 giây, muộn 0,36 giây; người lớn trúng 26/29. [iPad]
- Đo động tác theo "thân người" (vai tới hông), không theo điểm ảnh, để bé cao thấp, xa gần dùng chung ngưỡng.

**Vẽ 3D**
- Tường có lỗ: dựng hình học cắt sẵn từ đường viền (khoảng 6 ms mỗi dáng trên máy), làm hết trước khi đếm ngược, lúc chơi chỉ đổi hình. Không vẽ lại ảnh lớn lúc đang chơi. [Ngừa]
- Người bằng ống và cầu: mọi tay chân của 2 bạn gộp vào 2 lô `InstancedMesh`, thêm 2 lô cho viền sáng. [Máy]
- Vật giống nhau (khán giả, cây, xu, hạt): `Batch` hoặc `InstancedMesh`, một lần vẽ cho cả nhóm. [iPad]
- Vật đứng yên (sân, khán đài): gộp bằng `merge()` thành một hình. [iPad]
- Chuyển động lặp của đám đông: tính trong shader (`onBeforeCompile` + biến thời gian), không cập nhật từng con mỗi khung. [iPad]
- Con vật trang trí: dưới khoảng 400 tam giác mỗi con (cầu 7×5, ống rỗng hai đầu, bỏ mặt không thấy). Đứng yên hay chuyển động thì nặng như nhau, số khối mới quyết định. [Máy]
- Vật ở xa dùng khối ít cạnh. Không dùng bóng đổ thật, dùng vệt tối mờ dưới chân. [iPad]
- Khu vườn game 08: 24 nghìn tam giác, 7–10 lần vẽ, kể cả 2 người (cây, đồi, hàng rào, hoa gộp một hình). 1 người: 60 FPS, khung chậm nhất 86 ms. [iPad, 1 lượt]
- Game bay (09): cảnh dài 110 đơn vị, vẽ 2 bản nối nhau dùng chung hình, dời theo quãng bay; trời là ảnh dải màu 2×256 làm nền, chỉ vẽ lại khi đổi chặng (20 bước). 1 người khoảng 48 nghìn tam giác, 11–13 lần vẽ; 2 người khoảng 54 nghìn, 18 lần vẽ. [Máy, chưa đo iPad]
- Vật bay về phía máy quay (vòng, mây giông): thôi vẽ khi đã qua người khoảng 1,2 đơn vị, kẻo phóng to che màn hình. [Máy]
- Dùng `Quality` để tự hạ độ nét khi FPS thấp. [Ngừa]
- Đỡ nóng máy: độ nét tối đa 1440×810 (TV không nhận hơn). Đầu vòng vẽ gọi `if (Q.bo(now, cham)) return;`, `cham` = màn ít chuyển động (menu, xếp chỗ, kết quả, tạm dừng) thì chỉ vẽ 30 hình/giây. Game ít chuyển động nhanh (08) luôn 30. `hand.enabled = true` tự hạ AI còn 10 lần/giây. "Lấy kết quả" có dòng "Hình 3D vẽ thật". [Máy]
- Nhân vật mờ: vẽ lượt độ sâu trước rồi mới vẽ màu. [iPad]
- Vật liệu cần mặt phẳng: `defines.KHONG_CONG`, vì `kit3d.js` mặc định uốn cong mặt đất. [Máy]
- Game nhiều map: chỉ dựng map đang chọn, đổi map thì `dispose()` nhóm vật cũ. Chơi 2 người: riêng phần cảnh khoảng 30 nghìn tam giác, cả khung hình dưới khoảng 70 nghìn, 33–38 lần vẽ. [Máy]
- Vật "dưới nước": pha màu nước trong vật liệu (`onBeforeCompile`), không phủ lớp trong suốt. [Máy]
- Đổi game phải `dispose()` hết hình, vật liệu, ảnh. [Ngừa]

**Giao diện**
- Icon động trên menu: chụp sẵn 24 hình 3D vào một ảnh WebP (khoảng 0,5 MB), vẽ từng hình ra `<canvas>` 15 lần/giây, không chạy Three.js ở menu. Tạo bằng `tao-icon.mjs`. [Máy]
- Không để chiều cao phần tử chỉ dựa vào `aspect-ratio` khi con của nó cao theo `%`: Safari iPad lấy chiều cao theo nội dung, làm hình lệch. Đặt chiều cao rõ ràng hoặc dùng `<canvas>` với `object-fit: cover`. Chrome không bị nên thử trên máy tính không thấy. [iPad: lỗi]
- Hình lớn bật lên lúc đang chơi: dùng ảnh WebP giải nén trước (`decode()`), đặt sẵn trong trang với `will-change` và độ mờ .001, không chèn emoji lớn lúc đó. [iPad, 1 lượt]
- Chỉ sửa chữ trên màn hình khi giá trị đổi, không sửa mỗi khung.
- CSS của mỗi game nằm trong một lớp riêng (ví dụ `.bb`), vì các game chung một trang.

## Cách tìm chỗ khựng
1. Xem dòng "Khựng trên 100 ms" trong báo cáo: có những giây nào, cách đều không.
2. Đối chiếu các giây đó với sự kiện trong code (đọc tiếng, đổi màn, vật mới xuất hiện).
3. Chơi lại và **chỉ đổi một thứ**, so hai báo cáo. Ví dụ: tắt tiếng mà hết khựng → lỗi ở giọng đọc.
4. Chưa có số so sánh thì ghi "nghi", không ghi "nguyên nhân là".

## Cách tìm vật làm nặng cảnh
1. Đọc `__game.debug.nhom` (game 03): mỗi cặp là số vật và số tam giác, theo thứ tự `k.batch` trong file map.
2. So phần cảnh cố định, bỏ chướng ngại, xu và hạt vì chúng ngẫu nhiên.
3. Sửa nhóm lớn nhất trước. Vật nhân lên theo số người (mặt đường, cọc) đáng giảm nhất.

## Lỗi chỉ có trên Safari
Máy tính chạy Chrome nên không thấy. Xin video của người dùng, đoán nguyên nhân, rồi **cố tình tạo lại lỗi trên Chrome** (ép CSS sai giống Safari) để so với video trước khi sửa. Video iPhone chuẩn HEVC: Windows không đọc được, mở bằng thẻ `<video>` trong Chrome rồi chụp ra canvas.

## Khi có bài học mới
Thêm vào mục phù hợp ở trên kèm mức chắc chắn và số đo, đồng thời thêm một dòng vào `docs/05-loi-va-bai-hoc.md`. Quy tắc cũ bị số đo mới bác bỏ thì sửa hoặc xóa.
