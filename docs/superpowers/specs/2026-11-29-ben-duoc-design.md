# Bến Dược: không gian tri ân trong S5

Theo yêu cầu triển khai của người dùng: thay sân tưởng niệm sơ lược bằng mô hình kiến trúc tham khảo ảnh và tư liệu, giữ cùng nhân vật FPT và hành trình hiện có.

## Thiết kế
- Cùng một cảnh S5: trục tam quan – nhà văn bia – sân hành lễ – chính điện bảy gian; tháp chín tầng bên trái, hoa viên, chậu cảnh, cột đèn và khách viếng điềm tĩnh. Mái ngói đỏ cong, viền sáng, cột sơn đỏ, bia đá và nội thất vàng ấm.
- Đây là mô hình diễn giải theo tư liệu, không phải bản đo đạc hay bản sao số chính xác. Không tạo tên liệt sĩ giả hoặc chép toàn bộ văn bia. Bảng thông tin có nguồn và giới hạn của bản dựng.
- Đi bộ/đi tới vật thể, sơ đồ 2D và điều khiển tương đương phải cùng hoạt động. Menu có lối rõ ràng tới Bến Dược, không phụ thuộc hoàn thành nhiệm vụ.
- Dâng hoa, dâng quả, thắp hương và khoảng lặng đều tự nguyện, không XP. Thêm FRUIT vào hợp đồng checkpoint FE/BE; không gửi cảm nghĩ tới API.
- Sổ tưởng niệm: bản ghi riêng theo chủ tài khoản/khách trên thiết bị, 1–1500 ký tự, tối đa 30 mục, xem/sửa/xóa; báo lỗi nếu lưu thất bại. Nội dung chỉ hiển thị như văn bản, không dùng HTML. Thông báo rõ chưa đồng bộ lên máy chủ.
- Hình học/material dùng chung và gộp phần tĩnh; không tải ảnh Internet vào runtime. Khói hương ít sprite, tắt chuyển động khi giảm chuyển động. Kiểm tra GPU, số draw calls, desktop/mobile, chuyển cảnh và phục hồi dữ liệu.

## Nguồn đối chiếu (29/11/2026)
- Cục Du lịch Quốc gia Việt Nam: https://vietnamtourism.vn/index.php/tourism/items/282/4
- Tạp chí Kiến trúc, Hội Kiến trúc sư Việt Nam: https://www.tapchikientruc.com.vn/tac-gia-tac-pham/den-tuong-niem-ben-duoc.html
- Theo yêu cầu người dùng: https://vi.wikipedia.org/wiki/Đền_Bến_Dược và https://mia.vn/cam-nang-du-lich/den-tuong-niem-ben-duoc-cu-chi-21664
- 8 ảnh tham khảo đính kèm. Chỉ tham chiếu kiến trúc, không coi chữ nhỏ không đọc được là bằng chứng.

## Nghiệm thu
Nhận ra đủ bốn khối kiến trúc; tiếp cận được mọi điểm từ cửa vào và trong chính điện; các nghi thức có trạng thái, hiệu ứng và không cho điểm; sổ đọc lại sau tải lại, không trộn chủ sở hữu; có đường trở về trạm. Build/lint và kiểm thử hợp đồng/đường đi/browser phải đạt.
