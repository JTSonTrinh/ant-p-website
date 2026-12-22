# ant-p.com

Website ANT-P (Antenna Provider) – trang tĩnh song ngữ Việt / Anh, chạy trên GitHub Pages với tên miền ant-p.com.

- `index.html` – trang chủ; `tu-van/`, `go-loi-rf/`, `tron-goi/` – ba dịch vụ; `ant-d/`, `ant-m/`, `ant-v/` – các nhóm antenna; `ant-s/` – phần mềm mô phỏng. `simulation.html` chỉ chuyển hướng sang `ant-s/`.
- Các trang được dựng tự động từ một bộ nguồn riêng: sửa ở nguồn rồi dựng lại, đừng sửa thẳng HTML.
- Bốn ảnh `assets/anh/tu-van`, `go-loi`, `tron-goi`, `do-kiem` là ảnh minh họa tạo bằng AI; `mang-patch`, `bo-mach` là cảnh 3D dựng.
- Xem thử tại máy: `python3 -m http.server 8765` rồi mở http://127.0.0.1:8765

## Ảnh và video

- Mục ảnh thật tự ẩn cho tới khi có ảnh trong bộ nguồn. Trước khi đưa ảnh vào: xoay đúng chiều, xóa EXIF / GPS, thu về tối đa 1600 px, WebP.
- Demo mô phỏng ở `ant-s/` lấy từ `assets/media/` (`<name>.mp4`, `.webm`, `<name>-poster.webp`), lời và số liệu theo `assets/media/manifest.json`.
- Bộ `tools/` của trang cũ (`prep_photos.py`, `projects.json`) không còn được trang mới đọc.
