# Giọng đọc ghi sẵn

49 câu tiếng Việt (WAV, 48 kHz, mono; Piper tạo ở 22 kHz rồi `len-48k.mjs` chuyển lên để TV không méo), phát qua Web Audio trong `shared/audio.js`. Không dùng `speechSynthesis` vì làm hình khựng khoảng 0,3 giây trên iPad.

- Tạo bằng [Piper](https://github.com/rhasspy/piper) (MIT), giọng [vi_VN-vais1000-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/vi/vi_VN/vais1000/medium).
- Dữ liệu giọng: [VAIS-1000 Vietnamese Speech Synthesis Corpus](https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus), giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Đã chỉnh: nâng cao độ, đổi tốc độ, cắt khoảng lặng.
- Thêm câu mới: thêm file vào thư mục này và 1 dòng trong `CAU` của `shared/audio.js`. Câu chưa có file thì game im lặng, không đọc bằng giọng máy.
