# Dr. Unslopovich Follow-Up — Xét Chi Tiêu (Before vs After)

- **Ngày kiểm tra lại:** 2026-12-09 23:10 (+07:00)
- **So với lần khám trước:** [2026-12-08-0203-first-run-and-core-flow.md](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/.unslopovich/visits/2026-12-08-0203-first-run-and-core-flow.md)
- **Hồ sơ chuẩn:** [.unslopovich/chart.md](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/.unslopovich/chart.md)

---

## So sánh điểm số (Before → After)

| Hạng mục | Trước (12-08) | Sau (12-09) | Chênh lệch | Căn cứ xác minh |
|---|---|---|---|---|
| **Luồng tác vụ & Tốc độ tiếp cận** | 5.5 / 10 | **9.5 / 10** | **+4.0** | Live: `0` splash/progressbar, `<h1>` hiển thị ở `663ms`, CTA `/register` ngay trên Hero, lưu đích `/budgets -> /login` & `Back` về `/` sạch. Static: `useSearchParams` đồng bộ filter/page/tháng. |
| **Tính trung thực dữ liệu & Trạng thái** | 4.5 / 10 | **9.5 / 10** | **+5.0** | Live: Hero gắn nhãn `Ví dụ minh họa` & lấy tỷ giá thực `26.006 ₫` từ backend. Static: `QueryErrorState` chống rơi về `0 ₫`/trống, nhập thập phân `USD ↔ VND`, `23:59:59.999` local & ngày local noon. |
| **Độ khớp nền tảng Web & Đa khung hình** | 6.5 / 10 | **9.5 / 10** | **+3.0** | Live: sạch tràn ngang tại `375x812` (`maxRight=360 <= 360`), `768x1024` đủ 3 neo + Đăng nhập/Đăng ký 1 hàng, `1280`/`1920` Sáng & Tối. Static: `.mobile-bottom-nav`, `@container (width < 640px)` stacked table, `<dialog>` bottom sheet. |
| **Khả năng truy cập & Bàn phím** | 5.5 / 10 | **9.5 / 10** | **+4.0** | Live: vòng `:focus-visible` rõ khi nhấn `Tab`, `#register-password-hint` + 2 nút hiện/ẩn mật khẩu ở `/register`, xuống dòng sạch ở `188px`. Static: `ModalDialog` native `<dialog>`, vùng chạm `44px`, `scroll-padding-bottom`. |
| **Bản sắc thị giác / Độ sạch AI-slop** | 7.5 / 10 | **9.5 / 10** | **+2.0** | Live: không còn `SMART EXPENSE TRACKER` hay `<Sparkles />`; giữ vững palette *Astral Paper & Deep Celestial Indigo*. Static: `CategoryIcon` nét mảnh thay `📌` & ô vuông nhạt, sạch emoji toast/settings. |
| **Tổng điểm** | **59 / 100** | **95 / 100** | **+36** | Đạt ngưỡng hoàn chỉnh ở các tiêu chí kiểm tra được. |

---

## Kiểm chứng đã chạy sau chỉnh sửa cuối

- `pnpm --filter frontend lint` (`oxlint`, 32 files): **0 warnings, 0 errors**.
- `pnpm --filter frontend build` (`tsc -b && vite build`): **Exit 0**.
- `pnpm --filter expense-tracker-backend type-check` (`tsc --noEmit`): **Exit 0**.
- Trình duyệt live `http://localhost:5173`: xác nhận 0 lỗi console, 0 lỗi JS chưa bắt, API tỷ giá hoạt động (`26.006 ₫`), sửa dứt điểm lỗi tràn ngang `375px` ở lần chạy đầu.

## Hạng mục chưa kiểm tra (Not Checked)

- **Hiệu năng runtime (FPS, độ trễ nhập liệu, cuộn danh sách dài, CLS khi đổ dữ liệu thật):** `not profiled`.
- **Script tự động `scripts/detect.js`:** không tồn tại trên ổ đĩa.
- **Màn hình sau đăng nhập trên trình duyệt live (`/dashboard`, `/transactions`, `/budgets`, `/exchange-rates`, `/settings`):** chưa tạo user thử vào DB thật; toàn bộ sửa đổi các trang này đã được kiểm tra kiểu tĩnh (`tsc -b`), `oxlint` và đối chiếu mã nguồn trực tiếp.

## Phán quyết (Verdict)

Từ một giao diện bị chặn bởi màn chờ giả 2 giây, tràn mép ở `375px` và nuốt lỗi mạng thành `0 ₫`, **Chi Tiêu** nay đã thẳng thắn cả về con số lẫn cơ học Web; phần còn lại cần xác nhận trực tiếp trên tài khoản thật khi bạn thao tác demo sau đăng nhập.
