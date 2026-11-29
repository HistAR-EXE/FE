# TimeLens Living World QA trên local-db V115

Kiểm thử ngày 27/11/2026 trên Chrome với bản build FE và BE local. Flyway đã áp dụng V115. BE thử nghiệm bật Living World trên cổng 8096. Hai SQL trong thư mục QA của BE bổ sung định nghĩa Q1 và Q4–Q6 cho lượt chạy sáu quest. Các định nghĩa này được nạp dưới dạng fixture nội dung trên DB local, không ghi tiến độ, điểm hay hoàn thành cho tài khoản thử. Tài khoản QA có email được đánh dấu xác minh trên DB local để kiểm thử đăng nhập thật qua UI.

## HUD và các route

- 1280×720 và 1440×900 đã qua kiểm tra HUD, Nhật ký, Atlas, Tư liệu, thoại Kha và mô hình A24. Nhật ký và các overlay kiểm tra focus, cuộn và Esc. A24 kiểm tra tách lớp, chọn lớp, sơ đồ 2D, giữ lựa chọn sau reload và trở lại cảnh.
- Tài khoản thường gửi góp ý riêng tư qua /feedback, bị chặn khỏi /admin/feedback, và giữ checkpoint, facts và activities khi quay lại /quests. Admin nhìn thấy đúng bản ghi.
- Tắt kết nối tới API hành động khi làm A12, reload rồi mở lại kết nối. Bản ghi trên BE chỉ xuất hiện sau khi kết nối được khôi phục.
- Đổi A→B ngay khi chuyển cảnh, rồi quay lại A. Checkpoint và facts của từng tài khoản được đối chiếu với BE. Cả hai tài khoản không phát sinh XP hoặc phần thưởng từ lượt chuyển bị hủy.
- Catalog hiện đủ 24 ID hoạt động và 8 ID chuỗi trong Atlas. Kiểm tra hiện diện của mục không được tính là đã chơi hoạt động.

## Quest

Lượt chính hoàn tất Q1–Q6, Epilogue và tiếp tục qua đủ 18 khu. Ca sáng tạo A18–A21 chạy lại trên chính tài khoản đó, với dữ liệu riêng tư tạo qua UI. Tài khoản thứ hai hoàn tất kiểm tra thứ tự Q3→Q2 và Q5→Q4. Chuỗi callback của lượt chính cũng chạy theo Q2→Q3 và Q4→Q5.

| ID | Kết quả |
| --- | --- |
| Q1 | Đạt lượt chơi tự nhiên, BE xác nhận foundation lối vào |
| Q2 | Đạt lượt chơi tự nhiên, BE xác nhận foundation thông khí |
| Q3 | Đạt lượt chơi tự nhiên, BE xác nhận foundation cấu trúc và mở callback Q2/Q3 |
| Q4 | Đạt lượt chơi tự nhiên, BE xác nhận foundation Bếp Hoàng Cầm |
| Q5 | Đạt lượt chơi tự nhiên qua hai phần nước và chăm sóc |
| Q6 | Đạt lượt chơi tự nhiên, BE xác nhận tổng hợp và Epilogue về S5 |

## Hoạt động và chuỗi

| ID | Hạng mục | Kết quả |
| --- | --- | --- |
| A01 | Tưởng niệm yên lặng | Đạt hoa, hương, ở yên, bỏ qua và reload sau Epilogue |
| A02 | Nấu cơm bếp Hoàng Cầm | Đạt trong lượt Q4 bằng tài khoản local |
| A03 | Tráng bánh tráng Củ Chi | Đạt hai thao tác trên tài khoản local |
| A04 | Giã gạo cùng nhau | Đạt lượt chơi tự nhiên, BE xác nhận mẻ giã |
| A05 | Đan lát dưới ánh trăng | Đạt trên tài khoản local và qua bài test hướng dẫn trong chế độ khách |
| A06 | Lao động đào địa đạo | Đạt hai thao tác trên tài khoản local |
| A07 | Một đêm văn nghệ | Đạt hai thao tác trên tài khoản local |
| A08 | Khi bầu trời đổi sắc | Đạt cảnh báo, thoại, phục hồi và âm thanh. Phát lại trên tài khoản local không đổi facts hay tiến độ BE. |
| A09 | Thanh niên đăng ký tòng quân | Đạt hai thao tác trên tài khoản local |
| A10 | Hò đối đáp trên đồng ruộng | Đạt hai thao tác trên tài khoản local |
| A11 | Phiên chợ kể chuyện | Đạt hai thao tác trên tài khoản local |
| A12 | Nghề dép cao su | Đạt hai thao tác, reload khi mất kết nối và đồng bộ lại |
| A13 | Góc nghỉ ngơi và đồ dùng | Đạt hai thao tác, BE xác nhận tiến độ |
| A14 | Gánh nước và chia nước | Đạt trong lượt Q5 bằng tài khoản local |
| A15 | Chuẩn bị góc chăm sóc | Đạt trong lượt Q5 bằng tài khoản local |
| A16 | Đi theo tiếng vọng | Đã chạy tiếng vọng trong lượt Q4 |
| A17 | Hai lớp thời gian, một địa điểm | Đạt kiểm tra cổng khóa, chờ tư liệu |
| A18 | Máy ảnh thời gian & Bưu thiếp | Đạt chụp, đóng dấu, lưu, tải xuống và reload trên tài khoản đã hoàn tất M2 |
| A19 | Triển lãm di sản của tôi | Đạt lưu và xem trước triển lãm trên tài khoản đã hoàn tất M2 |
| A20 | Phim hành trình 30–60 giây | Đạt phát đủ 45 giây, dừng và phát lại trên tài khoản đã hoàn tất M2 |
| A21 | Một lá thư gửi tương lai | Đạt lưu và xóa thư trên tài khoản local. Atlas ẩn dữ liệu riêng tư sau khi xóa. |
| A22 | Trò chuyện tự do với người dân | Đã chạy thoại NPC trong lượt Q4 |
| A23 | Sa bàn bối cảnh chiến dịch Cedar Falls | Đạt đọc bốn mục, xác nhận hoàn tất và kiểm tra lại trên trình duyệt mới. |
| A24 | Xem mô hình tương tác & đối chiếu tư liệu | Đạt mô hình/2D trên hai kích thước, video/360 chờ tư liệu |
| C01 | Tuyến Lương thực | Đạt 4/4 trên tài khoản local |
| C02 | Tuyến Công trình | Đạt 4/4 trên tài khoản local |
| C03 | Tuyến Nghề và sáng tạo | Đạt 3/3 trên tài khoản local |
| C04 | Tuyến Văn hóa cộng đồng | Đạt 4/4 khi lưu thư. Đọc lại 3/4 sau khi xóa thư. |
| C05 | Tuyến Con người | Đạt 4/4 trên tài khoản local |
| C06 | Tuyến Không gian / thời gian | Đạt kiểm tra cổng khóa 2/3. Chờ tư liệu A17. |
| C07 | Tuyến Ký ức cá nhân | Đạt 4/4 trên tài khoản đã lưu bưu thiếp, triển lãm và phim. Trình duyệt sạch đọc lại 1/4. |
| C08 | Tuyến Khép lại | Đạt 4/4 sau Epilogue và lưu thư. Kiểm thử hồi quy xác nhận giữ khóa nếu thiếu bước Epilogue. |

## Lỗi đã xử lý

- C08 từng tính bước Epilogue từ tương tác tưởng niệm, nên có thể mở khi người chơi đã tổng hợp nhưng chưa trở về qua Epilogue. Atlas giờ đọc trạng thái trở về riêng và kiểm thử cả trường hợp thiếu bước đó.
- Q1 từng trả 404 trên DB chỉ có các migration mặc định. Nạp fixture QA Q1 và Q4–Q6 để chạy đúng định nghĩa dành cho QA, rồi xác nhận lại bằng lượt chơi từ tài khoản mới.

## Hồ sơ nguồn còn thiếu

| ID | Phần chờ duyệt | Điều kiện mở |
| --- | --- | --- |
| A17 / C06 | Ảnh hoặc hồ sơ khảo sát cùng vị trí ở Củ Chi năm 1967 và hiện tại | Có hai mốc cùng địa điểm, dẫn nguồn, chủ sở hữu, quyền sử dụng và xác nhận của người duyệt |
| A24 | Video thật hoặc ảnh 360° thực địa | Có tài nguyên gốc, địa điểm/mốc thời gian, chủ sở hữu, quyền sử dụng và xác nhận của người duyệt |

Chưa tìm thấy hồ sơ đủ điều kiện cho hai mục trên trong baseline và các tài liệu dự án đã kiểm tra. Giữ cổng nguồn A17 và phần video/360 của A24 ở trạng thái chờ.

## Chạy lại

- FE preview cần proxy tới BE local có cờ `timelens.living-world.internal-enabled=true`. Cho phép origin của preview trong cấu hình CORS local.
- Chạy `scripts/laptop-hud.browser.mjs` với URL FE và thư mục ảnh. Chạy `scripts/quest-feedback-account.browser.mjs` với URL FE. Cả hai dùng `TIMELENS_QA_EMAIL` và `TIMELENS_QA_PASSWORD`. Luồng admin dùng thêm hai biến cùng tên có phần `QA_ADMIN`.
- `scripts/m1-natural-journey.browser.mjs` và `scripts/model-viewer-account.browser.mjs` nhận fixture tài khoản local đã xác minh có `id`, `email` và `accessToken` từ API đăng nhập. Đặt `LW_EXISTING_BASE` nếu dùng preview đang chạy. Để tiếp nối M2, đặt `LW_M2_RESUME_EVIDENCE` trỏ tới kết quả M1 của cùng tài khoản đã dừng ở S5. Giữ các fixture chỉ trong thư mục tạm vì có token.
