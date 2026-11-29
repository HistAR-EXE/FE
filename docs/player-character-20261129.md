# Nhân vật người chơi FPT

Người chơi chọn Nam hoặc Nữ trước khi bắt đầu. Có thể đổi tại **Menu → Nhân vật của tôi**; việc đổi giữ nguyên vị trí, phát hiện và tiến độ. Nút đổi tạm khóa khi đang chuyển cảnh, đi tới mục tiêu hoặc thực hiện thao tác lao động.

Cả hai mặc polo cam, cổ và bo tay sẫm, dấu chữ FPT UNIVERSITY ở ngực, quần tối và giày sáng. Hai mẫu khác chiều cao, dáng và tóc. Người chơi là khách tham quan từ hiện tại; trang phục NPC trong bối cảnh lịch sử được giữ nguyên.

## Lưu lựa chọn

- Khóa localStorage: `timelens-player-character:v1:<owner được encode>`.
- Khách và từng tài khoản có lựa chọn riêng trên thiết bị; không thay đổi schema tiến độ/server.
- Dữ liệu không hợp lệ mở lại màn chọn. Khi storage không khả dụng, lựa chọn vẫn dùng được trong phiên hiện tại.

## Tích hợp đồ họa

`playerRigOptions` cung cấp cấu hình chung; `WorldScene.createPlayer` tạo cùng một mẫu qua các khu, gồm S2/A04 và các phòng ngầm. Preview tải cảnh, nhánh 3D dự phòng và sơ đồ 2D dùng cùng lựa chọn. Đổi mẫu chỉ dựng lại scene, không remount trang hành trình. Tài nguyên texture huy hiệu được giải phóng theo scene.

## Kiểm tra

- Kiểm tra trình duyệt trên production đạt 13 mục: chọn Nữ, giữ lựa chọn sau reload, đổi sang Nam không đổi vị trí/phát hiện, và cả hai mẫu ở S0, S2, S4, L1-C, S5.
- Màn chọn đã được chụp ở 1440×900 và 390×844; không tràn ngang.
- TypeScript và Vite/PWA đã build thành công. Bộ kiểm tra bổ sung bao phủ storage, tay áo ngắn, skin weights, pose, contact và NPC; log tại thư mục workspace `docs/master-publish-2026-11-29/fpt-player-*`.
- Các test hành trình cũ chọn mẫu mặc định qua UI thật bằng `tests/living-world/player.fixture.ts`; test riêng cho nhân vật không dùng fixture tự chọn này.

Khi thay cấu hình người chơi, cập nhật cả harness headless S2 vì nó thực thi phần dựng người từ source và phải inject `playerRigOptions`.
