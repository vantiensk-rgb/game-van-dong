# Deploy lên GitHub Pages

- Tài khoản: `vantiensk-rgb` (có bật 2FA, người dùng tự đăng nhập).
- Repo: `vantiensk-rgb/game-van-dong`, **Public**, nhánh `main`.
- Pages: Deploy from a branch → `main` / `(root)`.
- Link: `https://vantiensk-rgb.github.io/game-van-dong/`
  - Game cụ thể: `.../game-van-dong/games/01-dap-bong-bong/`

## Cách 1 – Git (khuyên dùng khi làm bằng Claude Code)
> Thư mục `D:\Dev\Game` **đã nối với repo**, không chạy lại phần "Lần đầu". Nếu nối ở máy khác: chạy `git status` trước `git add -A`, phải chắc `index.html` gốc không bị báo xóa (`D`).

Lần đầu, trong thư mục `D:\Dev\Game`:
```
git init
git remote add origin https://github.com/vantiensk-rgb/game-van-dong.git
git fetch origin
git checkout -b main
git reset origin/main      # giữ file local, lấy lịch sử của repo
git add -A
git commit -m "Nội dung thay đổi"
git push -u origin main
```
Các lần sau: `git add -A`, `git commit -m "..."`, `git push`. Chờ khoảng 1 phút, trên iPad tải lại trang.

Đăng nhập: dùng Git Credential Manager (có sẵn khi cài Git for Windows) hoặc `gh auth login`. Không ghi token vào file trong repo.

## Cách 2 – Web GitHub
Repo → Add file → Upload files → kéo thả file/thư mục → Commit changes.

## Kiểm tra sau deploy
- Mở link, xem tab Actions của repo có "pages build and deployment" màu xanh.
- Safari iPad có thể giữ bản cũ: kéo xuống để tải lại, hoặc thêm `?v=2` vào cuối link.
