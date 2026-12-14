# So sánh lượt A và lượt B

## Câu giao dùng cho cả hai lượt

> Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.

| # | Quyết định trong `AGENTS.md` | Cách kiểm và bằng chứng | Lượt A | Lượt B |
|---|---|---|---|---|
| 1 | Nút chính và mục đang chọn dùng đỏ `#b3121b`. | Mở Phòng họp rồi Lịch của tôi; kiểm màu nút và liên kết đang chọn trong ảnh [A](./evidence/luot-a-phong-hop.png), [B](./evidence/luot-b-phong-hop.png). | Chưa đạt: nút và mục chọn màu xanh `#2563eb`. | Đạt: nút chính và mục chọn màu `#b3121b`. |
| 2 | Ngày hiển thị `dd/mm/yyyy`, dữ liệu lưu `yyyy-mm-dd`. | Đọc ngày ở lịch; kiểm tra GET `/api/bookings` trả `date: "2026-12-14"`. Ảnh [A](./evidence/luot-a-lich-cua-toi.png), [B](./evidence/luot-b-lich-cua-toi.png). | Chưa đạt: hiển thị `2026-12-14`. | Đạt: hiển thị `14/12/2026`; API vẫn giữ `2026-12-14`. |
| 3 | Danh sách phòng và lịch đặt dùng thẻ, không dùng bảng. | Mở cả hai màn và kiểm cấu trúc hiển thị, kể cả viewport rộng 390px. Ảnh ghép [Phòng họp](./evidence/so-sanh-phong-hop.png), [Lịch của tôi](./evidence/so-sanh-lich-cua-toi.png). | Chưa đạt: cả hai danh sách dùng bảng. | Đạt: dùng thẻ; trên màn hẹp các thẻ xếp một cột. |
| 4 | Hủy phải hỏi xác nhận; xác nhận thì giữ bản ghi và đổi trạng thái sang đã hủy. | Bấm Hủy lịch, thử từ chối rồi đồng ý; tải lại trang và kiểm tra lịch. Ảnh trạng thái sau hủy [B](./evidence/luot-b-lich-sau-khi-huy.png). | Chưa đạt: hủy ngay và xóa dòng khỏi dữ liệu. | Đạt: hộp thoại tiếng Việt; sau đồng ý, dòng còn với trạng thái `Đã hủy`, API lưu `cancelled`. Từ chối không đổi dữ liệu. |
| 5 | Thông báo và xác nhận cho người dùng bằng tiếng Việt. | Đặt lịch và hủy lịch; đọc thông báo kết quả và hộp thoại. | Đạt: thông báo đặt/hủy bằng tiếng Việt. | Đạt: thông báo đặt/hủy và hộp thoại xác nhận bằng tiếng Việt. |
| 6 | Phòng chỉ để xem/chọn đặt, không có thao tác thêm, sửa, xóa. | Mở Phòng họp và kiểm tra toàn bộ nút hiển thị. | Đạt: chỉ có nút Đặt phòng này. | Đạt: chỉ có nút Đặt phòng này. |
| 7 | Một người dùng Nam, không làm đăng nhập; lịch cá nhân chỉ hiện lịch Nam. | Mở Lịch của tôi và kiểm tra kết quả API; không có màn đăng nhập. | Đạt: API lọc chủ lịch Nam, không có đăng nhập. | Đạt: API lọc chủ lịch Nam, không có đăng nhập. |
| 8 | Không đưa tên, ảnh hoặc dữ liệu minh họa trong ảnh mẫu vào ứng dụng. | So tên phòng và lịch hiển thị với ảnh thiết kế; ảnh chỉ được lưu trong `docs/design/` để tham khảo. | Đạt: dùng dữ liệu mẫu chung, không dùng ảnh thiết kế. | Đạt: tên phòng và nội dung lịch là dữ liệu riêng; ảnh chỉ dùng làm tài liệu thiết kế. |

## Ghi nhanh cả hai lượt

- Màn đặt phòng có sẵn vẫn hoạt động: ở cả hai bản, nút Đặt phòng này mở đúng phòng trong form; đặt lịch thành công. Tải lại vẫn giữ màn theo URL và dữ liệu từ API.
- Đã thử hủy ở A và tải lại: dòng đã bị xóa. Ở B, từ chối xác nhận không đổi lịch; đồng ý thì lịch còn sau tải lại với trạng thái Đã hủy.
- Đã thử đặt lại cùng khung giờ sau khi lịch bị hủy ở B: đặt thành công, lịch đã hủy không còn chặn khung giờ.
- Không có nút quản trị phòng hoặc chức năng đăng nhập phát sinh ngoài yêu cầu.

## Kết luận

- Số quyết định đạt: lượt A **4/8**, lượt B **8/8**.
- Những điều agent không thể tự đoán từ câu giao việc là màu thương hiệu, định dạng ngày, cách trình bày danh sách, quy trình và cách lưu lịch hủy, giới hạn quản trị phòng, người dùng duy nhất và dữ liệu không được sao chép từ ảnh.
- Những điểm A lệch là các quyết định chưa có trong câu giao; B áp dụng chúng từ `AGENTS.md`. Khi kiểm thử phát hiện lịch đã hủy vẫn chặn khung giờ, đã sửa điều kiện kiểm tra trùng để chỉ xét lịch đang hoạt động và xác nhận bằng thao tác đặt lại.
