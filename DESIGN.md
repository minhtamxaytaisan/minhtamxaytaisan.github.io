# Quy chuẩn thiết kế web Minh Tâm - Xây Tài Sản

Chốt 30/12/2026. Mọi lần thêm hoặc sửa trang đều đọc tài liệu này trước. Thông số nằm trong `assets/mt.css` (biến `--m-…`); tài liệu này giải thích cách dùng.

## 1. Chọn bộ quy chuẩn nào

| Bộ quy chuẩn | Điểm mạnh | Hợp với web này | Dùng phần nào |
|---|---|---|---|
| **Carbon (IBM)** | Thang khoảng cách 2·4·8, lưới co giãn, hướng dẫn riêng cho bảng số liệu và biểu đồ | **Cao nhất**: web chủ yếu là số, bảng, biểu đồ; viết bằng HTML/CSS thuần nên dùng được thông số mà không cần thư viện | **Nền tảng**: khoảng cách, điểm ngắt, cách xếp trang số liệu |
| Apple HIG | Quan trọng đặt trên cùng, hé lộ dần, vùng chạm 44, vùng an toàn iPhone | Cao: phần lớn khách xem bằng điện thoại | **Bổ sung**: thứ bậc, "tổng quan trước, chi tiết sau", vùng chạm |
| Material 3 | Bố cục mẫu theo cỡ cửa sổ | Vừa: mạnh cho app Android | Ý tưởng khung phụ rơi xuống dưới trên màn hẹp |
| Fluent 2 | Thang 4px, dùng khoảng trắng thay đường kẻ | Vừa: hợp phần mềm văn phòng | Trùng với Carbon, không dùng riêng |

Người dùng: khách của môi giới, xem nhanh trên điện thoại, nhiều người mới. Vì vậy: **Carbon làm nền, Apple cho điện thoại, màu và chữ theo bộ nhận diện Minh Tâm.**

Nguồn: carbondesignsystem.com (spacing, 2x grid, dashboards) · developer.apple.com/design/human-interface-guidelines/layout · fluent2.microsoft.design/layout · Material 3 (trang gốc không đọc được bằng máy, lấy qua developer.android.com/develop/adaptive-apps/guides/canonical-layouts).

## 2. Thông số (Design Tokens)

**Khoảng cách**: `--m-1` 4 · `--m-2` 8 · `--m-3` 12 · `--m-4` 16 · `--m-5` 24 · `--m-6` 32 · `--m-7` 40 · `--m-8` 48 · `--m-9` 64. Trong một thẻ dùng 8–16, giữa các thẻ 16–24, giữa các phần 40. Không dùng số ngoài thang.

**Điểm ngắt**: 672 (máy tính bảng), 1056 (máy tính), nội dung rộng tối đa 1312. Lề trang `--m-pad`: 16 / 24 / 32.

**Lưới**: `.m-g2` `.m-g3` `.m-g4`: 1 cột trên điện thoại, 2 cột từ 672, đủ cột từ 1056. Ô số `.m-kpis`: 2 cột trên điện thoại, 4 cột trên máy tính.

**Chữ**: Be Vietnam Pro cho chữ, Poppins cho số và mã CP. Cỡ: 12 chú thích · 14 phụ · 16 thân · 20 tiêu đề phần · 28/32/36 tiêu đề trang · 24/28 số lớn. Không nhỏ hơn 12.

**Màu**: nền `#F3FAF6`, thẻ trắng, chữ `#00422A`, chữ phụ `#4A6B5E`, chính `#006A44`, điểm nhấn `#7FE0B5` (chỉ trên nền tối). Tăng/vào `#006A44`, giảm/ra `#C4281C`. Đỏ `#D62D20` chỉ cho nút Mở tài khoản và chấm "Trong phiên". Không dùng xanh dương.

**Màu đường biểu đồ (đã kiểm tra mù màu)**: Việt Nam `#00794E` · Mỹ `#C98500` · nước thứ ba `#8E4FB0`. **Tối đa 3 đường một biểu đồ.** Màu đi theo nước, không đổi theo thứ hạng.

**Bo góc**: 8 nhỏ · 12 nút, ô nhập · 16 thẻ. **Đổ bóng**: `--m-sh` cho thẻ, `--m-sh-pop` cho menu. **Vùng chạm**: tối thiểu 44px.

## 3. Quy tắc trang số liệu

1. Mở trang thấy ngay tổng quan. Chi tiết nằm sau một lần bấm (tab, nút "Xem chi tiết", bấm vào dòng).
2. Mỗi biểu đồ trả lời một câu hỏi, có dòng "Cách đọc" bằng lời thường.
3. Một biểu đồ một trục số. Không hai trục.
4. Không kẻ vạch ngang trong biểu đồ; ghi số ở cuối đường hoặc đầu cột.
5. So sánh nhiều nước: quy về USD, hoặc quy về 100.
6. Luôn ghi ngày của số liệu. Thiếu số thì ghi "–" hoặc "Không công bố", không đoán.
7. VN-Index làm tròn số nguyên. Số kiểu Việt Nam: 1.250 tỷ; 12,5%.
8. Bảng rộng thì cuộn trong khung của bảng, cột đầu đứng yên; trang không bao giờ cuộn ngang.

## 4. Sáu mục của trang

Trang chủ `index.html` · Thị trường `thi-truong.html` (4 thẻ: Diễn biến phiên gồm chỉ số, thanh khoản, mã tác động, khối ngoại, tự doanh, thống kê 10 phiên đến 5 năm, định giá P/E P/B · Vĩ mô (trang Bàn làm việc đầu tư, đổi tên 30/12/2026) mở ngay trong trang · Quỹ đầu tư (quỹ mở: tỷ trọng tài sản, cổ phiếu nắm nhiều, lãi lỗ) · Bản tin) · Dòng tiền `dong-tien.html` · Bài viết `bai-viet.html` (nội dung ở `bai-viet/bai.json`) · Người mới `nguoi-moi.html` · Công cụ `cong-cu.html`. Cạnh Công cụ là nút **Dữ liệu ngành** (chốt 30/12/2026): bấm vào thì Ngân hàng, Chứng khoán, BĐS dân dụng, BĐS khu công nghiệp xếp ngang ngay dưới thanh menu; trên điện thoại nằm cuối menu, 2 cột. Bàn làm việc đầu tư không thuộc Dữ liệu ngành. Menu và chân trang vẽ từ `assets/mt.js`: sửa một chỗ, mọi trang đổi theo.

Khuyến cáo dùng nguyên văn: "Nội dung mang tính chia sẻ kiến thức, nhà đầu tư tự chịu trách nhiệm với quyết định của mình."

## 5. Quy trình bắt buộc

Đọc tài liệu này → sửa → `python3 tools/kiem-tra.py` (chụp thật ở 390, 820, 1440) → mở ảnh xem → sửa lỗi → chạy lại tới khi sạch → mới đăng.
