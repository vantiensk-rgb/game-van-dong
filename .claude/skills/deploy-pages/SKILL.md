---
name: deploy-pages
description: Đưa thay đổi của dự án game lên GitHub Pages (repo vantiensk-rgb/game-van-dong) để iPad mở qua https. Dùng sau khi sửa hoặc thêm game, hoặc khi người dùng nói "đưa lên", "deploy", "cập nhật link".
---

# Deploy lên GitHub Pages

Chi tiết trong `docs/04-deploy-github-pages.md`.

1. Kiểm tra `git status`: chỉ commit file của dự án, không commit file bí mật hay file tạm.
2. **Hỏi người dùng trước khi push** (repo Public, ai có link cũng xem được mã): nêu ngắn những file sẽ đưa lên.
3. Commit với nội dung tiếng Việt ngắn gọn, ví dụ `Game 01: thêm bóng bom`.
4. `git push origin main`. Nếu báo lỗi đăng nhập, nhờ người dùng tự đăng nhập (Git Credential Manager hoặc `gh auth login`). Không tự nhập mật khẩu hay token, không ghi token vào file.
5. Chờ khoảng 1 phút, kiểm tra trang đã cập nhật: tải trang về và so sánh nội dung với file local.
6. Gửi người dùng link đúng game:
   `https://vantiensk-rgb.github.io/game-van-dong/games/<thư-mục-game>/`
   Kèm nhắc: trên iPad kéo xuống để tải lại; nếu vẫn thấy bản cũ thì thêm `?v=<số>` vào cuối link.
