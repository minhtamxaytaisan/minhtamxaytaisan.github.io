---
name: thiet-ke-web
description: Dùng mỗi khi thêm, sửa hoặc kiểm tra giao diện web minhtamxaytaisan.github.io. Bắt đọc DESIGN.md, dùng thông số chung, chụp thử trên 3 cỡ màn hình và tự sửa lỗi trước khi đăng.
---
# Thiết kế web Minh Tâm - Xây Tài Sản

1. **Đọc** `DESIGN.md`. Xem trang gần giống nhất đang có rồi dùng lại lớp `m-…` trong `assets/mt.css`. Thiếu thì thêm vào `mt.css`, không viết số lẻ trong trang.
2. **Dựng** trang: `<body class="m">`, gọi `assets/mt.js` với `data-on` đúng mục, cuối trang gọi `MT.foot()`. Biểu đồ dùng `MT.lines`, `MT.bars`.
3. **Chụp thật**: `python3 tools/kiem-tra.py <trang> …` (không ghi trang thì kiểm tra tất cả). Ảnh ở `/tmp/kiem-tra/`.
4. **Soát mắt** từng ảnh điện thoại, máy tính bảng, máy tính: lệch hàng, khoảng trắng lạ, thứ bậc rối, chữ đè nhau, chữ bị cắt, nút dưới 44px, biểu đồ trống.
5. **Tự sửa** rồi chạy lại bước 3 tới khi hết lỗi. Không chuyển lỗi cho chị Tâm.
6. **Đối chiếu số**: ít nhất 3 con số trên trang với file số liệu gốc.
7. **Đăng**: kéo bản mới nhất về trước, chỉ gửi file mình sửa. Không đụng số liệu trong `data/`, `ban-lam-viec/*.json`, `ban-lam-viec/*.png` vì các tác vụ tự động đang ghi vào đó.

Báo lại cho chị Tâm ngắn gọn, không nói tên công cụ hay tên file.
