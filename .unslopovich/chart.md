# Unslopovich Standing Chart — Xét Chi Tiêu (Smart Expense Tracker)

> Hồ sơ chuẩn về kiến trúc, tác vụ cốt lõi, nhận diện và ngoại lệ được chấp nhận cho mọi lần `review`, `treat` và `follow-up`.

## Nền tảng & Stack

- **Loại sản phẩm:** Web (kết hợp **Marketing site** ở `/` cho khách mới và **Personal Finance SPA** sau đăng nhập).
- **Frontend:** React 19, Vite 8, TypeScript ~6.0, Tailwind v4 + hệ CSS tokens tùy biến trong [index.css](file:///e:/luyentaphe/portfolio/Xet%20Chi%20Tieu/frontend/src/index.css), React Query v5, React Router v7, Headless UI, Recharts, GSAP (`gsap` + `@gsap/react`), Lucide React.
- **Backend:** Express 5, Prisma 5, PostgreSQL, Zod, JWT + HttpOnly cookie refresh. Mọi số tiền trong DB được lưu bằng đơn vị VND gốc (`Float > 0`).

## Tác vụ cốt lõi (Top Tasks)

1. **Người dùng lần đầu (`/`, `/login`, `/register`):** Hiểu giá trị sản phẩm, xem số liệu minh họa rõ nhãn + tỷ giá thực từ `/api/v1/exchange-rates`, và đăng ký/đăng nhập (giữ nguyên đường dẫn đích nếu đi từ một trang tính năng).
2. **Người dùng quay lại (`/dashboard`, `/transactions`, `/budgets`):** Kiểm tra dòng tiền & cảnh báo ngân sách tháng (theo giờ local `00:00:00.000` → `23:59:59.999`), xem/lọc/sửa/xóa hoặc ghi nhanh giao dịch (hỗ trợ nhập liệu cả VND và USD có quy đổi minh bạch).

## Nhận diện & Quy ước Thiết kế (Astral Paper & Deep Celestial Indigo)

- **Palette Light:** `--color-bg: #F8F9FC`, `--color-bg-card: #FFFFFF`, `--color-primary: #1D2B53`, `--color-primary-hover: #141F3D`, `--color-primary-light: #EEF2F9`, `--color-accent: #C99A3B`, `--color-border: #E2E8F0`.
- **Palette Dark (`[data-theme="dark"]` Midnight Navy):** `--color-bg: #0F1420`, `--color-bg-card: #171E2E`, `--color-bg-sidebar: #131926`, `--color-primary: #E8EEF8`, `--color-border: #263148`.
- **Màu ngữ nghĩa tài chính:** `--color-success: #059669`, `--color-danger: #DC2626`, `--color-warning: #D97706`; số tiền luôn dùng `font-variant-numeric: tabular-nums`.
- **Surface & Motion:** Thẻ phẳng viền mảnh, nút pill bo tròn, không dùng palette tím cũ (`#6366f1`, `#8b5cf6`). Landing & Auth dùng ảnh nền tĩnh `/images/universe-hero.jpg` với khối kính mờ (`.hero-arch-dome`, `.frosted-auth-card`), không dùng 3D WebGL.
- **Điều hướng:** Sidebar trái trên Desktop (`> 768px`), thanh tab đáy 5 mục một ngón cái trên Mobile (`<= 768px`).
- **Hộp thoại:** Toàn bộ modal và confirm dialog dùng native `<dialog>` (`showModal()`, `overscroll-behavior: contain`, chuyển thành bottom sheet dưới `640px`), không khóa cuộn `body` bằng `overflow: hidden`.

## Quy tắc & Ngoại lệ được chấp nhận

- **Chuyển động & Intro GSAP 60fps (`gsap` + `@gsap/react`):** Engine duy nhất thay thế hoàn toàn `framer-motion`. Toàn bộ tween chỉ animate thuộc tính GPU compositor (`transform`, `opacity`, `clip-path`, SVG `strokeDashoffset`), luôn `clearProps: 'transform,willChange'` sau khi hoàn tất và bọc trong `gsap.matchMedia()` tôn trọng `prefers-reduced-motion`. Cụm `/login` ↔ `/register` dùng `<AuthCosmicLayout>` giữ cố định ảnh vũ trụ; 5 tab nội bộ dùng `<RouteTransitionStage>` với `<Suspense>` cục bộ bên trong (`0ms` trễ thoát).
- **Ngoại lệ *Astral Orbit* Intro (đồng bộ tải thật):** `AstralOrbitIntro` chỉ chạy khi (1) vừa Đăng nhập / Đăng ký thành công hoặc (2) lần mở tab mới đầu tiên đã có sẵn phiên (`sessionStorage` key `chi_tieu_workspace_intro_seen`), tuyệt đối không chạy trên `/` của khách mới hay khi đổi tab nội bộ; đồng bộ với trạng thái tải phiên/dữ liệu (`650ms–1400ms`), kèm nút `"Bỏ qua (Esc)"`, không dùng `<Sparkles />` hay thanh loading giả.
- **Không `<Sparkles />` & không emoji OS cho icon giao diện:** Toast dùng `CheckCircle2`, danh mục mặc định dùng `CategoryIcon` (`lucide-react` `currentColor`), quốc gia tiền tệ dùng mã ISO.
- **Trung thực trạng thái:** Lỗi API phải hiển thị `QueryErrorState` với nút thử lại, tuyệt đối không fallback thành `0 ₫` hay danh sách rỗng; số liệu tĩnh trên trang giới thiệu phải ghi nhãn `"Ví dụ minh họa"`.
