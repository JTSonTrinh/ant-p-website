# ant-p.com

Website ANT-P (Antenna Provider) – trang tĩnh song ngữ Việt / Anh, chạy trên GitHub Pages với tên miền ant-p.com.

- `index.html` – trang chủ; `simulation.html` – giới thiệu giải pháp mô phỏng (cũng là nguồn của 2 file PDF trong `docs/`).
- Sửa nội dung: mỗi đoạn có 2 bản `data-l="vi"` và `data-l="en"`, sửa cả hai.
- Xem thử tại máy: `python3 -m http.server 8765` rồi mở http://127.0.0.1:8765

## Ảnh / video thực tế (mục "Dự án thực tế")

1. Chép ảnh / video vào `~/Desktop/ANT-P_Anh_Thuc_Te/<nhóm>/`, chú thích trong `GHI_CHU.txt` (xem `HUONG_DAN.txt` ở đó).
2. Từ thư mục website chạy:
   ```
   ~/Desktop/AntennaSim/env_cad/bin/python -I tools/prep_photos.py --dry-run   # xem trước, không ghi gì
   ~/Desktop/AntennaSim/env_cad/bin/python -I tools/prep_photos.py             # xử lý thật
   ```
   Kết quả: `assets/img/projects/`, `assets/video/projects/`, `assets/data/projects.json`. Ảnh được xoay đúng chiều, xóa EXIF / GPS, thu về tối đa 1600 px (+ ảnh nhỏ 640 px), WebP; video ≤ 20 s, ≤ 1280 px, không tiếng, MP4 + WebM + poster.
   Dòng có `AN_KHACH` không được đăng, chỉ liệt kê trong báo cáo. Chạy lại chỉ xử lý file mới / đã sửa.
3. `--clean` xóa mọi file đã sinh và đưa `projects.json` về `[]`: mục "Dự án thực tế" và liên kết "Dự án" trên menu tự ẩn.

`tools/` không lên GitHub (chỉ ảnh đã xử lý mới lên).

## Demo mô phỏng (trong mục AntennaSim)

Trang đọc `assets/media/manifest.json` (danh sách clip: `name`, `title_vi/en`, `caption_vi/en`, `highlights` = các dòng số liệu song ngữ). Dựng lại manifest: `cd tools/media && ~/Desktop/AntennaSim/env_cad/bin/python build_manifest.py` và các file `assets/media/<name>.mp4`, `.webm`, `<name>-poster.webp`. Thiếu manifest thì khối này ẩn; clip thiếu poster hoặc thiếu cả hai file video thì bị bỏ. Clip tự chạy khi cuộn tới, dừng khi cuộn qua; máy bật "giảm chuyển động" thì chỉ hiện poster + nút phát.
