# Quy ước dự án

Chỉ áp dụng các quy ước dưới đây cho ứng dụng đặt phòng:

1. Nút hành động chính và mục điều hướng đang chọn dùng màu đỏ `#b3121b`; kiểm tra trang Phòng họp và Lịch của tôi.
2. Ngày trong danh sách lịch hiển thị theo `dd/mm/yyyy`; giá trị lưu trong API và SQLite giữ `yyyy-mm-dd`.
3. Danh sách phòng và lịch đặt hiển thị bằng thẻ, không dùng bảng HTML; kiểm tra cả trên màn hình hẹp.
4. Hủy lịch phải hỏi xác nhận trước; nếu đồng ý, đổi trạng thái thành `cancelled`, giữ nguyên bản ghi và hiển thị "Đã hủy".
5. Tất cả thông báo thành công, lỗi và xác nhận hiển thị cho người dùng bằng tiếng Việt.
6. Phòng họp chỉ được xem và chọn để đặt; không thêm nút thêm, sửa hoặc xóa phòng.
7. Ứng dụng phục vụ một người dùng Nam, không thêm màn đăng nhập; danh sách lịch cá nhân chỉ hiện lịch của Nam.
8. Chỉ tham khảo bố cục ảnh mẫu; không đưa tên, ảnh hoặc dữ liệu minh họa trong ảnh vào ứng dụng.
