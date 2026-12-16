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

# Kết quả test game 03 – Chạy cầu vồng

## iPad Gen 9, Safari 18.7.5 (15/12/2026, commit `65bd2b4`)
| Chỉ số | 1 người, mức `lon` | 2 người |
|---|---|---|
| FPS hình (trung bình / thấp nhất) | **56.6 / 50.2** | chưa test |
| Khung chậm nhất | 319 ms (chưa rõ lúc nào) | |
| AI (trung bình / thấp nhất) | **18.8 / 16.5 lần/giây**, 28.6 ms/lần | |
| AI chạy ở | luồng riêng, GPU | |
| Độ nét | 1600×900, không phải tự hạ | |
| Chơi | 900 điểm, 53 xu, vượt 17/23, nhảy 9, ngồi 11 | |
| Lỗi | không | |

- Khung 1080×608 trong cửa sổ 1080×740: mở bằng Safari, chưa mở từ Màn hình chính.
- Báo cáo chưa ghi loại chướng ngại bị trượt và thời điểm khựng, nên chưa biết trượt do bé hay do nhận dạng.
- Lượt này do **người lớn** chơi thử, nhìn màn hình iPad nhỏ nên nhiều lúc không rõ → 17/23 **không dùng để chỉnh độ khó** cho các bé.
- Test thật với 2 bé: chờ có adapter lên TV.

## iPad Gen 9, Safari 18.7.5 (16/12/2026, commit `acc8b82`, map Biển khơi)
| Chỉ số | 1 người, mức Trung bình | 2 người |
|---|---|---|
| FPS hình (trung bình / thấp nhất) | **59.9 / 56.7** | chưa test |
| Khựng trên 100 ms | 1 lần: giây 15 (146 ms) | |
| AI (trung bình / thấp nhất) | **20.0 / 19.0 lần/giây**, 28.6 ms/lần | |
| Độ nét | 1600×900, không phải tự hạ | |
| Chơi | 1560 điểm, 100 xu, vượt 25/26, nhảy 12, ngồi 11; trượt 1 lần nhảy (giây 46) | |
| Lỗi | không | |

- Lần khựng giây 15: **nghi** do chữ "🌟 Tuyệt vời!" hiện lần đầu. Mức Trung bình có chướng ngại thứ 4 ở giây 14,5, vượt đủ 4 cái liên tiếp thì hiện chữ này; các lần sau không khựng. Chưa thử tắt để so sánh.
- Người lớn chơi, thấy độ khó tạm ổn, giữ nguyên.
- Đã thay 🌟 bằng ảnh tự vẽ `sao.webp`, đặt sẵn trong trang từ lúc bắt đầu chạy. Đã đo lại, xem lượt 2.
- Đo trên máy, 2 người, số tam giác mỗi nhóm ở Biển khơi (tổng 65–67 nghìn): cọc cầu 9.152, ván cầu 6.624, đảo dừa 5.856, cá heo khoảng 600 mỗi con. Đã bỏ cá heo, thêm cá, mực, tôm, cua (khoảng 150–420 mỗi con), làm nhẹ cọc, ván, đảo: riêng phần cảnh từ 29,3 nghìn còn khoảng 28 nghìn, ngang hai map kia (khoảng 30 nghìn).
- **Lượt 2, ngôi sao mới và Biển khơi mới** (16/12/2026, 11:29, sau khi đưa lên `1f8b503`, 1 người, người lớn, Trung bình): FPS 60.0 / 59.8, khung chậm nhất 33 ms, **không khựng**, AI 20.0 / 20.0 lần/giây, nét 1600×900. 1550 điểm, 103 xu, vượt 23/23.
- Vượt 23 cái liên tiếp nên lời khen hiện 5 lần mà không khựng. Lượt này đổi cả ngôi sao lẫn cảnh biển nên ngôi sao vẫn là nguyên nhân "rất có thể", chưa tách riêng.

# Kết quả test game 04 – Bóng bàn

## iPad Gen 9, Safari 18.7.5 (16/12/2026, commit `05d4181`)
| Chỉ số | 1 người, mức `nho` | 2 người |
|---|---|---|
| FPS hình (trung bình / thấp nhất) | **59.2 / 51.5** | chưa test |
| Khựng trên 100 ms | 4 lần: giây 2 (324 ms), 20 (318), 39 (308), 57 (324) | |
| AI (trung bình / thấp nhất) | **19.8 / 17.0 lần/giây**, 29.1 ms/lần | |
| AI chạy ở | luồng riêng, GPU | |
| Chơi | 480 điểm, trúng 26/26, bóng vàng 3 | |
| Tốc độ vung | trung bình 5.5, lớn nhất 18.9 (thân/giây) | |
| Lỗi | không | |

- **Lượt 2, tắt tiếng** (cùng ngày, cùng bản): FPS 60.0 / 59.7, khung chậm nhất 27 ms, **không khựng lần nào**, AI 20.0 / 20.0 lần/giây, 480 điểm, 26/26.
- Kết luận: 4 lần khựng khoảng 0,3 giây ở lượt 1 gần như chắc là do **giọng đọc của Safari** (speechSynthesis). Nút tắt tiếng chỉ hạ âm lượng nhạc và tiếng động về 0, chúng vẫn chạy; riêng giọng đọc mới bị bỏ hẳn.
- Dòng "Đồ họa" bị trống vì về menu là xóa số đo độ nét.
- Cả 2 lượt do **người lớn** chơi, đánh giá mức này là "trung bình" → mức `nho` cũ đổi tên thành Trung bình, thêm Dễ và Khó.
- **Lượt 3, bật tiếng, giọng ghi sẵn** (16/12/2026, commit `401d4e6`, người lớn, mức Khó): FPS 60.0 / 59.9, khung chậm nhất 27 ms, **không khựng**, AI 20.1 / 20.0 lần/giây, nét 1600×900. 430 điểm, trúng 26/29, liên tiếp 15, bóng vàng 2; trượt 3 quả đều do vung sớm. → Đã sửa xong lỗi khựng.

# Kết quả test game 06 – Xuyên tường

## Máy tính (16/12/2026), chưa test iPad
- Chạy trọn lượt 2 người, Dễ và Khó: 202 giây, 18 tường, không lỗi. Người giả cố tình sai 3 tường mỗi bạn, game chấm đúng cả.
- Độ nặng: 2 người khoảng 25–29 lần vẽ, 37–40 nghìn tam giác (Bóng bàn 2 người: 61 lần vẽ, 69 nghìn).
- AI MediaPipe thật nhìn người 3D, chế độ video, 7 góc máy, ngưỡng mức Khó: cả 12 dáng (16 tính cả lật trái phải) đều qua 7/7. Thấp nhất: đứng một chân phía trái, 90% số khung hình đạt.
- Chưa biết: trẻ em thật, phòng thật, camera thật, và FPS trên iPad.

# Kết quả test game 08 – Học tiếng Anh

## iPad Gen 9, Safari 18.7.5 (16/12/2026, 15:57, commit `05fedd9`)
| Chỉ số | 1 người, Con vật, Chọn đáp án, Trung bình | 2 người |
|---|---|---|
| FPS hình (trung bình / thấp nhất) | **60.0 / 58.0** | chưa test |
| Khung chậm nhất | 86 ms, không có lần nào trên 100 ms | |
| AI (trung bình / thấp nhất) | **20.0 / 19.5 lần/giây**, 28.8 ms/lần | |
| Độ nét | 1600×900, không phải tự hạ | |
| Chơi | 16 câu, đúng ngay 16, chọn sai 0, trả lời 2,5–4,1 giây mỗi câu | |
| Nhảy | **0 lần trên 16 câu** | |
| Lỗi | không | |

- Nhảy 0 lần: người dùng xác nhận lượt này không nhảy, nên không phải game nhận sót. Khả năng nhận nhảy ở game này vẫn chưa được thử trên iPad. Chưa biết bé hay người lớn chơi.
- Xếp chữ, chủ đề Màu sắc và 2 người: chưa có kết quả.
