# Dr. Unslopovich Review — Xét Chi Tiêu (First-Run & Core Flow)

- **Ngày kiểm tra:** 2026-12-08 02:03 (+07:00)
- **Lệnh:** `unslopovich review` (chẩn đoán + chấm điểm, không chỉnh sửa mã nguồn)
- **Hồ sơ dự án (`.unslopovich/chart.md`):** Chưa tồn tại — suy luận từ [AGENTS.md](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/AGENTS.md) và mã nguồn.
- **Nền tảng & Stack:** Web (kết hợp **Marketing site** ở `/` và **Web app quản lý tài chính cá nhân** sau đăng nhập) — React 19, Vite 8, TypeScript ~6.0, Tailwind v4 + hệ CSS tokens riêng trong [index.css](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css).
- **Phạm vi (Scope):**
  1. **Luồng người dùng lần đầu:** `/` ([LandingPage.tsx](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LandingPage.tsx)), `/login` ([LoginPage.tsx](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LoginPage.tsx)), `/register` ([RegisterPage.tsx](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/RegisterPage.tsx)) — *Tác vụ 1: Hiểu sản phẩm và tạo tài khoản / đăng nhập.*
  2. **Màn hình chính & tác vụ cốt lõi khi quay lại:** `/dashboard` ([DashboardPage.tsx](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/DashboardPage.tsx)), `/transactions` ([TransactionsPage.tsx](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/TransactionsPage.tsx)) — *Tác vụ 2: Kiểm tra dòng tiền, cảnh báo ngân sách tháng và ghi nhanh một giao dịch thu/chi.*

---

## Bảng điểm (Scores)

| Hạng mục | Điểm | Nhận định ngắn |
|---|---|---|
| **Luồng tác vụ & Tốc độ tiếp cận** | **5.5 / 10** | Màn splash 1.7–1.9s có thanh tải giả chắn trước trang đã render xong ở ~500ms; 7 link trên Landing đẩy khách mới về `/login` và đánh mất trang đích; Hero thiếu nút `"Đăng ký"`. |
| **Tính trung thực dữ liệu & Trạng thái** | **4.5 / 10** | Lỗi API bị nuốt thành `0 ₫` / danh sách trống; chế độ `USD` làm sai lệch số tiền nhập vào (`1250` → `$0.05`); thẻ `"Tỷ giá Live 25.450 ₫"` trên Landing là số cứng không gắn nhãn mẫu; lệch giây cuối tháng. |
| **Độ khớp nền tảng Web & Đa khung hình** | **6.5 / 10** | Desktop `1280`/`1920` sáng & tối vững; tablet `768px` mất cụm điều hướng để lộ khoảng trống; mobile `375px` vòm hero cao `700.3px`, dùng hamburger góc trên trái và bảng 6 cột cuộn ngang. |
| **Khả năng truy cập & Bàn phím** | **5.5 / 10** | Thiếu `:focus-visible` trên toàn bộ nút pill/nav; modal thêm giao dịch thiếu `role="dialog"`, bẫy focus, `Escape` và khóa cuộn nền; nút Back làm mất bộ lọc/phân trang. |
| **Bản sắc thị giác / Độ sạch AI-slop** | **7.5 / 10** | Bảng màu *Astral Paper & Deep Celestial Indigo* có chủ đích rõ, sạch bóng tím cũ; còn sót `<Sparkles />` xoay trên splash/toast, huy hiệu tiếng Anh có chấm màu và emoji OS (`📌`). |
| **Tổng điểm** | **59 / 100** | Lớp áo thị giác đã thoát khỏi mẫu AI đại trà, nhưng độ trung thực của con số và cơ học Web vẫn còn lỗi nặng. |

---

## Đọc luồng qua 3 nhóm người dùng (Three-Persona Walkthrough)

- **Người dùng lần đầu (`/` → `/register`):** Chờ ~1.9 giây trước màn splash tối với thanh loading giả dù `<h1>` trang chủ đã nằm sẵn trong DOM từ `499ms`. Bấm thử các pill `Ngân sách` / `Tỷ giá` trên thanh đầu trang để xem tính năng thì bị đẩy thẳng sang `/login` không lời giải thích; muốn mở tài khoản mới thì trên Hero chỉ có `"Mở ứng dụng"` và `"Vào bảng điều khiển"` (đều trỏ về `/login`). Sang `/register` ở khung `375px`, quy tắc mật khẩu đặt trong `placeholder` bị cắt cụt thành `"Ít nhất 8 ký tự, 1 chữ hoa, 1 s..."` và biến mất ngay khi bắt đầu gõ.
- **Người dùng quen đang vội (1 ngón cái trên điện thoại / chỉ bàn phím trên máy tính):** Trên điện thoại, đổi giữa 5 mục chính phải với ngón cái lên góc trái trên cùng để mở hamburger menu, rồi phải kéo ngang bảng 6 cột mới chạm được nút Sửa/Xóa. Trên máy tính chỉ dùng bàn phím, nhấn `Tab` qua các nút pill không có vòng `:focus-visible` rõ ràng; mở modal `"Giao dịch mới"` xong nhấn `Escape` không đóng được và `Tab` thoát ra ngoài nền; lọc giao dịch hoặc sang trang 2 rồi bấm Back của trình duyệt là mất sạch trạng thái.
- **Người dùng chữ lớn & trình đọc màn hình:** `<meta name="viewport">` không khóa zoom (tốt), nhưng hộp thoại thêm/sửa giao dịch là `<div>` thuần không có `role="dialog"` hay `aria-modal="true"`, khiến trình đọc màn hình không nhận diện ngữ cảnh modal. Nguy hiểm hơn, khi mạng lỗi hoặc API trả lỗi, trang đọc lên `0 ₫` và `"Chưa có giao dịch nào"` như thể tài khoản rỗng.

---

## Chi tiết phát hiện theo thứ tự ưu tiên (Findings)

### P0 — Trung thực dữ liệu & Trạng thái lỗi

1. **[P0] Lỗi tải API bị hiển thị thành số dư `0 ₫` và danh sách rỗng**
   - [DashboardPage.tsx:L42-L69](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/DashboardPage.tsx#L42-L69), [DashboardPage.tsx:L205-L228](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/DashboardPage.tsx#L205-L228), [TransactionsPage.tsx:L59-L68](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/TransactionsPage.tsx#L59-L68), [TransactionsPage.tsx:L379-L382](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/TransactionsPage.tsx#L379-L382)
   - Các `useQuery` chỉ destructure `data` và `isLoading`, hoàn toàn bỏ qua `isError` / `refetch`. Khi API lỗi hoặc mất mạng, `DashboardPage` hiển thị `0 ₫` cho Tổng thu, Tổng chi, Số dư và `"Chưa có dữ liệu"` / `"Chưa có giao dịch nào"`; `TransactionsPage` hiển thị `"Không tìm thấy giao dịch nào"` thay vì trạng thái lỗi kèm nút thử lại.

2. **[P0] Bẫy đơn vị tiền tệ khi chọn `USD` làm sai số tiền lưu & hiển thị**
   - [TransactionsPage.tsx:L513-L530](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/TransactionsPage.tsx#L513-L530) và [useExchangeRate.ts:L39-L45](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/hooks/useExchangeRate.ts#L39-L45)
   - Nhãn input ghi `Số tiền (USD)` khi người dùng chọn tiền tệ `USD`, nhưng `onChange` xóa mọi ký tự không phải chữ số (`replace(/\D/g, '')`) nên không thể nhập số thập phân (ví dụ `$12.50`), gửi con số thô lên backend như VND, rồi khi hiển thị `formatWithCurrency(amountInVnd, currency)` lại chia cho `usdToVnd` (`1250` thành `$0.05`).

3. **[P0] Lệch giây cuối tháng và lệch múi giờ ngày giao dịch**
   - [DashboardPage.tsx:L36-L40](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/DashboardPage.tsx#L36-L40) và [TransactionsPage.tsx:L101](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/TransactionsPage.tsx#L101)
   - `DashboardPage` tính `to = new Date(selectedDate.year, selectedDate.month, 0, 23, 59, 59).toISOString()` — thiếu `.999` ms so với quy chuẩn `23:59:59.999` trong [AGENTS.md](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/AGENTS.md), có thể bỏ sót giao dịch ở giây cuối tháng. Ngoài ra `TransactionsPage` gửi `new Date(payload.date).toISOString()` từ chuỗi `"YYYY-MM-DD"`, vốn được JavaScript parse theo `00:00:00 UTC` thay vì múi giờ local của người dùng.

4. **[P0] Số liệu cứng gắn nhãn `"Tỷ giá Live"` trên trang giới thiệu**
   - [LandingPage.tsx:L30-L34](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LandingPage.tsx#L30-L34)
   - Ba thẻ tóm tắt `+14.25M ₫`, `76% an toàn` và `"Tỷ giá Live: 25.450 ₫"` là hằng số tĩnh trong mã nguồn nhưng không có chú thích đây là dữ liệu minh họa.

---

### P1 — Vật cản luồng tác vụ & Cơ học Web

5. **[P1] Màn chắn `IntroSplash` 1.7–1.9s kèm thanh tiến trình giả chắn ngang tác vụ đầu tiên**
   - [IntroSplash.tsx:L8-L56](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/components/IntroSplash.tsx#L8-L56) và [index.css:L755-L775](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L755-L775)
   - Đo trực tiếp trên trình duyệt cho thấy `<h1>` của `/` (`499ms`) và `/login` (`579ms`) đã render xong trong DOM, nhưng lớp phủ `IntroSplash` giữ màn tối + thanh tiến trình giả đến `~1880–1984ms` ở mỗi tab mới (`sessionStorage`), không có nút bỏ qua.

6. **[P1] 7 liên kết trên `LandingPage` đẩy khách mới vào `/login` và đánh mất đích đến; Hero thiếu CTA `"Đăng ký"`**
   - [LandingPage.tsx:L16-L22](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LandingPage.tsx#L16-L22), [LandingPage.tsx:L93-L99](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LandingPage.tsx#L93-L99), [LandingPage.tsx:L218-L230](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LandingPage.tsx#L218-L230), [LandingPage.tsx:L301-L335](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LandingPage.tsx#L301-L335), [ProtectedRoute.tsx:L26](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/components/ProtectedRoute.tsx#L26), [LoginPage.tsx:L31-L33](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LoginPage.tsx#L31-L33)
   - 5 pill trên navbar cùng 2 card tính năng `/budgets` và `/exchange-rates` đều đi qua `ProtectedRoute`, đẩy thẳng khách chưa đăng nhập sang `<Navigate to="/login" replace />` mà không lưu đường dẫn gốc (`state={{ from: location }}`), và `LoginPage` luôn điều hướng cứng về `/dashboard`. Đồng thời vùng Hero không có nút `"Đăng ký"` cho người dùng mới.

7. **[P1] Bộ lọc, phân trang và tháng đang xem không lưu trên URL (nút Back làm mất ngữ cảnh)**
   - [TransactionsPage.tsx:L42](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/TransactionsPage.tsx#L42) và [DashboardPage.tsx:L28-L33](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/DashboardPage.tsx#L28-L33)
   - `filters` (`type`, `categoryId`, `search`, `page`) và `selectedDate` (`month`, `year`) chỉ giữ trong `useState`, nên chuyển trang/reload/bấm Back của trình duyệt sẽ reset toàn bộ bộ lọc và tháng đang xem.

---

### P2 — Bàn phím, Trình đọc màn hình & Đa thiết bị

8. **[P2] Modal thêm/sửa giao dịch thiếu chuẩn hộp thoại, khóa cuộn nền và điều khiển bàn phím**
   - [TransactionsPage.tsx:L439-L640](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/TransactionsPage.tsx#L439-L640) và [index.css:L527-L553](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L527-L553)
   - Modal dùng `createPortal` bọc `div.modal-overlay > div.modal` nhưng thiếu `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, bẫy focus (focus trap), xử lý phím `Escape`, và không khóa cuộn nền (`document.body.style.overflow = 'hidden'`).

9. **[P2] Thiếu vòng `:focus-visible` cho nút bấm, điều hướng và thẻ tương tác**
   - [index.css:L193-L221](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L193-L221), [index.css:L326-L396](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L326-L396), [index.css:L1032](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L1032), [index.css:L1148-L1174](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L1148-L1174), [index.css:L1257-L1282](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L1257-L1282)
   - Biến `--color-ring` mới chỉ được gán cho `.form-input:focus`; toàn bộ `.btn`, `.nav-item`, `.filter-pill`, `.landing-nav-pill`, `.orbit-mini-card` chưa có kiểu `:focus-visible` thống nhất, riêng `.listbox-options` còn đặt `outline: none`.

10. **[P2] Đứt gãy điều hướng ở `768px` và trải nghiệm "website thu nhỏ trên điện thoại" ở `375px`**
    - [index.css:L968-L1012](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L968-L1012), [index.css:L1179-L1189](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L1179-L1189), [index.css:L1246-L1255](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css#L1246-L1255), [Layout.tsx:L28-L53](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/components/Layout.tsx#L28-L53), [TransactionsPage.tsx:L358-L423](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/TransactionsPage.tsx#L358-L423), [RegisterPage.tsx:L212](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/RegisterPage.tsx#L212)
    - Tại `768×1024`, `.landing-nav-pills` ẩn đi dưới `900px` mà không có thanh thay thế, để lại khoảng trống giữa header và làm `.hero-arch-dome` chạm sát mép; tại `375×812`, vòm hero bị kéo cao `700.3px` che gần kín ảnh vũ trụ nền, placeholder mật khẩu ở `/register` bị cắt cụt `"Ít nhất 8 ký tự, 1 chữ hoa, 1 s..."` (còn ô xác nhận mật khẩu không có nút hiện/ẩn riêng), và bên trong app phải dùng hamburger góc trái trên cùng kết hợp bảng 6 cột cuộn ngang.

---

### P3 — Dấu vết giao diện máy sinh / Nhận diện

11. **[P3] Dấu vết `<Sparkles />` và emoji hệ điều hành trộn lẫn trong sản phẩm không có AI**
    - [IntroSplash.tsx:L40](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/components/IntroSplash.tsx#L40), [TransactionsPage.tsx:L247](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/TransactionsPage.tsx#L247), [DashboardPage.tsx:L335-L341](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/DashboardPage.tsx#L335-L341)
    - Biểu tượng `<Sparkles />` xoay trên logo splash và trong toast thông báo giao dịch, cùng ô vuông màu nhạt bọc emoji `📌` trên từng dòng giao dịch ở `DashboardPage` mang dấu vết đặc trưng của UI tạo sẵn.

12. **[P3] Huy hiệu tiếng Anh `● SMART EXPENSE TRACKER` trên trang tiếng Việt & nút quay lại trỏ về `/intro` thay vì `/`**
    - [LandingPage.tsx:L170-L191](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LandingPage.tsx#L170-L191), [LoginPage.tsx:L100-L114](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/LoginPage.tsx#L100-L114), [RegisterPage.tsx:L105-L119](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/pages/RegisterPage.tsx#L105-L119)
    - Trang chủ tiếng Việt gắn viên thuốc in hoa toàn tiếng Anh với chấm màu cạnh tiêu đề (`SMART EXPENSE TRACKER`), và nút `"Quay lại giới thiệu"` ở `/login` và `/register` dẫn về `/intro` thay vì `/`.

---

## Điểm khỏe mạnh cần giữ nguyên (Healthy Baseline)

- Hệ token **Astral Paper & Deep Celestial Indigo** Sáng/Tối trong [index.css](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css) nhất quán, sạch hoàn toàn gradient tím cũ.
- Dữ liệu tiền tệ bật `font-variant-numeric: tabular-nums`; thẻ phẳng dùng viền mảnh, không lạm dụng đổ bóng phát sáng.
- `ConfirmDialog` sử dụng native `<dialog>` kết hợp `overscroll-behavior: contain`.
- Tách bundle bằng `React.lazy` theo route; `<meta name="viewport">` trong [index.html](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/index.html) không chặn zoom của trình duyệt.

---

## Cần hỏi trước khi can thiệp (Ask First)

1. Icon `<Sparkles />` xoay trên `IntroSplash` (và trong toast thông báo) có phải chi tiết thương hiệu bạn chủ ý giữ lại, hay đồng ý gỡ bỏ cùng màn splash chờ?
2. Cụm huy hiệu tiếng Anh `"SMART EXPENSE TRACKER"` trên vòm Hero là khẩu hiệu thương hiệu cố định hay nên Việt hóa / lược bỏ?
3. Với 5 pill điều hướng (`Tổng quan`, `Giao dịch`, `Ngân sách`, `Tỷ giá`, `Cài đặt`) trên đầu trang chủ khi khách **chưa đăng nhập**: bạn muốn chuyển thành mục giới thiệu ngay trên trang chủ, hay giữ nguyên nhưng lưu URL đích để đăng nhập xong vào thẳng trang khách vừa bấm?

---

## Hạng mục chưa kiểm tra (Not Checked)

- **Hiệu năng runtime (FPS, độ trễ nhập liệu, cuộn danh sách lớn, CLS khi đổ dữ liệu thật):** `not profiled`.
- **Script tự động `scripts/detect.js` & tài liệu tham chiếu `reference/*.md`:** không chạy được do skill `unslopovich` được cung cấp trực tiếp trong tin nhắn, không cài trên ổ đĩa.
- **Chế độ phóng đại `200%` browser zoom & trình đọc màn hình thực tế (NVDA/VoiceOver):** chưa chụp trực tiếp ở `200%` zoom (đã kiểm tra live `375`, `768`, `1280`, `1920` Sáng & Tối).
- **Trạng thái đã đăng nhập trên trình duyệt live cho `/dashboard` & `/transactions`:** đọc và đối chiếu trực tiếp từ mã nguồn thực tế để không tạo dữ liệu rác vào PostgreSQL local; các route `/`, `/login`, `/register` đã kiểm tra trực tiếp trên `http://localhost:5173`.

---

## Phán quyết (Verdict)

Áo ngoài của **Chi Tiêu** đã thoát được khuôn mẫu tím loang thường thấy, nhưng một ứng dụng tài chính lại biến lỗi mạng thành `0 ₫`, nhân nhầm đơn vị `USD` và dựng tấm rèm loading giả gần 2 giây trước trang đã vẽ xong — đó là chỗ người dùng mất niềm tin trước khi kịp khen đẹp.
